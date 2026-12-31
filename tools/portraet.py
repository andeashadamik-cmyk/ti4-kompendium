"""Anführer-Porträts aufbereiten: Druckraster der Kartenscans entfernen, vergrößern, nachschärfen.
Einmal je neuem Scan aufrufen: python3 tools/portraet.py bilder/sol/held.webp …  (braucht opencv-python-headless und numpy; schon aufbereitete Bilder über 320 px Breite bleiben, wie sie sind)"""
import sys
import cv2
import numpy as np

def raster(im):
    """Druckraster: einzelne Spitzen im Spektrum abseits der Mitte dämpfen"""
    out=[]
    for c in cv2.split(im.astype(np.float32)):
        h,w=c.shape; p=16; c2=cv2.copyMakeBorder(c,p,p,p,p,cv2.BORDER_REFLECT); F=np.fft.fftshift(np.fft.fft2(c2)); M=np.log(np.abs(F)+1)
        g=cv2.medianBlur(M.astype(np.float32),5); g=cv2.blur(g,(15,15)); H,W=M.shape; y,x=np.ogrid[:H,:W]; r=np.hypot((y-H/2)/H,(x-W/2)/W)
        sp=((M-g>1.5)&(r>.12)).astype(np.float32); sp=np.clip(cv2.GaussianBlur(cv2.dilate(sp,np.ones((3,3))),(0,0),1.2)*1.3,0,1); F*=1-sp*.95
        out.append(np.real(np.fft.ifft2(np.fft.ifftshift(F)))[p:p+h,p:p+w])
    return np.clip(cv2.merge(out),0,255).astype(np.uint8)
def besser(im,s=2):
    a=raster(im); a=cv2.fastNlMeansDenoisingColored(a,None,4,6,5,15); b=cv2.resize(a,None,fx=s,fy=s,interpolation=cv2.INTER_LANCZOS4)
    b=cv2.bilateralFilter(b,5,14,3); g=cv2.GaussianBlur(b,(0,0),1.8); return cv2.addWeighted(b,1.7,g,-.7,0)

if __name__ == '__main__':
    for pfad in sys.argv[1:]:
        im = cv2.imread(pfad)
        if im is None or im.shape[1] > 320: print('übersprungen:', pfad); continue
        b = besser(im); w = min(b.shape[1], 460)
        cv2.imwrite(pfad, cv2.resize(b, (w, round(b.shape[0] * w / b.shape[1])), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, 78])
