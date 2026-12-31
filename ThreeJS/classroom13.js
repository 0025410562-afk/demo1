import * as T from 'three'
// Indexed, pre-lit exhibits in gallery coordinates. Local coordinates are metres, +Z up.
const vert=`
attribute vec3 tint;
attribute float surface;
varying vec3 w, n, col, eye;
varying float kind;
void main(){
 w=position;
 n=normalize(normalMatrix*normal);
 col=tint*tint*3.9688;
 kind=surface;
 vec4 p=modelViewMatrix*vec4(position,1.);
 eye=-p.xyz;
 gl_Position=projectionMatrix*p;
}`
const frag=`
varying vec3 w,n,col,eye;
varying float kind;
float hash(vec2 p){vec3 f=fract(p.xyx*vec3(.1031,.103,.0973));f+=dot(f,f.yzx+33.33);return fract((f.x+f.y)*f.z);}
float noise(vec2 v){
 vec2 p=floor(v),f=fract(v);f=f*f*(3.-2.*f);
 return mix(mix(hash(p),hash(p+vec2(1.,0.)),f.x),mix(hash(p+vec2(0.,1.)),hash(p+1.),f.x),f.y);
}
void main(){
 vec3 N=normalize(n),V=normalize(eye);
 vec3 d=abs(cross(dFdx(w),dFdy(w)));
 vec2 p=d.z>max(d.x,d.y)?w.xy:(d.y>d.x?w.xz:w.yz);
 float a=max(length(dFdx(p)),length(dFdy(p)));
 float detail=1.-smoothstep(.0015,.013,a);
 vec3 b=col;
 float F=1.-abs(dot(N,V));
 float dust=noise(p*390.)-.5;
 float warp=noise(p*6.);
 if(kind>3.5&&kind<4.5){
  vec2 t=vec2(p.x+p.y,p.x-p.y)*64.+.18*warp;
  vec2 v=fract(t);
  float k=mod(floor(t.x)+floor(t.y),4.);
  float band=k<2.?v.x:v.y;
  float val=.56+.49*smoothstep(.0,.105,band)+.189*sin(band*4.);
  b*=mix(1.,val*(.88+.23*hash(floor(t))),detail)*(.87+.2*warp+.1*noise(p*36.));
 }else if(kind>.5&&kind<1.5){
  b*=.76+.33*noise(vec2(p.x+p.y*.08,p.y*.074)*89.+warp*1.6)+.19*warp;
 }else if(kind>1.5&&kind<2.5){
  b*=.85+.24*noise(p*33.)+.07*warp+.175*F*F;
 }else if(kind>7.5&&kind<8.5){
  float h=(p.y-.34)*.64-.1*warp;
  b=mix(vec3(.059,.038,.028),vec3(.89,.297,.076),smoothstep(.0,1.3,h));
  b*=.87+noise(p*vec2(3.,8.))*.215;
 }else if(kind>13.5){
  vec2 t=w.xy*vec2(247.,6.);
  b*=.74+.44*noise(t+warp*2.)+.25*noise(t*.27);
 }else if(kind>11.5){
  vec2 t=mat2(.707,.707,-.707,.707)*p*3.18;
  vec2 c=abs(fract(t)-.5);
  float edge=smoothstep(.478,.494,max(c.x,c.y));
  b*=.8+.115*hash(floor(t))+.17*noise(14.*p);
  b=mix(b,b*vec3(1.1,1.56,2.13),edge);
 }else if(kind>10.5){
  b*=.79+.22*warp+.095*noise(105.*p);
 }else if(kind>9.5){
  vec2 t=abs(fract(p*1.23)-.5);
  b*=.76+.36*noise(p*18.)+.095*warp-.27*smoothstep(.495,.499,max(t.x,t.y));
 }
 b*=1.+dust*detail*((kind>2.5&&kind<3.5)?.057:.157);
 float shine=kind>5.5&&kind<6.5?.23:kind>2.5&&kind<3.5?.059:.014;
 if(kind<7.||kind>10.5&&kind<12.5)b+=shine*sqrt(max(b,vec3(0.)))*(pow(max(dot(reflect(-V,N),normalize(vec3(-.48,.76,.5))),0.),26.)+.54*pow(F,4.));
 gl_FragColor=vec4(b,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`
export async function classroom13(terrain,unpack){
 const piles=[],base=89.7*Math.PI/180
 for(const [name,u,v,angle] of [['lesson13',-5.33,13.048,-Math.PI/2],['field13',-13.042,11.611,Math.PI/2],['relief13',-9.013,7.56,Math.PI],['weave14',-13.012,17.624,Math.PI/2],['carry14',-5.355,21.601,-Math.PI/2]]){
  const pack=name.endsWith('14')?window.G14:window.G13
  if(!pack[name])continue
  const arr=await unpack(pack[name])
  delete pack[name]
  const [n,t]=new Uint32Array(arr,0,2),bytes=new Uint8Array(arr,8,n*16),shorts=new Int16Array(arr,8,n*8),signed=new Int8Array(arr,8,n*16)
  const pos=new Float32Array(n*3),norm=new Int8Array(n*3),tint=new Uint8Array(n*3),kind=new Uint8Array(n)
  for(let i=0;i<n;i++){
   for(let k=0;k<3;k++){
    pos[3*i+k]=shorts[8*i+k]/4096
    norm[3*i+k]=signed[16*i+6+k]
    tint[3*i+k]=bytes[16*i+9+k]
   }
   kind[i]=bytes[i*16+12]
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(pos,3))
  g.setAttribute('normal',new T.BufferAttribute(norm,3,true))
  g.setAttribute('tint',new T.BufferAttribute(tint,3,true))
  g.setAttribute('surface',new T.BufferAttribute(kind,1))
  g.setIndex(new T.BufferAttribute(new Uint32Array(arr,8+n*16,t),1))
  const mesh=new T.Mesh(g,new T.ShaderMaterial({vertexShader:vert,fragmentShader:frag,side:T.DoubleSide}))
  mesh.position.set(-76.15+u*Math.cos(base)-v*Math.sin(base),52.06+u*Math.sin(base)+v*Math.cos(base),.819)
  mesh.rotation.z=base+angle
  mesh.name=name
  const models=[g]
  let offset=8+n*16+4*t
  for(let i=0;i<2;i++){
   const simple=new T.BufferGeometry()
   for(const [key,attr] of Object.entries(g.attributes))simple.setAttribute(key,attr)
   const len=new Uint32Array(arr,offset,1)[0]
   simple.setIndex(new T.BufferAttribute(new Uint32Array(arr,offset+4,len),1))
   offset+=4+4*len
   models.push(simple)
  }
  mesh.matrixAutoUpdate=false;mesh.updateMatrix()
  // Subdivide only the index buffers. All sectors share the same position,
  // normal and baked lighting buffers, and switch detail together.
  const levels=[],runs=[]
  const toWorld=b=>{
   const w=b.clone().applyMatrix4(mesh.matrix)
   return new T.Box3(new T.Vector3(w.min.x,w.min.z,-w.max.y),new T.Vector3(w.max.x,w.max.z,-w.min.y))
  }
  g.computeBoundingBox()
  for(let level=0;level<3;level++){
   const tri=models[level].index.array,cells=new Map()
   for(let j=0;j<tri.length;j+=3){
    const a=3*tri[j],b=3*tri[j+1],c=3*tri[j+2]
    const x=(pos[a]+pos[b]+pos[c])/3,y=(pos[a+1]+pos[b+1]+pos[c+1])/3,h=(pos[a+2]+pos[b+2]+pos[c+2])/3
    const ix=Math.floor(x+.5),iy=Math.floor(y+1.45)
    const key=name==='relief13'?0:ix+16*iy+256*(h<.32?0:h<2.3?1:2)
    if(!cells.has(key))cells.set(key,[])
    cells.get(key).push(tri[j],tri[j+1],tri[j+2])
   }
   // Put adjacent sectors consecutively in one GPU index buffer. Camera changes
   // adjust only draw ranges, no CPU/GPU copies of visible triangles per frame.
   const slices=[],q=new T.Vector3()
   let first=0
   for(const key of [...cells.keys()].sort((a,b)=>a-b)){
    const index=cells.get(key),box=new T.Box3()
    for(const i of index)box.expandByPoint(q.fromArray(pos,i*3))
    tri.set(index,first)
    slices.push({begin:first,end:first+index.length,box:toWorld(box)})
    first+=index.length
   }
   levels.push({slices,index:models[level].index})
   while(runs.length<Math.ceil(cells.size/2)){
    const geo=new T.BufferGeometry()
    for(const [attr,buffer] of Object.entries(g.attributes))geo.setAttribute(attr,buffer)
    const run=new T.Mesh(geo,mesh.material)
    run.name=name+' · '+runs.length;run.matrixAutoUpdate=false;run.matrix.copy(mesh.matrix)
    run.frustumCulled=false;run.visible=false
    runs.push(run);terrain.add(run)
   }
  }
  piles.push({levels,runs,bounds:toWorld(g.boundingBox)})
 }
 const frustum=new T.Frustum(),vp=new T.Matrix4()
 return function refresh(camera,q){
  camera.updateMatrixWorld()
  frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  for(const m of piles){
   const d=m.bounds.distanceToPoint(camera.position)
   const visible=d<15.8&&frustum.intersectsBox(m.bounds)
   const focus=camera.fov<40
   const level=d>6.5||q===0&&d>2.4?2:q===0||!focus&&(d>3.3||q===1)?1:0
   const {slices,index}=m.levels[level]
   let used=0,begin=-1
   if(visible)for(let i=0;i<=slices.length;i++){
    const s=slices[i]
    if(s&&frustum.intersectsBox(s.box)){
     if(begin<0)begin=s.begin
    }else if(begin>=0){
     const run=m.runs[used++]
     if(run.geometry.index!==index)run.geometry.setIndex(index)
     run.geometry.setDrawRange(begin,slices[i-1].end-begin)
     run.visible=true;begin=-1
    }
   }
   for(let i=used;i<m.runs.length;i++)m.runs[i].visible=false
  }
 }
}
