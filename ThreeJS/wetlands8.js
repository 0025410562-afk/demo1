import * as T from 'three'

// Survey points in Blender XY arrive as quantised signed pairs at 1/256 m.
export function wetlands8(world,pts,models,make){
 let seed=31789
 const rand=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296)
 const sky=new T.Color(),v=new T.Vector3(),rot=new T.Euler(0,0,0,'ZYX')
 const cells=new Map(),sets=[],def=new Map
 function batch(name,limit,nearLimit,cutoff){
  const [hi,lo]=models[name]
  const pair=[make(hi,nearLimit),make(lo,limit)]
  for(const m of pair){
   m.layers.set(0);m.layers.enable(7);m.name='Hồ sen · '+name;m.instanceMatrix.setUsage(T.DynamicDrawUsage)
  }
  def.set(name,[pair,cutoff]);sets.push(...pair)
 }
 for(const i of [0,2,4,5,7])batch('pad'+i,4200,280,4.8)
 for(const i of [0,1,2,3])batch('bloom'+i,214,76,8.3)
 batch('stalk',4900,512,2.9)
 function at(name,x,y,z,a,b,c,w,d,h,color,f){
  const t=new T.Matrix4().makeRotationFromEuler(rot.set(c,b,a,'ZYX'))
  t.scale(v.set(w,d,h));t.setPosition(x,y,z)
  const ix=Math.floor(x/4),iy=Math.floor(y/4),n=ix*1000+iy
  if(!cells.has(n))cells.set(n,[(ix+.5)*4,(iy+.5)*4,[]])
  cells.get(n)[2].push([def.get(name),t,sky.setHex(color).clone().multiplyScalar(f),name==='stalk'])
 }
 const colors=[0x53775a,0x4b855f,0x4c7c60,0x427754,0x608456,0x558263,0x567648,0x466840,0x64825c,0x669361,0x83834d]
 for(let j=0;j<pts.length;j+=2){
  const x=pts[j]/256,y=pts[j+1]/256
  // Footprint of the teal arched bridge from the surveyed deck, with
  // clearance for a full-sized pad, its tilt and the stem at each abutment.
  if(x>-20.24&&x< -17.735&&y>9.22&&y<20.72)continue
  const a=rand()*6.283,b=rand(),bed=.5+.26*Math.cos(x*1.97+y*.592)+.24*Math.sin(y*2.77)
  const flat=b<.258+.15*bed
  const z=.037+(flat?.008*rand():.11+.355*rand()+.184*bed)
  const r=flat?.092+rand()*.144:.132+.161*rand()
  const tilt=flat?0:(rand()-.5)*1.14
  const i=flat?7:[0,2,4,5][(rand()*4)|0]
  at('pad'+i,x,y,z,a,tilt,flat?0:.43*(rand()-.5),r,r*(.81+rand()*.37),flat?r*.19:r,colors[(rand()*colors.length)|0],(.622+.438*rand())*(flat?.681:1))
  if(!flat)at('stalk',x,y,.016,a,0,0,.005,.005,z-.012,0x526331,.814)
  if(j%158===0){
   const tip=.52+rand()*.327,amt=.698+.358*rand()
   const kind=rand()<.45?0:rand()<.6?1:rand()<.63?2:3
   at('bloom'+kind,x,y,tip,a,tilt*.28,.14*rand(),amt,amt,amt,0xffeded,1)
   at('stalk',x,y,.012,a,0,0,.006,.006,tip-.01,0x505f31,.973)
  }
 }
 const forward=new T.Vector3()
 return (camera,q)=>{
  const X=camera.position.x,Y=-camera.position.z
  const range=[13,23,34][q],r2=range*range
  camera.getWorldDirection(forward)
  const cone=Math.tan(camera.fov*Math.PI/360)*camera.aspect+Math.abs(forward.y)
  for(const m of sets)m.count=0
  if(X<22&&X>-125&&Y<64&&Y>-80){
   for(const [x,y,list] of cells.values()){
    const dx=x-X,dy=y-Y,proj=dx*forward.x-dy*forward.z
    if(proj< -4.8||Math.abs(dx*forward.z+dy*forward.x)>(proj+4.1)*cone+4.2||dx*dx+dy*dy>(range+3)**2)continue
    for(let [[pair,reach],t,color,stem] of list){
     const d=(X-t.elements[12])**2+(Y-t.elements[13])**2
     if(d>r2||(stem&&d>Math.min(348,r2)))continue
     let m=pair[d<(reach*[.55,1,1.51][q])**2?0:1]
     if(m.count>=m.instanceMatrix.count)m=pair[1]
     if(m.count>=m.instanceMatrix.count)continue
     m.setMatrixAt(m.count,t);m.setColorAt(m.count++,color)
    }
   }
  }
  for(const m of sets){
   m.visible=!!m.count
   if(m.count){
    m.instanceMatrix.clearUpdateRanges();m.instanceMatrix.addUpdateRange(0,m.count*16)
    m.instanceColor.clearUpdateRanges();m.instanceColor.addUpdateRange(0,m.count*3)
    m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true
   }
  }
 }
}
export function waterways8(renderer,scene,camera,sky,sun,hemi,shade,normals){
 const view=new T.PerspectiveCamera(),vis=new T.Frustum(),matrix=new T.Matrix4()
 const bounds=new T.Box3(new T.Vector3(-83.7,0,-19.8),new T.Vector3(-18.48,.18,36.71))
 // Restrict the second reflection zone to the actual narrow bends, in Three world axes.
 const turns=[[13.61,27.69],[14.45,37.1],[17.09,44.65],[17.89,51.36],[17.88,58.82],[15.19,65.56],[9.63,72.05],[5.59,76.63],[2.81,79.59],[.56,83.9],[-1.29,89.84],[-2.73,97.3],[-3.84,106.7],[-6.3,114.2],[-11.8,123.33]]
 const channel=turns.slice(1).map(([x,y],i)=>{
  const [u,w]=turns[i]
  return new T.Box3(new T.Vector3(Math.min(x,u)-3.45,-.025,-Math.max(y,w)-3.45),new T.Vector3(Math.max(x,u)+3.45,.12,-Math.min(y,w)+3.45))
 })
 channel.push(new T.Box3(new T.Vector3(17,0,-68.13),new T.Vector3(37,.08,-62.38)),new T.Box3(new T.Vector3(37,0,-70.38),new T.Vector3(55,.08,-64.2)))
 const target=new T.WebGLRenderTarget(2,2,{depthBuffer:true})
 const last=new T.Matrix4(),lens=new T.Matrix4()
 sun.layers.enable(7);hemi.layers.enable(7)
 const s={ref8:{value:target.texture},reflect8:{value:new T.Matrix4()},real8:{value:0},garden8:{value:0},t8:{value:0},waves8:{value:normals},occ8:{value:shade}}
 const water=new T.ShaderMaterial({
  uniforms:T.UniformsUtils.merge([T.UniformsLib.fog]),side:T.DoubleSide,fog:true,
  vertexShader:`varying vec3 w8;
    #include <fog_pars_vertex>
    void main(){w8=(modelMatrix*vec4(position,1.)).xyz;
     vec4 mvPosition=viewMatrix*vec4(w8,1.);
     gl_Position=projectionMatrix*mvPosition;
     #include <fog_vertex>
    }`,
  fragmentShader:`varying vec3 w8;uniform float real8,t8,garden8;
   uniform sampler2D ref8,waves8,occ8;uniform mat4 reflect8;
   #include <fog_pars_fragment>
   void main(){
    vec2 p=w8.xz;
    vec2 waves=(texture2D(waves8,p*vec2(.162,.39)+vec2(t8*.03,.0)).rg-.5)*.553;
    waves+=.35*(texture2D(waves8,p.yx*vec2(.073,.236)+vec2(t8*-.015,t8*.024)).rg-.5);
    float creek=smoothstep(19.,26.,-p.y)*(1.-smoothstep(124.,131.,-p.y))*smoothstep(-18.,-14.,p.x)*(1.-smoothstep(53.,56.,p.x));
    waves*=1.-.57*creek;
    vec2 flow27=vec2(dot(p,vec2(.72,.694)),dot(p,vec2(-.694,.72)));
    float r27=sin(14.7*flow27.y+1.2*t8+.63*sin(flow27.x*2.1-t8*.73))*.009
              +sin(9.8*flow27.x-.83*t8+sin(flow27.y*3.59))*.006;
    waves+=creek*vec2(.73*r27,r27);
    vec3 n=normalize(vec3(waves.x,.94,waves.y));
    vec3 eye=normalize(cameraPosition-w8),r=reflect(-eye,n);
    float fres=pow(1.-clamp(dot(n,eye),0.,1.),3.);
    vec3 c=mix(vec3(.029,.074,.047),vec3(.135,.177,.166),smoothstep(.05,.6,r.y));
    if(real8>.5){
     vec4 clip=reflect8*vec4(w8,1.);
     vec2 uv=clip.xy*.5/clip.w+.5+waves*mix(.13,.084,creek);
     float edge=1.-smoothstep(.407,.499,max(abs(uv.x-.5),abs(uv.y-.5)));
     c=mix(c,min(texture2D(ref8,uv).rgb,vec3(.55)),edge*(.816+.159*creek)*step(.001,clip.w));
    }
    float sh=texture2D(occ8,(p+184.)*vec2(.0025,.003125)).r;
    float spec=pow(max(0.,dot(r,normalize(vec3(24,44,19)))),287.);
    c=vec3(.017,.037,.024)*(.95-.57*fres)+(.162+.628*fres)*c;
    // Calm, dark bed beneath the arch. The upper water layer still reflects the rails.
    vec2 span=p-vec2(10.74,-69.52);
    float cover=abs(dot(span,vec2(.623,.782)));
    float shadeDeck=(1.-smoothstep(.69,1.65,cover))*(1.-smoothstep(3.1,4.2,length(span)));
    vec2 far27=p-vec2(46.07,-68.115);
    float pier27=abs(dot(far27,vec2(.973,.23)));
    float roof27=(1.-smoothstep(.72,1.66,pier27))*(1.-smoothstep(5.71,7.41,length(far27)));
    float silt27=.5+.28*sin(.93*p.x+.83*p.y)+.22*sin(p.x*1.72-p.y*.38+waves.y*18.);
    vec3 bed27=mix(vec3(.022,.013,.005),vec3(.075,.046,.014),silt27);
    // Keep the creek lit consistently in aerial inspection and on low settings.
    // The dark bed remains visible if the planar reflection is unavailable.
    float calmed28=clamp(.57+.28*r.y+.12*sin(dot(p,vec2(.86,.48))+r27*5.),0.,1.);
    c=mix(c,mix(vec3(.013,.024,.008),vec3(.11,.118,.081),calmed28),creek*(1.-real8)*.32);
    c=mix(c,bed27*(1.-.83*fres)+c*(.45+.63*fres),creek);
    // Olive-brown channel visible beside the red bridge in aerial view 05.
    float bend=smoothstep(19.,25.,-p.y)*(1.-smoothstep(49.,59.,-p.y))*smoothstep(3.,8.,p.x);
    float bridgeShadow=(1.-smoothstep(1.4,2.4,abs(p.y+27.01)))*bend;
    float glint=.5+.5*sin(dot(p,vec2(.83,1.19))+r27*26.+waves.y*11.);
    vec3 sediment=mix(vec3(.058,.035,.014),vec3(.124,.092,.047),.22+.54*silt27+.17*glint);
    c=mix(c,sediment,bend*(.34+.18*r.y)*(1.-.67*fres));
    c*=1.-.48*max(max(shadeDeck,roof27),bridgeShadow);
    gl_FragColor=vec4((c+vec3(.701,.619,.418)*spec)*(.37+.63*sh),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
   }`})
 Object.assign(water.uniforms,s)
 let was=0,lastRefresh=0
 function update(q){
  s.t8.value=camera.userData.gardenTime??performance.now()*.001;s.real8.value=0
  s.garden8.value=0
  if(q<1||camera.position.y>9)return
  const local=channel.some(b=>b.distanceToPoint(camera.position)<15)
  if(!local&&bounds.distanceToPoint(camera.position)>19)return
  if(local)s.garden8.value=1
  camera.updateMatrixWorld();vis.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  if(local?!channel.some(b=>vis.intersectsBox(b)):!vis.intersectsBox(bounds))return
  // Reproject the most recent reflection during short steps. Refresh immediately after
  // a camera jump, zoom, or turn. No additional pass while standing still.
  const stamp=performance.now(),mode=local?q+2:q
  const a=last.elements,b=camera.matrixWorld.elements
  const jump=(b[12]-a[12])**2+(b[13]-a[13])**2+(b[14]-a[14])**2>.5
  const turn=a[8]*b[8]+a[9]*b[9]+a[10]*b[10]<.994
  if(was!==mode||!lens.equals(camera.projectionMatrix)||(!last.equals(camera.matrixWorld)&&(!local||jump||turn||stamp-lastRefresh>(q===2?66:132)))){
   last.copy(camera.matrixWorld);lens.copy(camera.projectionMatrix);was=mode;lastRefresh=stamp
   view.copy(camera,false);view.layers.set(7);view.position.y=(local?.032:.048)-camera.position.y
   view.rotation.set(-camera.rotation.x,camera.rotation.y,-camera.rotation.z,'YXZ')
   view.updateMatrixWorld();s.reflect8.value.multiplyMatrices(view.projectionMatrix,view.matrixWorldInverse)
   let width=local?(q===2?536:276):q===2?704:364
   target.setSize(width,Math.min(831,Math.round(width/camera.aspect)))
   const needs=renderer.shadowMap.needsUpdate,previous=renderer.getRenderTarget()
   renderer.shadowMap.needsUpdate=false
   try{
    renderer.setRenderTarget(target);renderer.render(scene,view)
   }finally{
    renderer.setRenderTarget(previous);renderer.shadowMap.needsUpdate=needs
   }
  }
  s.real8.value=1
 }
 return {water,update}
}
