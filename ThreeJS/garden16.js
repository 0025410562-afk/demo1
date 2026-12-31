import * as T from 'three'

// Axes from the site's ground plan in metres. The curves follow the existing road
// edges and the inside of the walk in panoramas 05_5, 06_0..3 and 08_2.
// Split the low edge only at the path junctions, the footbridge and the steps.
export const borders16=[
 {name:'Nhà gỗ',height:1.033,r:.399,front:true,points:[
 [-36.014,31.854],[-40.995,31.98],[-42.69,32.392],[-61.5,33.96],[-63.73,34.12],[-64.04,34.48],[-64.45,41.9],[-64.97,52.27],[-65.22,57.31]]},
 {name:'Đền thờ',height:.97,r:.398,front:true,points:[
 [-26.766,31.694],[-21.54,31.291],[-4.56,31.224],[3.32,31.181]]},
 {name:'Hồ sen · đầu cầu',height:.364,r:.227,points:[
 [-19.99,22.22],[-21.76,22.733],[-23.10,22.99],[-28.68,23.422]]},
 {name:'Hồ sen · đường dạo',height:.393,r:.231,points:[
 [-36.03,23.781],[-40.605,23.981],[-61.991,25.743],[-63.8,25.81],[-65.58,20.52],[-68.53,18.965],[-74.02,15.947],[-78.599,11.753],[-82.659,5.902],[-84.43,1.281],[-84.066,-2.63],[-82.93,-5.53],[-80.587,-8.61],[-80.827,-15.553],[-83.62,-26.144],[-83.897,-32.546],[-82.1,-35.369],[-77.334,-38.263],[-69.033,-40.961],[-60.311,-42.508],[-50.495,-43.063],[-43.155,-42.533],[-40.669,-41.29],[-38.106,-41.039],[-35.343,-38.25],[-34.504,-33.049],[-35.582,-28.022],[-38.958,-22.288],[-39.459,-16.093],[-36.866,-10.252],[-34.328,-7.676],[-33.227,-5.76],[-31.72,-4.05],[-34.164,-2.091]]},
 {name:'Hồ sen · nhà sàn',height:.412,r:.236,points:[
 [-33.003,-.136],[-31.534,-1.094],[-29.982,-2.341],[-28.115,-1.913],[-24.628,1.21],[-22.002,4.331],[-20.757,6.699],[-20.653,8.762]]}
]
const {sin:S,cos:C,PI}=Math,TAU=2*PI,V=(x,y,z)=>new T.Vector3(x,y,z)
const mix=(a,b,t)=>a+(b-a)*t
function generator(seed){
 return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}

// Two coats of leaves have different frequencies. At a distance a continuous
// cross-section retains its shape. Close to it, tiny shoots break the silhouette.
function foliageMaps(){
 const random=generator(952)
 const canvas=(w,h)=>{
  const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')
 }
 function map(ctx,repeat=false){
  const tex=new T.CanvasTexture(ctx.canvas)
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  if(repeat)tex.wrapS=tex.wrapT=T.RepeatWrapping
  return tex
 }
 function blade(g,x,y,a,l,w,hue,sat,light,flower=false){
  g.save();g.translate(x,y);g.rotate(a);g.scale(w,l)
  g.beginPath();g.moveTo(0,0)
  if(flower){
   g.bezierCurveTo(-.47,-.35,-.8,-.97,-.03,-1)
   g.bezierCurveTo(.86,-.83,.4,-.24,0,0)
  }else{
   g.bezierCurveTo(-.38,-.16,-.69,-.45,.03,-1)
   g.bezierCurveTo(.19,-.73,.84,-.32,0,0)
  }
  const c=g.createLinearGradient(-.44,-.16,.45,-.66)
  const hsl=v=>'hsl('+hue+','+sat+'%,'+v+'%)'
  c.addColorStop(0,hsl(light*.62));c.addColorStop(.5,hsl(light*.91));c.addColorStop(.55,hsl(light*1.1));c.addColorStop(1,hsl(light))
  g.fillStyle=c;g.fill()
  g.strokeStyle='rgba(246,247,176,.32)';g.lineWidth=.027;g.beginPath();g.moveTo(0,-.05);g.quadraticCurveTo(.058,-.45,.025,-.9);g.stroke()
  g.restore()
 }
 function shoot(ctx,x,y,a,r,green,light,flowers=0){
  ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(r,r)
  ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-.78);ctx.lineWidth=.017
  ctx.strokeStyle=green?'#627031':'#62552b';ctx.stroke()
  for(let j=0;j<8;j++){
   let ang=(j%2?1:-1)*(.84+random()*.79-j*.06)
   blade(ctx,0,-.097*j,ang,.274+random()*.205,green?.105+random()*.061:.206+random()*.107,
    (green?72:93)+random()*22,47+random()*26,light*(.64+.055*j+random()*.29))
  }
  if(flowers){
   const hue=311+random()*26
   for(let j=0;j<flowers;j++){
    const x=(random()-.5)*.477,y=-.766+random()*.289,phi=random()*TAU
    for(let i=0;i<3;i++)blade(ctx,x,y,phi+i*TAU/3,.134+.109*random(),.156+random()*.118,hue+random()*12,88,41+random()*24,true)
    ctx.fillStyle='#ffe6ae';ctx.beginPath();ctx.arc(x,y,.021,0,TAU);ctx.fill()
   }
  }
  ctx.restore()
 }
 const hedge=canvas(1024,512)
 hedge.fillStyle='#253811';hedge.fillRect(0,0,1024,512)
 const palette=Array.from({length:64},(_,i)=>{
  const stamp=canvas(100,100)
  shoot(stamp,50,91,(random()-.5)*.49,78,true,13+.432*i)
  return stamp.canvas
 })
 for(let i=0;i<1950;i++){
  const x=random()*1024,y=random()*512,a=(random()-.5)*4.08,r=51+random()*46
  const stamp=palette[Math.floor(43*random()+20*i/1950)]
  const w=(x<110?[0,1024]:x>914?[0,-1024]:[0]),h=(y<110?[0,512]:y>402?[0,-512]:[0])
  for(const dx of w)for(const dy of h){
   hedge.save();hedge.translate(x+dx,y+dy);hedge.rotate(a)
   hedge.drawImage(stamp,-r*.5,-r*.91,r,r);hedge.restore()
  }
 }
 const sprigs=canvas(1024,1024)
 for(let i=0;i<16;i++){
  const x=(i%4)*256,y=(i>>2)*256,grass=i<4
  sprigs.save();sprigs.beginPath();sprigs.rect(x+2,y+2,252,252);sprigs.clip()
  for(let j=0;j<5;j++){
   const angle=(j-2)*.342+(random()-.5)*.16
   shoot(sprigs,x+128,y+229,angle,145+random()*42-18*Math.abs(j-2),grass,(grass?34:23)+random()*13,i<8?0:i<12?1:4)
  }
  sprigs.restore()
 }
 return {hedge:map(hedge,true),sprigs:map(sprigs)}
}

// Custom indexed batches use z-up throughout. Cards are fixed to the twig, not the camera.
class Batch {
 constructor(){this.p=[];this.index=[];this.col=[];this.uv=[]}
 point(v,c,u=0,w=0){
  const n=this.p.length/3
  this.p.push(v.x,v.y,v.z);this.uv.push(u,w);this.col.push(c.r,c.g,c.b)
  return n
 }
 quad(a,b,c,d){this.index.push(a,b,c,a,c,d)}
 sprig(o,dir,across,s,t,tile,color){
  const u=.25*(tile%4)+.002,v=.25*(3-(tile>>2))+.002
  const bottom=o.clone().addScaledVector(dir,-.12*t),top=o.clone().addScaledVector(dir,.88*t)
  const i=this.point(bottom.clone().addScaledVector(across,-.455*s),color,u,v)
  this.point(bottom.addScaledVector(across,.455*s),color,u+.246,v)
  this.point(top.clone().addScaledVector(across,.5*s),color,u+.246,v+.246)
  this.point(top.addScaledVector(across,-.5*s),color,u,v+.246)
  this.quad(i,i+1,i+2,i+3)
 }
 mesh(group,mat,name,cast){
  if(!this.index.length)return
  const geo=new T.BufferGeometry()
  for(const [key,arr,dim] of [['position',this.p,3],['color',this.col,3],['uv',this.uv,2]])
   geo.setAttribute(key,new T.Float32BufferAttribute(arr,dim))
  geo.setIndex(this.index);geo.computeVertexNormals();geo.computeBoundingSphere()
  const m=new T.Mesh(geo,mat);m.name=name;m.castShadow=cast;m.receiveShadow=true
  m.matrixAutoUpdate=false;group.add(m)
  return m
 }
}
const grey=(x,y=x,z=x)=>new T.Color(x,y,z)
function clippedPath(points){
 const p=points.map(([x,y])=>new T.Vector2(x,y)),path=new T.CurvePath()
 let prev=p[0]
 for(let i=1;i<p.length-1;i++){
  const v=p[i],left=p[i-1],right=p[i+1]
  const r=Math.min(1.16,.39*v.distanceTo(left),.39*v.distanceTo(right))
  const a=v.clone().lerp(left,r/v.distanceTo(left)),b=v.clone().lerp(right,r/v.distanceTo(right))
  path.add(new T.LineCurve(prev,a));path.add(new T.QuadraticBezierCurve(a,v,b));prev=b
 }
 path.add(new T.LineCurve(prev,p.at(-1)))
 return path
}

export function garden16(scene,clip,grid,grass,pbr){
 // Match the narrow accordion doors from Cong_Lang_Cu. Clear the former
 // steel doors and the larger V15 slab before applying the original footprint.
 for(let i=1480;i<=1574;i++)for(let j=1494;j<=1537;j++){
  const u=Math.abs(i*.1-184+31.39),v=184-j*.1-32.485
  if(u>4.688||Math.abs(v)>2.113)continue
  const base=(Math.abs(u-2.184)<.302||Math.abs(u-3.331)<.302)&&Math.abs(Math.abs(v)-.874)<.31
  const rail=u>2.186&&u<3.36&&Math.abs(Math.abs(v)-.874)<.109
  const panel=u>.861&&u<1.986&&v>-.95&&v<-.085&&Math.abs(v+.128+1.387*Math.abs(u-1.444))<.174
  const wall=u>4.147&&(Math.abs(v)<.139||u<4.37&&Math.abs(v)<1.12)
  grid[j*4000+i]=base||panel||rail||wall?255:u<=4.368&&Math.abs(v)<=1.856?20:0
 }
 // The blue bridge is an arch with a 10.46 m span. The shoreline grid
 // crosses it. Use the actual 28 deck segments for the floor and clear
 // only the space between the two rail centre lines.
 for(let j=92;j<=207;j++){
  const y=j*.1,t=Math.min(28,Math.max(0,28*(y-9.735)/10.46))
  const n=Math.floor(t),height=i=>.17+.782*(1-(i/14-1)**2)
  const h=(j===97||j===202) ? .164 : (t===0||t===28) ? .146 : height(n)+(height(n+1)-height(n))*(t-n)
  for(let x=-198;x<=-182;x++){
   const post=j>=97&&j<=202&&Math.abs(x*.1+18.98)>.647
   grid[(1840-j)*4000+1840+x]=post?255:Math.round(100*h)
  }
 }
 const rng=generator(716177),maps=foliageMaps(),root=new T.Group()
 root.name='Vườn · hàng rào cỏ và giàn hoa giấy';root.rotation.x=-PI/2;scene.add(root)
 const make=(p={})=>new T.MeshStandardMaterial({vertexColors:true,roughness:.86,side:T.DoubleSide,...p})
 const mass=make({map:maps.hedge,bumpMap:maps.hedge,bumpScale:.009})
 const foliage=make({map:maps.sprigs,alphaTest:.32,roughness:.78})
 // Filter skylight through the small leaves, especially on the shaded side.
 foliage.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',
  'outgoingLight+=diffuseColor.rgb*.28;\n#include <opaque_fragment>')}
 const trim=make(),parts=[]
 function track(mesh,d){
  const b=mesh.geometry.boundingSphere
  parts.push([mesh,b.center.x,-b.center.y,b.radius,d])
 }
 // The landing seen on 06_0 joins the last paving course to the existing bank steps.
 // Use their actual end vertices to avoid a grass strip or a step in the walk height.
 const south=V(-33.807,-1.786,.062),north=V(-32.623,-.404,.062)
 const A=V(-37.189,-3.129,.298),B=V(-36.29,-1.012,.298)
 const surface=(u,v)=>south.clone().lerp(A,u).lerp(north.clone().lerp(B,u),v)
 const walk=new Batch()
 const pave=(u,v,U,W,z,color)=>{
  const n=walk.p.length/3
  for(const pos of [surface(u,v),surface(u,W),surface(U,W),surface(U,v)]){
   pos.z+=z;walk.point(pos,color)
  }
  walk.quad(n,n+1,n+2,n+3)
 }
 pave(0,0,1,1,-.005,new T.Color(0x726f65))
 for(let k=0;k<9;k++)for(let j=0;j<5;j++)
  pave(k/9+.0006,j/5+.001,(k+1)/9-.0006,(j+1)/5-.001,0,new T.Color(0xb6b0a6).multiplyScalar(.91+.107*S(k*7.61+j*2.06)))
 for(const v of [0,1]){
  const side=v?1:-1,c=new T.Color(0xd2cfc2)
  pave(0,v,1,v+.047*side,.004,c)
  const n=walk.p.length/3
  for(const [u,z] of [[0,.004],[1,.004],[1,-.356],[0,-.116]]){
   const p=surface(u,v+.047*side);p.z+=z;walk.point(p,c)
  }
  walk.quad(n,n+1,n+2,n+3)
 }
 track(walk.mesh(root,pbr?pbr.native('granite8'):trim,'Nối đường dạo với bậc xuống hồ',false),58)
 for(let i=0;i<=97;i++)for(let j=0;j<=55;j++){
  const {x,y,z}=surface(i/97,j/55)
  const at=Math.round((184-y)*10)*4000+Math.round((184+x)*10)
  if(grass)grass[at]=0
  if(grid[at]<254)grid[at]=Math.round(100*z)
 }
 for(const border of borders16){
  const {name,r,points,height:H,front}=border
  let pathPoints=points
  if(name==='Hồ sen · đường dạo')pathPoints=[...points.slice(0,-1),[-33.924,-2.241],[-36.99,-3.453]]
  if(name==='Hồ sen · nhà sàn')pathPoints=[[-36.106,-.629],[-32.728,-.013],...points.slice(1)]
  const path=clippedPath(pathPoints),L=path.getLength()
  const n=Math.ceil(L/(front?.132:.164)),step=L/n
  const run=new Batch(),curb=new Batch(),corners=[]
  let small=new Batch(),finest=new Batch(),circ=0
  // The bottom is pinched in, the shoulders roll over into the trimmed crown.
  const outline=[[-.64,.029,.19],[-.86,.21,.41],[-.964,.423,.71],[-.994,.721,.84],[-.93,.907,.9],[-.72,.97,.933],[-.33,.99,.967],[0,1,1],[.33,.99,.975],[.72,.97,.946],[.93,.907,.86],[.994,.721,.784],[.964,.423,.63],[.86,.21,.393],[.64,.029,.19]]
  const ring=outline.length
  for(let j=0;j<=n;j++){
   const t=j/n,s=step*j,center=path.getPoint(t)
   const dir=path.getPoint(Math.min(1,t+.044/L)).sub(path.getPoint(Math.max(0,t-.044/L))).normalize()
   const x=center.x,y=center.y,A=V(dir.x,dir.y,0),B=V(-dir.y,dir.x,0)
   const at=(w,h,along=0)=>V(x+dir.x*along+B.x*w,y+dir.y*along+B.y*w,h)
   const end=Math.min(s,L-s)
   const h=H*(1+.017*S(s*4.74)+.012*S(s*9.77)+.012*rng()-.051*Math.exp(-end*10))
   const narrow=front&&name==='Nhà gỗ'?Math.min(1,.758+.242*Math.min(1,Math.abs(s-4.35)/2.562)):1
   const radius=r*narrow*(1+.027*C(s*4.21)+.031*S(s*1.741)-.18*Math.exp(-end*12))
   const tone=(front?.935:1.065)+.074*C(s*2.23)+.096*S(5.197*s)+.052*S(13.87*s)
   // Fill the walk mask on the same centre curve as the visible hedge, including bends.
   clip(x,y,radius*1.57,radius*1.57)
   for(let k=0;k<ring;k++){
    const [w,z,ao]=outline[k],value=ao*tone*(.864+.234*rng())
    const p=at(w*radius+(rng()-.5)*.029,z*h+(rng()-.5)*.024)
    const a=run.point(p,grey(value*1.025,value,value*.927),s*.641,k*(front?.226:.113))
    if(k&&j)run.quad(a-ring-1,a-ring,a,a-1)
    if(!j||j===n)corners.push(p)
   }
   // Tinted soil and the narrow white edging visible along the road.
   if(front){
    const side=name==='Nhà gỗ'?1:-1
    const d=side*(r*narrow+.053)
    const prof=[[-d,.043,0x443721],[d*.835,.043,0x382b1b],[d*.835,.089,0x88867b],[d*1.061,.089,0xbcb9aa],[d*1.061,-.054,0x99968b]]
    for(const [k,[w,z,c]] of prof.entries()){
     const i=curb.point(at(w,z),new T.Color(c).multiplyScalar(.9+rng()*.122))
     if(j&&k)curb.quad(i-6,i-5,i,i-1)
    }
   }
   if(j===n)break
   for(let b=0;b<(front?26:12);b++){
    const top=b%4===0,side=top?(b%8?1:-1):((b+j)%2?1:-1)
    const v=top?rng()*.884:.172+rng()*.746
    const w=top?side*v*radius:side*radius*(.765+.17*S(v*PI)+rng()*.096)
    const z=top?h*(.939-.061*v*v):v*h
    const q=rng(),accent=q>.919?1.207:1,light=(.419+z/h*.602)*(.632+.493*rng())*tone
    const u=at(w,z,step*rng()),sw=(rng()-.5)*1.4
    const dir=V(B.x*side*(top?.39:.827)+A.x*sw,B.y*side*(top?.39:.827)+A.y*sw,.65+.525*rng()).normalize()
    const a=A.clone().multiplyScalar(side).addScaledVector(B,(rng()-.5)*2.05).normalize()
    const scale=(front?.105:.078)*(1+rng()*.78)
    ;(b%3?finest:small).sprig(u,dir,a,scale*1.093,scale,Math.floor(4*rng()),grey(light*accent,light,light*.893))
   }
   circ+=step
   if(circ>9.5||j===n-1){
    track(small.mesh(root,foliage,name+' · ngọn',false),27)
    track(finest.mesh(root,foliage,name+' · chồi non',false),12)
    small=new Batch();finest=new Batch();circ=0
   }
  }
  // Close the two cut faces with the same fine leaf material, no exposed void at the ends.
  for(let j=0;j<2;j++){
   const cap=corners.slice(j*ring,(j+1)*ring)
   const origin=cap[0].clone().lerp(cap[ring-1],.5)
   const o=run.point(origin.clone().add(V(0,0,H*.463)),grey(.65),.363,.438)
   cap.forEach((v,k)=>run.point(v,grey(outline[k][2]),.363+outline[k][0]*r*.64,v.z*1.14))
   for(let k=0;k<ring;k++)run.index.push(o,o+1+k,o+1+(k+1)%ring)
  }
  track(run.mesh(root,mass,name+' · cỏ xén',true),111)
  if(front)track(curb.mesh(root,trim,name+' · gờ',false),69)
 }
 growVines(root,track,foliage,trim)
 return (camera,q)=>{
  const scale=[.549,.824,1][q]
  for(const [m,x,z,r,d] of parts)m.visible=(camera.position.x-x)**2+(camera.position.z-z)**2<(r+scale*d)**2
 }
}

function growVines(root,track,foliage,trim){
 const rng=generator(59276),bark=new Batch(),leaves=new Batch(),flowers=new Batch(),fine=new Batch()
 const barkColor=new T.Color(0x997950),dark=new T.Color(0x574739)
 // Build tapered limbs with a transported cross section. The ridges turn slowly up
 // the stem and continue along the lateral shoots, above the low white wall.
 function branch(points,r0,r1,steps=9){
  const path=new T.CatmullRomCurve3(points),rings=r0>.045?11:r0>.02?7:4
  const phase=rng()*TAU,axis=V(1,0,0),normal=V(0,0,1)
  for(let i=0;i<=steps;i++){
   const t=i/steps,p=path.getPoint(t),f=path.getTangent(t)
   if(Math.abs(axis.dot(f))>.98)axis.set(0,1,0)
   axis.addScaledVector(f,-axis.dot(f)).normalize()
   normal.crossVectors(f,axis).normalize()
   const r=mix(r0,r1,t)*(1+.058*C(14*t+phase))
   for(let j=0;j<rings;j++){
    const a=TAU*j/rings+phase+.29*t,groove=S(a*5+phase)
    const center=p.clone().addScaledVector(axis,C(a)*r*(1+.103*groove)).addScaledVector(normal,S(a)*r)
    const n=bark.point(center,dark.clone().lerp(barkColor,.461+.292*groove+.24*rng()))
    if(i){let m=j===rings-1?n-rings+1:n+1;bark.quad(n-rings,m-rings,m,n)}
   }
  }
  return path
 }
 const hue=[0xe11985,0xf81a9e,0xc70068,0xff52b9,0xee1889].map(v=>new T.Color(v))
 const ivory=new T.Color(0xffefd0)
 function bloom(p,dir,u,v){
  const bright=rng()<.027,primary=bright?ivory:hue[Math.floor(rng()*hue.length)]
  const a=rng()*TAU
  for(let j=0;j<3;j++){
   const b=a+TAU*j/3,radial=u.clone().multiplyScalar(C(b)).addScaledVector(v,S(b))
   const w=u.clone().multiplyScalar(-S(b)).addScaledVector(v,C(b)),len=.022+rng()*.017
   const tip=p.clone().addScaledVector(dir,len*.73).addScaledVector(radial,len)
   const center=p.clone().lerp(tip,.58).addScaledVector(radial,-.004)
   const i=fine.point(p,primary.clone().multiplyScalar(.48))
   fine.point(center.clone().addScaledVector(w,len*.522),primary)
   fine.point(tip,primary.clone().multiplyScalar(1.16))
   fine.point(center.clone().addScaledVector(w,-len*.46),primary)
   fine.point(center.clone().addScaledVector(dir,.007),primary.clone().multiplyScalar(.71))
   fine.index.push(i,i+1,i+4,i+4,i+1,i+2,i+4,i+2,i+3,i+4,i+3,i)
  }
  const middle=p.clone().addScaledVector(dir,.022),i=fine.point(middle.clone().addScaledVector(v,.004),ivory)
  fine.point(middle.clone().addScaledVector(u,.004),ivory)
  fine.point(middle.clone().addScaledVector(u,-.004),ivory)
  fine.index.push(i,i+1,i+2)
 }
 function spray(o,axis,k,blooms,size=1){
  const light=(.72+.5*rng())*(o.z>3.82?1.04:.865)
  for(let j=0;j<5;j++){
   const a=2.4*j+4.7*rng(),z=rng()*1.84-.92,r=Math.sqrt(1-z*z)
   const dir=V(C(a)*r,S(a)*r,z).addScaledVector(axis,.68).normalize()
   const u=dir.clone().cross(V(.082,.145,1)).normalize(),v=dir.clone().cross(u)
   const roll=rng()*TAU,across=u.clone().multiplyScalar(C(roll)).addScaledVector(v,S(roll))
   const span=(.238+.179*rng())*size,flower=blooms&&j<3
   const q=flower?((k===1||rng()<.34)?12:8):4
   const start=o.clone().addScaledVector(dir,j%2?.042:0)
   const color=flower?grey(light,light*.96,light*1.039):grey(light*.94,light,light*.892)
   ;(flower?flowers:leaves).sprig(start,dir,across,span*.859,span,q+Math.floor(4*rng()),color)
   if(flower&&j<2){
    const p=start.clone().addScaledVector(dir,.55*span)
    bloom(p,dir,u,v);bloom(p.clone().addScaledVector(u,.031),dir,u,v)
   }
  }
 }
 // The right vine arches over the centre span. The left plant has scattered
 // pink tips on longer, more open sprays, with daylight between branches.
 for(const k of [-1,1]){
  const local=(x,y,z)=>V(-31.39+k*x,32.485+y,z)
  const trunk=branch([local(5.126,-.403,.004),local(5.053,-.446,.53),local(5.182,-.516,1.003),
   local(5.287,-.43,1.38),local(5.208,-.414,1.679),local(5.493,-.626,2.196),local(5.635,-.626,2.759)],.104,.042,19)
  const right=k>0,leaders=[
   branch([trunk.getPoint(.414),local(5.651,-.41,1.514),local(6.282,-.653,1.948),local(6.622,-.798,2.671)],.059,.021),
   branch([trunk.getPoint(.592),local(5.393,-.817,1.983),local(5.475,-1.206,2.476),local(5.652,-1.275,3.04)],.055,.023),
   trunk]
  const support=branch([trunk.getPoint(.94),local(5.658,-.894,3.337),local(4.64,-1.341,3.758),local(3.28,-1.576,4.019),local(1.671,-1.692,4.12),local(right?.27:1.31,-1.827,4.111)],.031,.004,25)
  for(let i=0;i<(right?17:13);i++){
   const base=leaders[i%3].getPoint(.67+rng()*.33),outer=i%3===0,frontal=i%3===1
   const x=outer?6.22+2.047*rng():i<4?(right?.32:1.794)+rng():2.66+2.781*rng()
   const y=outer?-1.117+rng()*1.946:frontal?-1.885-.267*rng():-.955+1.741*rng()
   const z=outer?2.762+1.425*rng():4.031+(.387+.656*rng())*(right?1.13:.66)
   const fork=local((outer?6.438:5.59)+.359*rng(),(frontal?-1.617:-.871)+rng()*.848,3.069+.155*rng())
   const side=local(outer?6:5.62,outer?y*.7:y*.77,outer?z+.213:3.44+.446*rng())
   const peak=local(outer?x-.53:4.004,y,outer?z+.42:4.078+.36*rng())
   const limb=branch([base,base.clone().lerp(fork,.52).add(V(k*(rng()-.25)*.369,-rng()*.406,.053)),fork,side,peak,local(x,y,z)],.017+.013*rng(),.004,17)
   const count=outer?8:right?17:10
   for(let j=0;j<count;j++){
    const t=.354+.638*(j+rng())/count,from=limb.getPoint(t)
    const a=j*2.4+1.518*rng(),len=.372+.682*rng()
    const end=from.clone().add(V(k*C(a)*len,S(a)*len,.724*rng()-.424))
    if(Math.abs(end.x+31.39)<3.83&&end.y>30.54)end.z=Math.max(end.z,4.16)
    if(Math.abs(end.x+31.39)<2.57)end.z=Math.max(end.z,3.988)
    if(Math.abs(end.x+31.39)<5.439&&end.z<3.329)end.x=-31.39+k*5.574
    const elbow=from.clone().lerp(end,.52).add(V(.217*(rng()-.5),.166*(rng()-.5),.032+.163*rng()))
    const twig=branch([from,elbow,end],.0082,.0018,5)
    const heavy=(right?.893:.365)*(end.z>3.435?1:.534)
    const cluster=rng()<heavy
    for(let b=0;b<(right?7:5);b++){
     const f=(b+.8)/(right?7:5)
     spray(twig.getPoint(f),twig.getTangent(f),k,cluster&&f>.29,outer?.834:right?1.11:.888)
    }
   }
  }
  // Clusters growing from the horizontal supporting branch, above the awning.
  for(let j=0;j<(right?57:17);j++){
   const f=.276+.723*rng(),from=support.getPoint(f)
   const end=from.clone().add(V(.837*(rng()-.5),-.676*rng(),.053+rng()*(right?.764:.311)))
   const twig=branch([from,from.clone().lerp(end,.44).add(V(k*.12,.08,.19)),end],.007,.0018,5)
   for(let i=0;i<6;i++){
    const t=(i+.72)/6
    spray(twig.getPoint(t),twig.getTangent(t),k,rng()<(right?.91:.412),right?1.08:.824)
   }
  }
  // Drooping shoots stay in front of the drip edge, leaving the gold sign clear.
  for(let j=0;j<(right?21:7);j++){
   const anchor=support.getPoint(.287+rng()*.614)
   const x=Math.abs(anchor.x+31.39),y=-2.029-.241*rng(),long=x>2.82
   const end=local(x+.176*rng(),y-.232,3.931-(long?.397+.969*rng():.157*rng()))
   const cane=branch([anchor,local(x,-1.991,4.145),local(x-.079,y,3.978),end],.011,.0019,9)
   for(let b=0;b<12;b++){
    const u=(b+.78)/12
    spray(cane.getPoint(u),cane.getTangent(u),k,rng()<(right?.861:.319),.77)
   }
  }
 }
 // Keep the trained branches above the two sloped roof faces of the older gate.
 for(const bin of [bark,leaves,flowers,fine])for(let i=0;i<bin.p.length;i+=3){
  const u=Math.abs(bin.p[i]+31.39),v=Math.abs(bin.p[i+1]-32.485)
  if(u<4.58&&v<2.21&&bin.p[i+2]>3.47){
   const fade=Math.min(1,(4.58-u)/.91,(2.21-v)/.429)
   bin.p[i+2]+=(.265+Math.max(0,1.69-v)*.428)*fade
  }
 }
 track(bark.mesh(root,trim,'Hoa giấy · thân, nhánh và dây leo',true),89)
 track(leaves.mesh(root,foliage,'Hoa giấy · cành lá',true),90)
 track(flowers.mesh(root,foliage,'Hoa giấy · chùm hoa',true),90)
 track(fine.mesh(root,trim,'Hoa giấy · ba lá bắc ôm nhụy',false),19)
}
