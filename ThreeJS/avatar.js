import * as T from 'three'
export function avatar(){
 const group=new T.Group,body=new T.Group
 group.add(body)
 const mats={}
 function mat(hex,r=.78){
  return mats[hex]??=(new T.MeshStandardMaterial({color:hex,roughness:r}))
 }
 function make(parent,geo,m,x=0,y=0,z=0){
  const o=new T.Mesh(geo,mat(m));o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o
 }
 function pivot(parent,x,y,z){
  const a=new T.Group();a.position.set(x,y,z);parent.add(a);return a
 }
 function ball(p,col,x,y,z,w,h,d){
  let a=make(p,new T.SphereGeometry(1,16,12),col,x,y,z);a.scale.set(w,h,d);return a
 }
 function loft(p,m,profile,x=0,y=0,z=0){
  const pts=[],faces=[],N=20
  for(let j=0;j<profile.length;j++){
   let [h,w,d,dz=0]=profile[j]
   for(let k=0;k<N;k++){const a=2*k*Math.PI/N;pts.push(Math.sin(a)*w,h,Math.cos(a)*d+dz)
    if(j){let i=(j-1)*N+k,l=(j-1)*N+(k+1)%N;faces.push(i,l,i+N,i+N,l,l+N)}
   }
  }
  const geo=new T.BufferGeometry;geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setIndex(faces);geo.computeVertexNormals()
  return make(p,geo,m,x,y,z)
 }
 const shirt=0xe5d3af,skin=0xc28560,pants=0x284154,hair=0x261f19,denim=0x213644,pack=0x1e483f
 const root=pivot(body,0,.884,0),chest=pivot(root,0,.115,0)
 ball(root,pants,0,.044,0,.176,.119,.126)
 loft(chest,shirt,[[-.045,.006,.019],[-.044,.178,.129],[-.026,.19,.127],[.036,.176,.112],[.093,.185,.116],[.132,.176,.109],[.29,.211,.129],[.36,.221,.123],[.408,.195,.107],[.45,.086,.073],[.455,.006,.015]])
 loft(chest,skin,[[.385,.071,.068],[.482,.07,.064],[.539,.086,.08]])
 loft(chest,0xb39770,[[.418,.115,.102],[.45,.095,.081],[.47,.091,.078],[.476,.072,.071]])
 const head=pivot(chest,0,.54,-.017)
 loft(head,skin,[[-.061,.016,.034,-.056],[-.039,.072,.082,-.034],[.001,.087,.097,-.017],[.083,.101,.11],[.157,.098,.102],[.196,.068,.083],[.21,.008,.01]])
 ball(head,hair,0,.103,.035,.106,.115,.096)
 ball(head,0x224a3e,0,.154,.003,.119,.098,.135)
 ball(head,0x19392f,0,.142,-.111,.123,.014,.107)
 ball(head,0x142f2b,0,.128,.126,.065,.017,.008)
 ball(head,0x335447,0,.251,.002,.017,.008,.017)
 ball(head,skin,0,.041,-.115,.018,.027,.023)
 for(const q of [-1,1]){
  ball(head,skin,q*.099,.054,0,.018,.036,.022)
  ball(head,hair,q*.039,.068,-.11,.008,.005,.004)
  ball(head,hair,q*.041,.081,-.108,.023,.003,.003)
  ball(chest,pack,.132*q,.268,.013,.032,.166,.126).rotation.z=-q*.059
 }
 ball(chest,0x944831,0,.245,.137,.145,.187,.088)
 loft(chest,pack,[[.026,.033,.042],[.039,.125,.057],[.072,.154,.086],[.333,.154,.09],[.37,.14,.082],[.401,.103,.056],[.406,.012,.01]],0,0,.172)
 loft(chest,0x336151,[[.056,.012,.006],[.067,.121,.026],[.095,.134,.039],[.179,.129,.04],[.196,.106,.032],[.202,.007,.007]],0,0,.245)
 make(chest,new T.BoxGeometry(.073,.039,.008),0xb47c43,0,.298,.264)
 make(chest,new T.BoxGeometry(.181,.007,.009),0x152f2b,0,.177,.279)
 const arms=[],legs=[]
 for(let side of [-1,1]){
  let arm=pivot(chest,side*.216,.349,0);arm.rotation.z=side*.124
  loft(arm,shirt,[[-.189,.079,.077],[-.181,.084,.082],[-.012,.086,.092],[.039,.072,.075],[.061,.043,.049],[.067,.012,.009]])
  loft(arm,skin,[[-.321,.043,.046],[-.262,.052,.055],[-.109,.061,.063]])
  const elbow=pivot(arm,0,-.293,0)
  ball(elbow,skin,0,0,0,.046,.045,.048)
  loft(elbow,skin,[[-.242,.029,.032],[-.17,.037,.043],[-.061,.048,.054],[.001,.044,.044]])
  if(side===-1)make(elbow,new T.CylinderGeometry(.043,.039,.034,16),0x232629,0,-.199,0)
  ball(elbow,skin,0,-.276,0,.034,.071,.046)
  ball(elbow,skin,-side*.02,-.264,-.039,.019,.038,.018)
  const hip=pivot(root,.094*side,0,0)
  loft(hip,pants,[[-.423,.073,.074],[-.374,.082,.087],[-.32,.074,.091],[-.14,.099,.11],[.032,.093,.115],[.085,.054,.065]])
  const knee=pivot(hip,0,-.398,0)
  ball(knee,pants,0,0,0,.076,.075,.074)
  loft(knee,denim,[[-.402,.054,.066],[-.369,.067,.072],[-.336,.062,.069],[-.141,.072,.089,.012],[-.017,.076,.078],[.011,.072,.074]])
  const ankle=pivot(knee,0,-.398,0)
  loft(ankle,0x44372a,[[-.061,.077,.139,-.048],[-.017,.074,.141,-.05],[.019,.069,.095,-.021],[.064,.059,.057,.001]])
  loft(ankle,0xe8ddc1,[[-.084,.001,.003],[-.083,.077,.14,-.048],[-.052,.079,.144,-.049],[-.048,.073,.139,-.05]])
  arms.push({arm,elbow,side});legs.push({hip,knee,ankle,side})
 }
 // Backpack piping, shoulder webbing, zip pulls, cap seams and cuff stitching.
 function seam(p,color,points,r){
  const curve=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)))
  return make(p,new T.TubeGeometry(curve,Math.max(8,points.length*3),r,5,false),color)
 }
 for(let sign of [-1,1]){
  seam(chest,0x122f2b,[[.116*sign,.05,.206],[.146*sign,.16,.209],[.146*sign,.297,.211],[.101*sign,.379,.22],[0,.394,.225]],.005)
  seam(chest,0x436654,[[.12*sign,.069,.179],[.151*sign,.158,.161],[.154*sign,.305,.134],[.134*sign,.415,.052],[.119*sign,.388,-.059],[.116*sign,.287,-.118]],.017)
  make(chest,new T.BoxGeometry(.036,.044,.024),0x19241f,sign*.137,.117,.149)
  seam(chest,0x172e2a,[[.12*sign,.091,.262],[.108*sign,.168,.27],[.056*sign,.189,.277],[0,.191,.278]],.0031)
  seam(head,0x355d4e,[[0,.25,.012],[.058*sign,.231,.039],[.083*sign,.194,.079],[.081*sign,.154,.1]],.0017)
 }
 seam(chest,0x182e29,[[-.051,.399,.164],[-.031,.449,.172],[.034,.449,.172],[.051,.399,.164]],.008)
 make(chest,new T.BoxGeometry(.018,.032,.008),0xc7aa83,.079,.163,.286).rotation.z=.207
 make(chest,new T.BoxGeometry(.071,.022,.007),0xb58b56,0,.298,.27)
 for(const {ankle,side} of legs){
  seam(ankle,0xafa993,[[.064*side,-.034,.024],[.076*side,-.038,-.037],[.071*side,-.039,-.104]],.003)
  for(let i=0;i<3;i++)seam(ankle,0xe4d6b6,[[-.036,.027-i*.009,-.064-i*.018],[0,.034-i*.009,-.069-i*.018],[.036,.027-i*.009,-.064-i*.018]],.0028)
 }
 for(const {arm} of arms)make(arm,new T.CylinderGeometry(.085,.084,.013,22,1,true),0xbaa578,0,-.176,0)
 for(const id of [pack,pants,denim,shirt,0x336151]){
  const m=mat(id);m.roughness=.91
  m.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 clothP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nclothP=position;')
   s.fragmentShader='varying vec3 clothP;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    float lengthwise=clothP.y*121.+sin(clothP.x*51.+clothP.z*42.)*2.57+sin(98.*clothP.x)*.31;
    float rib=sin(lengthwise)*.049+.055*cos(lengthwise*.596);
    float stitch=sin(596.*clothP.y+sin(376.*clothP.x))*.063;
    diffuseColor.rgb*=.94+rib+stitch;`)
  }
 }
 group.traverse(o=>{o.castShadow=false})
 // A dynamic projected shadow follows the actual joint positions. It does not invalidate all cached tree shadows.
 const paper=document.createElement('canvas');paper.width=paper.height=160
 const pen=paper.getContext('2d'),tex=new T.CanvasTexture(paper);tex.generateMipmaps=false;tex.minFilter=T.LinearFilter
 const cast=new T.Mesh(new T.PlaneGeometry(2.67,2.67),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,color:0x181c26,opacity:.49,polygonOffset:true,polygonOffsetFactor:-1}))
 cast.rotation.x=-Math.PI/2
 let was=-1,lastAngle=999,wasMoving=true
 const P=new T.Vector3()
 function project(floor,indoors,speed,time){
  cast.visible=group.visible&&!indoors&&floor<.09
  if(!cast.visible)return
  cast.position.set(group.position.x,Math.max(.06,floor+.018),group.position.z)
  if(speed<.02&&!wasMoving&&Math.abs(lastAngle-group.rotation.y)<.01)return
  if(time-was<.028)return
  wasMoving=speed>=.02;was=time;lastAngle=group.rotation.y
  group.updateMatrixWorld(true)
  function shadowPoint(o,u=0,v=0,w=0){
   P.set(u,v,w).applyMatrix4(o.matrixWorld).sub(group.position)
   return [80+60*(P.x-P.y*24/44),80+60*(P.z-P.y*19/44)]
  }
  function line(a,b,w){
   pen.beginPath();pen.lineWidth=60*w;pen.moveTo(...a);pen.lineTo(...b);pen.stroke()
  }
  pen.clearRect(0,0,160,160);pen.lineCap='round';pen.strokeStyle='#fff'
  const torso=shadowPoint(chest,0,.332)
  line(shadowPoint(root),torso,.36)
  line(torso,shadowPoint(head,0,.111),.173)
  line(shadowPoint(head),shadowPoint(head,0,.151),.225)
  for(let {hip,knee,ankle} of legs){
   line(shadowPoint(hip),shadowPoint(knee),.154);line(shadowPoint(knee),shadowPoint(ankle),.129)
   line(shadowPoint(ankle),shadowPoint(ankle,0,-.05,-.164),.13)
  }
  for(let {arm,elbow} of arms){
   line(shadowPoint(arm),shadowPoint(elbow),.105);line(shadowPoint(elbow),shadowPoint(elbow,0,-.318),.081)
  }
  tex.needsUpdate=true
 }
 let phase=0,w=0
 function animate(dt,speed,time){
  w=T.MathUtils.damp(w,Math.min(1,speed/2.12),14,dt)
  phase+=dt*(speed>3.2?12.33:8.87)*w
  const run=Math.min(1,Math.max(0,speed-2.9)/2.48)
  chest.rotation.x=-.049-run*.141*w;chest.rotation.y=.125*Math.cos(phase)*w
  root.rotation.y=-.075*Math.cos(phase)*w
  head.rotation.y=-chest.rotation.y*.74+.056*Math.sin(time*.937)*(1-w)
  root.position.y=.882+Math.sin(time*2.417)*.006-w*(.029+.021*Math.cos(phase*2))
  for(let {hip,knee,ankle,side} of legs){
   const p=phase+(side>0?Math.PI:0),a=Math.sin(p)
   hip.rotation.x=w*(a*(.406+.297*run)+.131+.147*run)
   knee.rotation.x=-w*(.162+Math.max(0,Math.cos(p))*(.606+run*.654))
   ankle.rotation.x=-hip.rotation.x-knee.rotation.x*.562
  }
  for(let {arm,elbow,side} of arms){
   arm.rotation.x=-Math.sin(phase)*side*(.424+.328*run)*w-.095
   elbow.rotation.x=.221+w*(.117+.746*run)
  }
 }
 return {group,animate,cast,project}
}
