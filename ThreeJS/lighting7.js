import * as T from 'three'
import {coverage29,limits29,mistFragment29} from './mist29.js'

// Screen-space ambient occlusion from the primary depth attachment. No second
// geometry pass is necessary for intersections of stones, leaves and buildings.
export function contactPass(renderer,scene,camera,rooms){
 const supported=renderer.capabilities.isWebGL2&&renderer.extensions.has('EXT_color_buffer_float')
 const size=new T.Vector2()
 const target=new T.WebGLRenderTarget(1,1,{
  type:supported?T.HalfFloatType:T.UnsignedByteType,format:T.RGBAFormat,depthBuffer:true,stencilBuffer:false,
  minFilter:T.LinearFilter,magFilter:T.LinearFilter,generateMipmaps:false,
  depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)
 })
 const passScene=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,2)
 const drafts=rooms.filter(r=>!r[11]).map(([,,x,z,w,d])=>[x,z,(48+Math.hypot(w,d)/2)**2])
 const uniforms={
  frame:{value:target.texture},zbuffer:{value:target.depthTexture},stepPx:{value:new T.Vector2()},
  coverage:{value:coverage29(rooms)},mistDetail:{value:1},nearbyDraft:{value:0},
  cameraToWorld:{value:camera.matrixWorld},showMist:{value:0},useAO:{value:1},
  invProj:{value:new T.Matrix4()},pixelFocal:{value:1},strength:{value:1}
 }
 const shader=new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,
  vertexShader:`varying vec2 tc;
   void main(){tc=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`
   varying vec2 tc;
   uniform sampler2D frame,zbuffer;
   uniform vec2 stepPx;
   uniform mat4 invProj;
   uniform float pixelFocal,strength;
   vec3 viewAt(vec2 st){
    vec4 q=invProj*vec4(st*2.-1.,texture2D(zbuffer,st).r*2.-1.,1.);
    return q.xyz/q.w;
   }
   uniform float useAO;
   uniform mat4 cameraToWorld;
   uniform float showMist;
   // Protect the local filter from invalid HDR samples on thin distant
   // edges. A single such sample otherwise propagates into seven fog taps.
   vec3 sampleFrame31(vec2 st){
    vec3 c=texture2D(frame,st).rgb;
    if(any(isnan(c))||any(isinf(c)))return vec3(.15,.18,.16);
    return clamp(c,vec3(0.),vec3(64.));
   }
   ${mistFragment29}
   vec3 tangentAt(vec3 p,vec2 offset){
    vec3 a=viewAt(tc+offset)-p,b=p-viewAt(tc-offset);
    return abs(a.z)<abs(b.z)?a:b;
   }
   float ao7(vec3 p){
    vec3 dx=tangentAt(p,vec2(stepPx.x,0.)),dy=tangentAt(p,vec2(0.,stepPx.y));
    vec3 area=cross(dx,dy);
    vec3 n=area*inversesqrt(max(1.e-18,dot(area,area)));
    float r=clamp(-p.z*.028,.096,.52);
    float radius=clamp(r*pixelFocal/max(.17,-p.z),3.,41.);
    float spin=6.283185*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    vec2 v=vec2(cos(spin),sin(spin));
    float deficit=0.;
    for(int i=0;i<14;i++){
     float t=(float(i)+.5)/14.;
     vec2 sampleUv=tc+stepPx*v*(1.55+radius*t*t);
     vec3 delta=viewAt(sampleUv)-p;
     float d2=dot(delta,delta);
     float cosA=(dot(n,delta)-.0018)*inversesqrt(.000003+d2);
     deficit+=max(0.,cosA-.075)*(1.-smoothstep(.013,1.,d2/(r*r)));
     v=mat2(-.737369,.67549,-.67549,-.737369)*v;
    }
    return min(.54,deficit*.17)*(1.-smoothstep(24.,49.,-p.z));
   }
   void main(){
    vec3 c=sampleFrame31(tc);
    float d=texture2D(zbuffer,tc).x;
    if(d>=.9999999){
     // The sky shader already outputs the display-space gradient.
     gl_FragColor=vec4(nearbyDraft>.5?veil(c,viewAt(tc),true):c,1.);return;
    }
    vec3 p=viewAt(tc);
    if(useAO>.5&&p.z> -49.){
     float ao=ao7(p)*strength;
     c*=vec3(1.)-ao*vec3(1.,.964,.893);
     vec3 blur=sampleFrame31(tc+stepPx*vec2(1.,0.))+
               sampleFrame31(tc-stepPx*vec2(1.,0.))+
               sampleFrame31(tc+stepPx*vec2(0.,1.))+
               sampleFrame31(tc-stepPx*vec2(0.,1.));
     vec3 localMean=blur*.25;
     float contrast=abs(dot(c-localMean,vec3(.271,.63,.099)));
     float ratio=contrast/(.109+dot(c,vec3(.263,.613,.124)));
     c=mix(c,localMean,.293*smoothstep(.118,.533,ratio));
     c+=.057*clamp(c-localMean,-c*.461,c*.462);
    }
    if(useAO>.5){
    c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,.947);
    float rad2=dot(tc-.5,tc-.5);
    c*=vec3(1.014,1.012,1.014)*(1.-.23*rad2);
    c+=vec3(.0028,.0035,.0046)*(1.-smoothstep(.06,.26,max(c.r,c.g)));
    }
    if(any(isnan(c))||any(isinf(c)))c=sampleFrame31(tc);
    c=veil(c,p,false);
    gl_FragColor=vec4(max(c,vec3(0.)),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`})
 const screen=new T.Mesh(new T.PlaneGeometry(2,2),shader)
 screen.frustumCulled=false;passScene.add(screen)
 // Queue the visible shader variants together. A detached group is used
 // solely for compileAsync; no reparenting or edits to the scene tree.
 const warm=new T.Group(),frustum=new T.Frustum(),matrix=new T.Matrix4()
 const lastEye=new T.Vector3(1e5,1e5,1e5),lastRotation=new T.Quaternion()
 let lastMode=-1,seen=new WeakSet()
 function prepare(offscreen,active){
  const mode=Number(offscreen)+2*Number(active)
  const travel=lastEye.distanceToSquared(camera.position)
  const heading=Math.abs(lastRotation.dot(camera.quaternion))
  if(mode===lastMode&&travel<1.44&&heading>.991)return
  const initial=lastMode===-1
  const cut=mode!==lastMode||travel>36||heading<.72
  if(mode!==lastMode){seen=new WeakSet();lastMode=mode}
  lastEye.copy(camera.position);lastRotation.copy(camera.quaternion)
  scene.updateMatrixWorld()
  frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  for(const plane of frustum.planes)plane.constant+=initial?.4:cut?7.5:5.5
  scene.traverseVisible(o=>{
   if(!o.isMesh||seen.has(o)||!o.layers.test(camera.layers))return
   if(o.frustumCulled&&!frustum.intersectsObject(o))return
   seen.add(o);warm.children.push(o)
  })
  if(!warm.children.length)return
  let task
  if(cut)task=renderer.compileAsync(warm,camera,scene)
  else renderer.compile(warm,camera,scene)
  warm.children.length=0
  return task
 }
 let disabled=false
 function render(active,enclosed=false){
  camera.updateMatrixWorld()
  const visible=!enclosed
  const ao=active&&supported
  if(disabled||(!ao&&!visible)){
   const task=prepare(false,active)
   if(task)return task.then(()=>renderer.render(scene,camera))
   renderer.render(scene,camera);return
  }
  const {x,z}=camera.position
  uniforms.nearbyDraft.value=visible&&drafts.some(([a,b,r])=>(x-a)**2+(z-b)**2<r)?1:0
  uniforms.showMist.value=visible?1:0
  uniforms.mistDetail.value=ao?1:0
  uniforms.useAO.value=ao?1:0
  renderer.getDrawingBufferSize(size)
  if(target.width!==size.x||target.height!==size.y){
   target.setSize(size.x,size.y)
   uniforms.stepPx.value.set(1/size.x,1/size.y)
  }
  uniforms.invProj.value.copy(camera.projectionMatrixInverse)
  uniforms.pixelFocal.value=.5*size.y*camera.projectionMatrix.elements[5]
  uniforms.strength.value=camera.position.y>12?.55:.935
  renderer.setRenderTarget(target)
  const gl=renderer.getContext()
  if(!target.texture.userData.ok8&&gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){
   renderer.setRenderTarget(null);disabled=true;target.dispose();renderer.render(scene,camera);return
  }
  target.texture.userData.ok8=true
  const task=prepare(true,active)
  if(task){
   renderer.setRenderTarget(null)
   return task.then(()=>{renderer.setRenderTarget(target);composite()})
  }
  composite()
 }
 function composite(){
  renderer.render(scene,camera)
  renderer.setRenderTarget(null)
  renderer.render(passScene,ortho)
 }
 return {render,supported,limits:limits29(uniforms.coverage.value)}
}

// Dedicated layer excludes water itself, submerged geometry and distant scenery.
// The reflected perspective preserves the original off-axis lens shift.
export function reflectionPass(renderer,scene,camera,sky,sun,hemi,mirror){
 const eye=new T.PerspectiveCamera()
 const target=new T.WebGLRenderTarget(1,1,{depthBuffer:true,stencilBuffer:false})
 const old=new T.Matrix4(),oldP=new T.Matrix4()
 const fr=new T.Frustum(),m=new T.Matrix4()
 const region=new T.Box3(new T.Vector3(-44.3,.245,-91.7),new T.Vector3(-16.7,.28,-66.5))
 const waterY=.253,saved=new T.Vector3()
 let valid=false,lastQuality=-1
 for(let o of [sun,hemi])o.layers.enable(6)
 return quality=>{
  mirror.active.value=0
  if(!quality||camera.position.y<=waterY+.01||camera.position.y>12||
    Math.hypot(camera.position.x+30.4775,camera.position.z+80.1175)>26)return
  camera.updateMatrixWorld()
  fr.setFromProjectionMatrix(m.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  if(!fr.intersectsBox(region))return
  if(!valid||lastQuality!==quality||!old.equals(camera.matrixWorld)||!oldP.equals(camera.projectionMatrix)){
   old.copy(camera.matrixWorld);oldP.copy(camera.projectionMatrix);lastQuality=quality
   eye.copy(camera,false);eye.layers.set(6)
   eye.position.y=waterY*2-camera.position.y
   eye.rotation.set(-camera.rotation.x,camera.rotation.y,-camera.rotation.z,'YXZ')
   eye.updateMatrixWorld()
   const w=quality===2?672:416
   target.setSize(w,Math.min(896,Math.round(w/camera.aspect)))
   mirror.matrix.value.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse)
   const before=renderer.shadowMap.needsUpdate
   renderer.shadowMap.needsUpdate=false
   saved.copy(sky.position)
   try{
    renderer.setRenderTarget(target)
    renderer.render(scene,eye)
   }finally{
    renderer.setRenderTarget(null)
    renderer.shadowMap.needsUpdate=before
    sky.position.copy(saved)
   }
   valid=true
  }
  mirror.map.value=target.texture;mirror.active.value=1
 }
}
