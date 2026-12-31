import {garden16} from './garden16.js'
import * as T from 'three'

// Geometry located from the view axes of panoramas 33, 08 and 15, in metres.
// Architectural coordinates (east, north, up) become Three.js (east, up, -north).
export function precinct8(scene,loader,sen,pbr,grid,ground){
 let seed=17371
 const rng=()=>((seed=Math.imul(seed,48271)>>>0)/4294967296)
 const matrix=new T.Matrix4(),quat=new T.Quaternion(),scale=new T.Vector3()
 const origin=new T.Vector3(),axis=new T.Vector3(0,1,0),temp=new T.Color()
 const components=[],hold=[]
 function set(node,m,col){
  if(node.count>=node.instanceMatrix.count)throw Error('Garden capacity')
  node.setMatrixAt(node.count,m);node.setColorAt(node.count++,col)
 }
 function batch(group,geo,mat,n,cast=true){
  const o=new T.InstancedMesh(geo,mat,n)
  o.name=group.name+' · '+geo.type
  o.count=0;o.receiveShadow=true;o.castShadow=cast;o.layers.enable(7)
  group.add(o);hold.push(o);return o
 }
 function section(name,x,y,r){
  const gr=new T.Group;gr.name=name;scene.add(gr)
  components.push([gr,x,-y,r]);return gr
 }
 const unit=new T.BoxGeometry(1,1,1),line=new T.CylinderGeometry(.82,1,1,8)
 const paint=new T.MeshStandardMaterial({roughness:.832})
 const granite=pbr.native('granite8')
 unit.setAttribute('color',new T.Float32BufferAttribute(new Array(unit.attributes.position.count*3).fill(1),3))
 function block(b,x,y,z,w,d,h,c){
  matrix.makeScale(w,h,d).setPosition(x,z,-y);set(b,matrix,temp.setHex(c))
 }
 function rod(b,x,y,z,u,v,t,r,col){
  const delta=new T.Vector3(u-x,t-z,y-v)
  const len=delta.length()
  matrix.compose(origin.set(.5*(x+u),.5*(t+z),-.5*(y+v)),quat.setFromUnitVectors(axis,delta.normalize()),scale.set(r,len,r))
  set(b,matrix,temp.setHex(col))
 }
 function clip(x,y,w,d){
  for(let a=Math.round((184+x-w/2)*10);a<=Math.round((184+x+w/2)*10);a++)
   for(let b=Math.round((184-y-d/2)*10);b<=Math.round((184-y+d/2)*10);b++)grid[b*4000+a]=255
 }
 const tx=loader.load(VL.RL_Leaf_TinyB);tx.colorSpace=T.SRGBColorSpace
 const leaf=new T.MeshStandardMaterial({map:tx,alphaTest:.348,roughness:.86,side:T.DoubleSide})
 leaf.shadowSide=T.DoubleSide
 const cards=new T.PlaneGeometry(1,1)
 function twig(o,x,y,z,w,h,f,yaw,tilt){
  matrix.compose(origin.set(x,z,-y),quat.setFromEuler(new T.Euler(tilt,yaw,.184*Math.sin(26.7*x+17.3*y),'YXZ')),scale.set(w,h,1))
  set(o,matrix,temp.setRGB(.67*f,.886*f,.747*f))
 }
 const plaza=section('33 · Vườn sau bệ tượng',58,26.7,54)
 const rock=batch(plaza,unit,granite,56),posts=batch(plaza,line,paint,248)
 const leaves=batch(plaza,cards,leaf,2400,false)
 const mid=26.7
 // Granite edging, black polished margins and two recessed rectangular lotus beds.
 block(rock,58.43,mid,.458,.85,10.83,.885,0x909597)
 block(rock,58.39,mid,.917,1.,10.91,.056,0xabb0b1)
 block(rock,58.37,mid,.958,.755,10.69,.047,0x4a4432)
 clip(58.43,mid,.9,10.85)
 const terrace=new T.MeshStandardMaterial({roughness:.286,metalness:.19,color:0x242326})
 const polished=batch(plaza,unit,terrace,3)
 block(polished,56.581,mid,.617,1.55,1.851,.043,0xffffff)
 const pondMat=new T.MeshStandardMaterial({roughness:.22,metalness:.12})
 const beds=batch(plaza,unit,pondMat,4)
 const low=sen.make(sen.models.pad2[0],84)
 for(const o of [low]){o.removeFromParent();plaza.add(o);o.layers.set(0);o.rotation.x=-Math.PI/2;o.matrixAutoUpdate=true;o.count=0}
 for(let s of [-1,1]){
  let y0=mid+s*4.014
  for(const i of [-1,1]){
   block(rock,57.15+.848*i,y0,.631,.106,2.963,.421,0x818583)
   block(rock,57.15+.848*i,y0,.85,.141,2.98,.041,0xa6a8a4)
   block(rock,57.15,y0+i*1.442,.631,1.765,.11,.421,0x858684)
   block(rock,57.15,y0+i*1.442,.85,1.83,.127,.04,0xa6a8a4)
  }
  block(beds,57.15,y0,.749,1.69,2.79,.06,0x203731)
  clip(57.15,y0,1.8,2.98)
  for(let i=0;i<40;i++){
   const x=56.446+rng()*1.395,y=y0+2.61*(rng()-.5),z=.868+rng()*.515
   rod(posts,x,y,.759,x,y,z,.006,0x565f26)
   const r=.119+rng()*.146
   matrix.compose(origin.set(x,y,z),quat.setFromEuler(new T.Euler(rng()-.47,rng()-.5,rng()*6.28)),scale.set(r,r,r))
   set(low,matrix,temp.setHex(i%3?0x59796a:0x60815c))
  }
  // The two rows keep the sightline to the face and name plate clear.
  for(let i=0;i<3;i++){
   const y=mid+s*(1.21+1.798*i),x=58.41
   const height=3.72+.267*Math.sin(s*3.79+i)
   rod(posts,x,y,.958,x,y,height+.926,.056,0x504134)
   for(let j=0;j<264;j++){
    const a=2.39996*j,frac=(j+.2)/264
    const r=(.19+.224*Math.sqrt(1.-frac*frac))*(.39+rng()*.707)
    const z=1.221+frac*(height-.39)
    twig(leaves,x+r*Math.cos(a),y+r*Math.sin(a),z,.379+rng()*.453,.38+rng()*.557,.386+.311*frac+.268*rng(),a,.445-rng()*.951)
   }
  }
  rod(posts,58.87,mid+s*4.87,.005,58.87,mid+s*4.87,1.969,.027,0x796c53)
  rod(posts,58.87,mid+s*4.87,1.931,58.87,mid+s*3.721,.913,.021,0x8a7a61)
 }
 rod(posts,58.88,mid-5.03,1.888,58.88,mid+5.03,1.888,.022,0x998361)
 const hedges=garden16(scene,clip,grid,ground,pbr)
 const grove=section('15 · Bồn viền nhà sàn',-21,-10,43)
 const villa=batch(grove,cards,leaf,2050,false)
 function border(o,x,y,u,v,h,step){
  const n=Math.ceil(Math.hypot(u-x,v-y)/step)
  for(let i=0;i<n;i++){
   const f=(i+.5)/n,a=x+(u-x)*f,b=y+(v-y)*f
   const ix=Math.round((184+a)*10),iy=Math.round((184-b)*10)
   if(ground[iy*4000+ix]<136||grid[iy*4000+ix]>1)continue
   for(let j=0;j<9;j++){
    const t=rng()*6.2831,z=h*(.246+.604*rng()),r=.22*rng()
    twig(o,a+r*Math.cos(t),b+r*Math.sin(t),z,.387+.34*rng(),.447+.276*rng(),.643+.362*rng(),t,-rng()*1.047)
   }
  }
 }
 for(const s of [-1,1]){

  border(villa,-20.94+s*6.8,-2.416,-20.94+s*1.703,-2.416,.564,.135)
  border(villa,-20.94+s*6.8,-16.659,-20.94+s*2.055,-16.659,.503,.128)
 }

 const sod=section('08 · Cỏ xén theo bốn mảng quanh sao',-30.4775,80.1175,43)
 const blades=batch(sod,cards,leaf,6600,false)
 function starEdge(points){
  for(let i=1;i<points.length;i++){
   const [x,y]=points[i-1],[X,Y]=points[i]
   const n=Math.ceil(Math.hypot(X-x,Y-y)/.094)
   for(let j=0;j<n;j++){
    const t=(j+.5)/n,a=x+(X-x)*t,b=y+(Y-y)*t
    for(let k=0;k<4;k++){
     const yaw=rng()*Math.PI*2
     twig(blades,a+.064*Math.cos(yaw),b+.064*Math.sin(yaw),.145+.046*rng(),.146,.113,.8+.19*rng(),yaw,-1.42)
    }
   }
  }
 }
 for(const k of [-1,1]){
  for(const a of [.2*Math.PI,.6*Math.PI]){
   const point=(ang,r)=>[-30.4775+k*Math.sin(ang)*r,80.1175-Math.cos(ang)*r]
   const pts=[point(a,7.39)]
   for(let i=0;i<=38;i++)pts.push(point(a+.506*(i/19-1),14.217))
   pts.push(pts[0])
   starEdge(pts)
  }
 }

 for(const node of hold)if(node.count){node.computeBoundingSphere();node.matrixAutoUpdate=false}
 return (camera,q)=>{
  hedges(camera,q)
  for(const [g,x,z,r] of components)g.visible=(x-camera.position.x)**2+(z-camera.position.z)**2<(r*[.718,1,1.189][q])**2
 }
}
