// Carved wall head from the 11_1 and 11_3 cube faces. One generated wood
// texture for the five bays. The mouldings and centre panels project from it.
import * as T from 'three'
export function lintels24(root){
 const cn=document.createElement('canvas'),W=cn.width=2048,H=cn.height=512
 const c=cn.getContext('2d')
 let seed=6713
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 c.fillStyle='#82412c';c.fillRect(0,0,W,H)
 for(let j=0;j<32;j++){
  const x=64*j
  c.fillStyle='rgba(54,20,13,'+.29*rand()+')';c.fillRect(x,0,64,H)
  c.fillStyle='#34171585';c.fillRect(x,0,2,H)
  for(let k=0;k<38;k++){
   const t=x+rand()*64
   c.strokeStyle=rand()<.5?'#ee995222':'#290f0b2b'
   c.beginPath();c.moveTo(t,0);c.bezierCurveTo(t+9*rand(),251,t-10*rand(),375,t+rand()*4,H);c.stroke()
  }
 }
 for(const top of [0,380]){
  c.fillStyle='#7a3d29';c.fillRect(0,top,W,132)
  for(let i=0;i<460;i++){
   c.fillStyle=rand()<.4?'#ffe8c217':'#31160e21'
   c.fillRect(rand()*W,top+rand()*132,35+rand()*560,1)
  }
  c.fillStyle='#582c1d';c.fillRect(0,top+56,W,66)
  for(const [dy,col] of [[-2,'#301309'],[2,'#d69861'],[0,'#9f5c38']]){
   c.lineWidth=4;c.strokeStyle=col
   for(let j=0;j<32;j++){
    c.save();c.translate(64*j+(j%2?64:0),top+61+dy);c.scale(j%2?-1:1,1)
    c.beginPath();c.moveTo(-1,55)
    for(const [x,y] of [[61,55],[61,1],[4,1],[4,46],[51,46],[51,10],[14,10],[14,37],[41,37],[41,19],[24,19],[24,28],[32,28]])c.lineTo(x,y)
    c.stroke();c.restore()
   }
  }
 }
 // Horizontal grain, mitred corner frets, superposed diamonds around a flower.
 c.fillStyle='#703721';c.fillRect(658,137,732,239)
 for(let i=0;i<970;i++){
  c.fillStyle=rand()<.6?'#3a100d21':'#ffc08714';c.fillRect(659+rand()*594,137+rand()*237,rand()*136,1)
 }
 for(const [dy,col] of [[-2,'#35130c'],[2,'#d4955f'],[0,'#945231']]){
  c.save();c.translate(1024,256+dy);c.lineWidth=4;c.strokeStyle=col
  c.strokeRect(-360,-114,720,228)
  for(let j=0;j<4;j++){
   c.rotate(Math.PI/8);c.strokeRect(-67,-67,134,134)
  }
  for(const r of [17,51,81]){c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke()}
  for(let j=0;j<8;j++){
   c.rotate(Math.PI*.25);c.beginPath();c.ellipse(0,33,10,15,0,0,Math.PI*2);c.stroke()
  }
  c.restore()
  for(const a of [-1,1])for(const b of [-1,1]){
   c.save();c.translate(1024+357*a,256+109*b+dy);c.scale(-a,-b)
   for(let i=0;i<3;i++){
    c.strokeRect(6+i*20,6,18,18)
    if(i)c.strokeRect(6,6+i*20,18,18)
   }
   c.restore()
  }
 }
 const texture=new T.CanvasTexture(cn)
 texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=8
 const material=new T.MeshStandardMaterial({map:texture,bumpMap:texture,bumpScale:.004,roughness:.46,emissive:0x32190f,emissiveMap:texture})
 const geo=new T.PlaneGeometry(4.46,1.201).rotateX(-Math.PI/2)
 // Local +Y is the room, and +Z is up. The UV origin is the bottom left.
 const pos=geo.attributes.position,uv=geo.attributes.uv
 for(let i=0;i<4;i++)uv.setXY(i,pos.getX(i)/4.46+.5,pos.getZ(i)/1.201+.5)
 const parts=[]
 for(const y of [-.593,-.478,-.317,-.29,.29,.318,.48,.593]){
  parts.push([0,y,4.459,Math.abs(y)>.55?.046:.019])
 }
 for(const s of [-1,1])parts.push([s*.801,0,.021,.557])
 const wood=new T.MeshStandardMaterial({color:0x743d2a,emissive:0x1e0c06,roughness:.41})
 const beams=new T.InstancedMesh(new T.BoxGeometry(),wood,5)
 const bands=new T.InstancedMesh(geo,material,5)
 const trims=new T.InstancedMesh(new T.BoxGeometry(),wood,parts.length*5)
 const inset=new T.InstancedMesh(geo.clone(),material,5)
 const uv2=inset.geometry.attributes.uv
 for(let i=0;i<4;i++)uv2.setXY(i,.5+(uv.getX(i)-.5)*.351,.5+(uv.getY(i)-.5)*.464)
 const temp=new T.Object3D()
 for(let j=0;j<5;j++){
  const a=(j-2)*Math.PI/4
  function set(obj,k,x,y,z,w,d,h){
   temp.position.set(x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a),z+4.137)
   temp.rotation.z=a;temp.scale.set(w,d,h);temp.updateMatrix();obj.setMatrixAt(k,temp.matrix)
  }
  set(beams,j,0,-5.681,0,4.46,.329,1.199)
  set(bands,j,0,-5.508,0,1,1,1)
  set(inset,j,0,-5.49,0,.351,1,.464)
  for(const [i,[x,z,w,h]] of parts.entries())set(trims,j*parts.length+i,x,-5.508,z,w,.051,h)
 }
 // Round pilasters at the four mitres, visible in 11_0, 11_1 and 11_3.
 const posts=new T.InstancedMesh(new T.CylinderGeometry(.156,.163,5.31,24).rotateX(Math.PI/2),new T.MeshStandardMaterial({color:0x884736,roughness:.54}),4)
 for(let i=0;i<4;i++){
  const a=(i-1.5)*Math.PI/4
  posts.setMatrixAt(i,new T.Matrix4().makeTranslation(5.987*Math.sin(a),-5.987*Math.cos(a),2.655))
 }
 for(const mesh of [posts,beams,bands,trims,inset]){
  mesh.receiveShadow=true;mesh.name='Xà gỗ · hồi văn và ô chạm giữa';mesh.layers.enable(9);root.add(mesh)
 }
}
