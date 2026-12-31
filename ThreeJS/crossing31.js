// Cầu đỏ, seen from the statue plaza in 33_2 and overhead in 05_5.
// All positions use the survey XY plane. Crown, shoulders and collision
// samples use the same function, even at the old landing joints.
import * as T from 'three'
const x0=6.47,x1=21.27,axis=27.01,half=1.795,wing=4.55
const {abs,cos,sin,PI,max,min}=Math
export function grade31(x){
 const u=max(-1,min(1,(x-13.87)/7.4))
 return .018+.406*(1-u*u)
}
function limits(grid){
 for(let i=58;i<=220;i++)for(let j=220;j<=320;j++){
  const k=(1840-j)*4000+i+1840,x=i*.1,y=abs(j*.1-axis)
  const end=min(abs(x-x0),abs(x-x1)),post=abs((x-x0)/2.96-Math.round((x-x0)/2.96))*2.96
  const wall=x>=x0&&x<=x1&&abs(y-half)<.196
  const cap=post<=.32&&abs(y-half)<.32
  const returns=end<.185&&y>half&&y<wing
  if(wall||cap||returns||(end<.29&&abs(y-wing)<.29))grid[k]=255
  else if(y<half&&grid[k]!==255)grid[k]=Math.round(100*grade31(x))
 }
}
// Mottled plaster: short-range grain and slowly varying stains, sampled in
// metres in the local plane of each face. One batch, no external downloads.
function plaster(rand){
 const N=256,d=new Uint8Array(N*N*4)
 for(let i=0;i<d.length;i+=4){
  const lum=rand()
  d[i]=d[i+1]=d[i+2]=lum<.024?87+lum*1800:201+54*lum
  d[i+3]=255
 }
 const tex=new T.DataTexture(d,N,N)
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter
 tex.anisotropy=4;tex.generateMipmaps=true;tex.needsUpdate=true
 return new T.MeshStandardMaterial({map:tex,bumpMap:tex,bumpScale:.0014,vertexColors:true,roughness:.81,side:T.DoubleSide})
}
export function crossing31(terrain,grid){
 limits(grid)
 let seed=15731
 function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
 const points=[],rgb=[],uv=[],idx=[],tint=new T.Color
 function quad(a,b,c,d,col,gain=1,top=gain){
  const n=points.length/3
  const m=(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1])
  const h=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2])
  const k=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
  const side=abs(k)<max(abs(h),abs(m)),xFace=abs(m)>abs(h)
  tint.setHex(col)
  let j=0
  for(const [x,y,z] of [a,b,c,d]){
   const f=(j++<2?gain:top)*(1+.016*sin(1.1*x+8*y+z*6)+.021*cos(4.37*x-3.4*y+1.1*z))
   points.push(x,y,z);rgb.push(tint.r*f,tint.g*f,tint.b*f)
   uv.push((side&&xFace?y:x)*1.14,(side?z:y)*1.14)
  }
  idx.push(n,n+1,n+2,n,n+2,n+3)
 }
 const rose=0xd58e80,light=0xe7aa99,dark=0xa2594f,shadow=0x8c5550
 // Bevelled corners: the foot widens to a square pad, the cap ends
 // in two projecting fillets and a shallow hip with a small flat crown.
 function ring(x,y,z,r,b=min(.021,r*.21)){
  return [[r-b,-r],[r,-r+b],[r,r-b],[r-b,r],[-r+b,r],[-r,r-b],[-r,-r+b],[-r+b,-r]].map(([u,v])=>[x+u,y+v,z])
 }
 function join(a,b,col,foot,head){
  for(let i=0;i<a.length;i++){const j=(i+1)%a.length;quad(a[i],a[j],b[j],b[i],col,foot,head)}
 }
 function pier(x,y,f){
  const z=grade31(x)
  // Small masonry corbels tie the projecting plinths into the deck.
  if(f===1&&x>x0+.5&&x<x1-.5){
   const dir=Math.sign(y-axis)
   const below=ring(x,y-dir*.1,z-.283,.19),top=ring(x,y,z-.1,.31)
   join(below,top,0xac6659,.53,.83)
   quad(below[7],below[5],below[3],below[1],shadow)
  }
  let prev
  for(const [dz,r,col,s=1,t=s] of [
   [-.10,.31,dark],[.038,.31,rose,.49,.8],[.060,.295,light],[.068,.264,light],
   [.116,.224,rose],[.125,.217,dark],[.154,.208,rose],[.176,.188,light],
   [.739,.188,rose,.92,.81],[.769,.198,dark],[.806,.218,rose,.78,.92],
   [.812,.24,shadow],[.832,.242,rose],[.84,.26,light],[.883,.26,rose],[.904,.243,light],
   [.956,.066,light],[.96,.032,light]]){
   const row=ring(x,y,z+dz*f,r*f)
   if(prev)join(prev,row,col,s,t)
   prev=row
  }
  for(let i=1;i<prev.length-1;i++)idx.push(points.length/3,points.length/3+i,points.length/3+i+1)
  for(const p of prev){points.push(...p);rgb.push(.75,.39,.33);uv.push(p[0],p[1])}
  // Four recessed fields, bounded by two facets of sloping moulding.
  for(let side=0;side<4;side++){
   const a=side*PI/2
   let before
   for(const [r,t,c] of [[.157,.187,rose],[.142,.198,light],[.127,.198,rose],[.113,.189,dark]]){
    const q=[[-r,.45-r-.119],[r,.45-r-.119],[r,.45+r+.119],[-r,.45+r+.119]].map(([u,v])=>
     [x+f*(cos(a)*t-sin(a)*u),y+f*(sin(a)*t+cos(a)*u),z+v*f])
    if(before)join(before,q,c,1,1)
    before=q
   }
  }
 }
 // Section through a continuous wall, in metres. Follow the actual slope
 // in short segments. Each inner edge and its coping have matching ends.
 const profile=[[-.143,-.11,shadow],[-.143,.073,dark,.59,.9],[-.134,.097,light],
  [-.118,.11,rose],[-.113,.141,rose],[-.113,.535,rose,.79,.96],[-.118,.551,dark],
  [-.147,.572,rose],[-.164,.575,shadow],[-.164,.615,rose],[-.154,.634,light],
  [-.133,.638,light],[.133,.638,light],[.154,.634,light],[.164,.615,light],
  [.164,.575,rose],[.147,.572,shadow],[.118,.551,rose],[.113,.535,dark],
  [.113,.141,rose,.96,.79],[.118,.11,rose],[.134,.097,rose],[.143,.073,light],[.143,-.11,dark,.9,.59]]
 function wall(xa,ya,xb,yb,steps){
  const dx=xb-xa,dy=yb-ya,len=Math.hypot(dx,dy)
  let prev
  for(let j=0;j<=steps;j++){
   const x=xa+dx*j/steps,y=ya+dy*j/steps,z=grade31(x)
   const section=profile.map(([w,h])=>[x-w*dy/len,y+w*dx/len,z+h])
   if(prev)for(let i=1;i<section.length;i++){
    const [,,col,a=1,b=a]=profile[i]
    quad(prev[i-1],section[i-1],section[i],prev[i],col,a,b)
   }
   prev=section
  }
 }
 // Rolled stucco on the four returns. A spiral with two tangent ridges,
 // a chamfered bead and a fine incised outer margin (33_2).
 function volute(x,y,dir,flip){
  const z=grade31(x)+.341
  function coil(angle,radius,steps,t){
   let prev
   for(let i=0;i<=steps;i++){
    const a=i/steps*angle,r=radius(i/steps)
    const row=[[-t,.112],[-t*.51,.125],[.18*t,.13],[t,.113]].map(([w,d])=>[x+dir*d,y+flip*(r+w)*cos(a),z+(r+w)*sin(a)])
    if(prev)for(let k=0;k<3;k++)quad(prev[k],row[k],row[k+1],prev[k+1],[0xb87265,0xeaab99,0xd28b7b][k])
    prev=row
   }
  }
  coil(PI*2,()=>.155,26,.012)
  coil(PI*4.6,u=>.132-.12*u,44,.016)
 }
 for(const s of [-1,1]){
  const y=axis+s*half
  for(let j=0;j<=5;j++)pier(x0+j*2.96,y,1)
  for(let j=0;j<5;j++)wall(x0+j*2.96+.184,y,x0+(j+1)*2.96-.184,y,10)
  for(const x of [x0,x1]){
   const end=axis+s*wing
   pier(x,end,.94)
   wall(x,y+s*.184,x,end-s*.171,1)
   for(let j=0;j<6;j++)volute(x,y+s*(.401+j*.39),x===x0?-1:1,s*(j%2?1:-1))
  }
 }
 // Pale stone shoulders and a warmer bond of short pavers down the centre.
 // Recessed joints share vertices with the base strip along each course.
 const p=(x,y,dz=0)=>[x,axis+y,grade31(x)+dz]
 const N=80,W=1.898
 const tile=[0xd7b9a2,0xddc3ae,0xdecbb5,0xd2b398,0xdcc5ac,0xe6c6a7]
 for(let i=0;i<N;i++){
  const a=x0+14.8*i/N,b=x0+14.8*(i+1)/N
  function lane(l,r,h,c,f,t=f,from=a,to=b){
   quad(p(from,l,h),p(to,l,h),p(to,r,h),p(from,r,h),c,f,t)
  }
  lane(-W,W,-.002,0xb59d88,.95)
  for(let j=0;j<11;j++){
   const u=-1.045+.19*j
   const shade=.86+.22*rand()
   lane(u+.0025,u+.1875,0,tile[Math.floor(tile.length*rand())],shade,shade,a+.0025,b-.0025)
  }
  for(let s of [-1,1]){
   for(const [l,r,c,h,k] of [[1.045,1.075,0xcfae92,.95,.95],[1.075,1.46,0xeaded0,1,.99],[1.46,1.62,0xeaded0,.99,.63],[1.62,W,0xd9b8a6,.63,.69]]){
    const joint=i%4===0?.003:0
    if(s>0)lane(l,r,0,c,h,k,a+joint)
    else lane(-r,-l,0,c,k,h,a+joint)
   }
   quad(p(a,W*s,-.294),p(b,W*s,-.294),p(b,W*s,-.005),p(a,W*s,-.005),0xb87669,.44,.87)
   quad(p(a,W*s,-.094),p(b,W*s,-.094),p(b,(W+.046)*s,-.07),p(a,(W+.046)*s,-.07),dark)
   quad(p(a,(W+.046)*s,-.07),p(b,(W+.046)*s,-.07),p(b,(W+.046)*s,-.022),p(a,(W+.046)*s,-.022),rose)
   quad(p(a,(W+.046)*s,-.022),p(b,(W+.046)*s,-.022),p(b,W*s,-.013),p(a,W*s,-.013),light)
  }
  quad(p(a,W,-.294),p(b,W,-.294),p(b,-W,-.294),p(a,-W,-.294),shadow)
 }
 for(let s of [-1,1]){
  const a=s<0?x0:x1,b=a+s*.63
  quad(p(a,-W,-.294),p(a,W,-.294),p(a,W,0),p(a,-W,0),dark)
  // A short apron meets the road at each bank. It also covers the old
  // triangular gap between the sloping edge of the plaza and the bridge.
  const h=s<0?.009:.014
  quad(p(a,-W),[b,axis-W,h],[b,axis+W,h],p(a,W),0xd7cabb)
  for(const t of [-1,1]){
   quad(p(a,t*W),[b,axis+t*W,h],[b,axis+t*W,-.08],p(a,t*W,-.08),0x998a7d)
  }
 }
 // White narrow coping stones along the two notches (see 33_2).
 function border(x,y,X,Y){
  const length=Math.hypot(X-x,Y-y),dx=.049*(Y-y)/length,dy=.049*(x-X)/length
  const a=[x+dx,y+dy,.049],b=[X+dx,Y+dy,.049],c=[X-dx,Y-dy,.049],d=[x-dx,y-dy,.049]
  quad(a,b,c,d,0xe8dfcd)
  join([a,b,c,d].map(([x,y])=>[x,y,-.066]),[a,b,c,d],0xc4bcb1,.63,.94)
 }
 for(let [y,t] of [[23.61,23.10],[30.41,32.37]]){
  border(21.43,y,23.4,y)
  border(23.4,y,23.4,t)
  border(25.4,t,27.19,t)
  border(27.19,t,27.19,y)
 }
 const g=new T.BufferGeometry
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere()
 const mesh=new T.Mesh(g,plaster(rand))
 mesh.name='Cầu đỏ · trục quảng trường'
 mesh.castShadow=mesh.receiveShadow=true;mesh.layers.enable(7)
 terrain.add(mesh)
 return mesh
}
