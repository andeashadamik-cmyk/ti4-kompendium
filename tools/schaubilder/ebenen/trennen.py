# Trennt die Schaubilder der Spielhilfe in Ebenen für die Bewegung (läuft lokal, ohne KI-Dienst).
# Braucht: numpy, opencv, pillow, torch, onnxruntime und in modelle/ drei freie Modelle:
#   lama.pt  github.com/Sanster/models/releases/download/add_big_lama/big-lama.pt
#   enc.onnx, dec.onnx  github.com/danielgatis/rembg/releases/download/v0.0.0/vit_b-{encoder,decoder}-quant.onnx
# Aufruf in diesem Ordner: python trennen.py inv-1 raum-3 …   danach: python packen.py
import sys,json,os,cv2,numpy as np,torch,onnxruntime as ort
from szenen import Z
torch.set_num_threads(2);so=ort.SessionOptions();so.intra_op_num_threads=2
K=1040/546;W,H=1040,650;Q='../../../bilder/schaubild/'
enc=ort.InferenceSession('modelle/enc.onnx',so);dec=ort.InferenceSession('modelle/dec.onnx',so)
os.makedirs('aus',exist_ok=True)
lama=torch.jit.load('modelle/lama.pt',map_location='cpu').eval()
def fuell(img,m):
    i=cv2.copyMakeBorder(img,0,6,0,0,cv2.BORDER_REFLECT);n=cv2.copyMakeBorder(m,0,6,0,0,cv2.BORDER_REFLECT)
    with torch.no_grad(): o=lama(torch.from_numpy(i[:,:,::-1].copy()).permute(2,0,1)[None].float()/255,torch.from_numpy((n>8).astype('float32'))[None,None])[0].permute(1,2,0).numpy()
    o=(o[:H,:,::-1]*255).clip(0,255);a=(cv2.GaussianBlur((m>8).astype('float32'),(0,0),2))[...,None];a=np.maximum(a,(m>8)[...,None])
    return (o*a+img*(1-a)).astype('uint8')
def sam(img):
    s=1024/W;h=int(H*s+.5);c=cv2.resize(img[:,:,::-1].copy(),(1024,h)).astype('float32')
    c=(c-np.array([123.675,116.28,103.53],'float32'))/np.array([58.395,57.12,57.375],'float32');q=np.zeros((1024,1024,3),'float32');q[:h]=c
    emb=enc.run(None,{'x':q.transpose(2,0,1)[None]})[0]
    def f(b):
        x1,y1,x2,y2=[v*K*s for v in b]
        p=np.array([[[x1,y1],[x2,y2],[(x1+x2)/2,(y1+y2)/2]]],'float32')
        r=dec.run(None,{'image_embeddings':emb,'point_coords':p,'point_labels':np.array([[2,3,1]],'float32'),'mask_input':np.zeros((1,1,256,256),'float32'),'has_mask_input':np.zeros(1,'float32'),'orig_im_size':np.array([H,W],'float32')})[0][0,0]
        return (r>0).astype('uint8')*255
    return f
def form(e):
    m=np.zeros((H,W),'uint8');k=e[0];P=lambda x,y:(int(x*K),int(y*K))
    if k=='l': cv2.line(m,P(*e[1:3]),P(*e[3:5]),255,int(e[5]*K))
    elif k=='o': cv2.ellipse(m,P(*e[1:3]),P(*e[3:5]),0,0,360,255,-1)
    elif k=='b': cv2.rectangle(m,P(*e[1:3]),P(*e[3:5]),255,-1)
    elif k=='poly': q=np.array([P(*p) for p in e[1]]);cv2.fillPoly(m,[q],255);m=cv2.dilate(m,np.ones((int(e[2]*K),)*2))
    elif k=='ring':
        cv2.ellipse(m,P(*e[1:3]),P(*e[3:5]),0,0,360,255,-1);cv2.fillPoly(m,[np.array([P(*p) for p in e[5]])],0)
    elif k=='+':
        for q in e[1]: m|=form(q)
    return m
for n in sys.argv[1:]:
    z=Z[n];o=cv2.imread(Q+n+'.webp');E={k:form(e) for k,e in z['e'].items()}
    u=np.zeros((H,W),'uint8')
    for m in E.values(): u|=m
    o1=fuell(o,cv2.dilate(u,np.ones((9,9)))) if E else o
    f=sam(o1);F={}
    for k,bs in z['f'].items():
        m=np.zeros((H,W),'uint8')
        for b in bs:
            m|=f(b);r=np.zeros_like(m);p=6;cv2.rectangle(r,(int(b[0]*K)-p,int(b[1]*K)-p),(int(b[2]*K)+p,int(b[3]*K)+p),255,-1);m&=r
        if k in z.get('grenz',{}):
            g=np.zeros_like(m);cv2.fillPoly(g,[np.array([(int(a*K),int(b*K)) for a,b in z['grenz'][k]])],255);m&=g
        if z.get('flamme') and k[0]=='k':
            x1,y1,x2,y2=[max(0,int(v*K)) for v in bs[0]];g=np.zeros_like(m);g[y1:y2,x1:x2]=(o1.max(2)[y1:y2,x1:x2]>150)*255;m|=g
        m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3)));c,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);g=np.zeros_like(m)
        gr=max([cv2.contourArea(q) for q in c]+[1]);cv2.drawContours(g,[q for q in c if cv2.contourArea(q)>gr*.03],-1,255,-1);m=g
        F[k]=m
    v=np.zeros((H,W),'uint8');G=np.zeros((H,W),'uint8')
    for e in z.get('weg',[]): G|=form(e)
    for m in F.values(): v|=m
    pl=fuell(o1,cv2.dilate(v,np.ones((33,33)))|G) if F or G.any() else o1
    cv2.imwrite(f'aus/{n}_0.png',pl);L={}
    for k,m,src in [(k,m,o1) for k,m in F.items()]+[(k,m,o) for k,m in E.items()]:
        ef=k in E;a=m.astype('float32')
        a=cv2.GaussianBlur(cv2.erode(m,np.ones((9,9))) if ef else cv2.dilate(m,np.ones((3,3))),(0,0),6 if ef else 1.3).astype('float32')
        for e in z.get('zu',{}).get(k,[]): a=np.maximum(a,cv2.GaussianBlur(cv2.erode(form(e),np.ones((15,15))),(0,0),8).astype('float32'))
        y,x=np.where(a>3);x1,x2,y1,y2=x.min(),x.max()+1,y.min(),y.max()+1
        cv2.imwrite(f'aus/{n}_{k}.png',np.dstack([src,a.astype('uint8')])[y1:y2,x1:x2]);L[k]=[int(v) for v in(x1,y1,x2-x1,y2-y1)]
    json.dump(L,open(f'aus/{n}.json','w'));print(n,L)
