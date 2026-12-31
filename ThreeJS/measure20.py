from pathlib import Path
import cv2, numpy as np, json, base64, sys
# Optional. Run beside measured20.js with numpy and opencv-python installed.
p=Path(__file__).resolve().parent
base=p.parent
# Sample dimensions and binary cut profiles in a local rectified coordinate system.
def plane(path,quad,w,h):
 src=cv2.imdecode(np.fromfile(path,dtype=np.uint8),cv2.IMREAD_COLOR)
 m=cv2.getPerspectiveTransform(np.float32([[0,0],[w-1,0],[w-1,h-1],[0,h-1]]),np.float32(quad))
 y,x=np.indices((h,w))
 d=m[2,0]*x+m[2,1]*y+1
 u=((m[0,0]*x+m[0,1]*y+m[0,2])/d).round().astype(int)
 v=((m[1,0]*x+m[1,1]*y+m[1,2])/d).round().astype(int)
 return src[v,u,::-1].astype(float).transpose((2,0,1))
r,g,b=plane(base/'ToanKhu/Den15/j5.png',[(333,826),(571,837),(556,1161),(300,1153)],240,324)
wood=((r>112)&(g>44)).astype('uint8')
wood[:5,:]=wood[-5:,:]=wood[:,:5]=wood[:,-5:]=1
file=base/'ToanKhu/Tuong17/tu.png'
r,g,b=plane(file,[(278,779),(701,754),(682,902),(270,928)],432,144)
letters=((g>124)&(r>190)).astype('uint8')
def profiles(field,area,tol):
 contours,h=cv2.findContours(field,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_SIMPLE)
 def poly(c):return cv2.approxPolyDP(c,tol,True).reshape(-1,2).tolist()
 out=[]
 for i,c in enumerate(contours):
  if h[0,i,3]!=-1 or cv2.contourArea(c)<area:continue
  rings=[poly(c)]+[poly(d) for j,d in enumerate(contours) if h[0,j,3]==i and cv2.contourArea(d)>10]
  if len(rings[0])>=3:out.append([r for r in rings if len(r)>=3])
 print(len(out),'parts',sum(len(a)-1 for a in out),'holes',sum(len(r) for a in out for r in a),'pts')
 return json.dumps(out,separators=(',',':'))
wood=cv2.morphologyEx(wood,cv2.MORPH_CLOSE,np.ones((2,2),np.uint8))
js='// Routed profiles measured on the easel and donation cabinet. Units: 240x324 and 432x144.\n'
js+='export const lotus20='+profiles(wood,35000,1.12)+'\n'
letters=cv2.morphologyEx(letters,cv2.MORPH_OPEN,np.ones((2,2),np.uint8))
js+='export const inscription20='+profiles(letters,16,.9)+'\n'
# 64 x 64 solid angle bins per face. Measure in linear light, store as 8bit sqrt encoded coefficients.
s=64
w=np.arange(3000)*s//3000
ids=(w[:,None]*s+w).ravel()
count=np.bincount(ids)
buf=[]
lut=(np.arange(256)/255.)**2.2
for i in [3,1,4,5,2,0]:
 a=cv2.imdecode(np.fromfile(base/('Anh360/11_%d.jpg'%i),dtype=np.uint8),cv2.IMREAD_COLOR)
 if i>3:a=a[::-1,::-1]
 rgb=np.array([np.bincount(ids,weights=lut[a[:,:,j].ravel()])/count for j in [2,1,0]]).T
 buf.append((np.sqrt(rgb)*255).round().astype('uint8').tobytes())
 print(i,rgb.mean(0),np.percentile(rgb,[5,50,95,99]))
js+='// Point 11, 6 x 64² directional light samples, face order +X -X +Y -Y +Z -Z.\nexport const radiance20="'+base64.b64encode(b''.join(buf)).decode()+'"\n'
if '--check' in sys.argv:
 assert (p/'measured20.js').read_text(encoding='utf8')==js
 print('Verified both profiles and illumination table.')
else:
 (p/'measured20.js').write_text(js,encoding='utf8')
