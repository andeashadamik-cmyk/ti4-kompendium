import json,glob,os
from PIL import Image
Z='../../../bilder/schaubild/bewegt/';os.makedirs(Z,exist_ok=True)
O=json.load(open(Z+'ebenen.json')) if os.path.exists(Z+'ebenen.json') else {}
for j in sorted(glob.glob('aus/*.json')):
    n=j[4:-5];Image.open(f'aus/{n}_0.png').save(f'{Z}{n}_0.webp',quality=74,method=6);O[n]={}
    for k,b in json.load(open(j)).items(): Image.open(f'aus/{n}_{k}.png').save(f'{Z}{n}_{k}.webp',quality=78,method=6,alpha_quality=80);O[n][k]=b
json.dump(O,open(Z+'ebenen.json','w'),separators=(',',':'))
