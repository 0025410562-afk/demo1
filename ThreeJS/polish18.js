import * as T from 'three'

// A small planar pass limited to the offering table behind the headstone.
// The grave is 1.59641 m above the site datum. Geometry in layer 10 never
// samples this render target. The main stone material stays out of layer 10.
export function graveStone18(renderer,scene,camera,sun,hemi){
 const top=1.59641,eye=new T.PerspectiveCamera(),vp=new T.Matrix4()
 const last=new T.Matrix4(),lens=new T.Matrix4(),frustum=new T.Frustum()
 const bounds=new T.Box3(new T.Vector3(-30.943,top-.01,-119.34),new T.Vector3(-30.012,top+.01,-116.77))
 const rt=new T.WebGLRenderTarget(1,1,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
 const proj={value:new T.Matrix4()},active={value:0}
 sun.layers.enable(10);hemi.layers.enable(10)
 let stamp=-1
 const cache=new Map()
 function material(m){
  if(cache.has(m))return cache.get(m)
  const o=m.clone()
  o.customProgramCacheKey=()=>m.customProgramCacheKey()+'-grave18'
  o.onBeforeCompile=(s,ren)=>{
   m.onBeforeCompile.call(o,s,ren)
   Object.assign(s.uniforms,{reflection18:{value:rt.texture},plane18:proj,on18:active})
   s.fragmentShader='uniform sampler2D reflection18; uniform mat4 plane18; uniform float on18;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 spot18=vec3(place8.x+30.4775,-place8.z-115.077,place8.y);
    vec2 st18=vec2(abs(spot18.x),spot18.y);
    float footprint18=max(length(dFdx(face8)),length(dFdy(face8)));
    float grit18=(siteNoise(face8*371.)-.5)*(1.-smoothstep(.002,.008,footprint18));
    float mineral18=siteNoise(face8*124.)-.5;
    float chip18=siteNoise(face8*49.)-.5;
    float noise18=grit18*.64+mineral18*.255+chip18*.142;
    if(st18.x<.59 && st18.y>.78 && st18.y<4.27 && spot18.z>.95 && spot18.z<1.641){
     vec3 stone18=outgoingLight*vec3(.86,.898,.895);
     float AO18=.67+.33*smoothstep(.946,1.046,spot18.z);
     if(st18.x<.465 && st18.y>1.695)AO18*=.68+.32*smoothstep(1.185,1.29,spot18.z);
     outgoingLight=stone18*AO18*(1.+noise18*1.72);
     if(abs(spot18.z-1.59641)<.001&&st18.y>1.685&&st18.x<.468){
      float fres18=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.);
      outgoingLight=outgoingLight*.87+vec3(.028,.029,.029)*fres18;
      if(on18>.5){
       vec4 h18=plane18*vec4(place8,1.);
       vec2 uv18=h18.xy/h18.w*.5+.5;
       if(h18.w>.001 && all(greaterThanEqual(uv18,vec2(.0))) && all(lessThanEqual(uv18,vec2(1.)))){
        vec4 ref18=textureLod(reflection18,uv18+micro8.xy*.00054,1.55);
        outgoingLight=outgoingLight*(1.-.31*ref18.a)+ref18.rgb*(.186+.38*fres18);
       }
      }
     }
    }else if(abs(spot18.z-.946)<.012&&st18.x<7.9){
     vec2 dv18=abs(spot18.xy-vec2(0.,2.486))-vec2(.584,1.7);
     float near18=length(max(dv18,vec2(0.)));
     float foot18=1.-smoothstep(.135,.298,length(spot18.xy));
     float vignette18=.76+.24*smoothstep(.05,3.8,st18.x);
     float occl18=(1.-.39*exp(-near18*16.)-.14*exp(-near18*3.))*(1.-.46*foot18);
     outgoingLight*=vec3(.942,.976,.976)*vignette18*occl18*(1.+noise18*.736);
    }
    #include <opaque_fragment>`)
  }
  cache.set(m,o);return o
 }
 const under=new T.Vector3(),cw=new T.Color()
 function update(q){
  active.value=0
  if(q!==2||camera.position.y<=top||Math.abs(camera.position.x+30.4775)>7.4||Math.abs(camera.position.z+116.21)>10.75)return
  camera.updateMatrixWorld()
  frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  if(!frustum.intersectsBox(bounds))return
  camera.getWorldDirection(under)
  if(under.z>.18)return
  active.value=1
  if(last.equals(camera.matrixWorld)&&lens.equals(camera.projectionMatrix))return
  const t=performance.now()
  if(t-stamp<42&&lens.equals(camera.projectionMatrix))return
  stamp=t;last.copy(camera.matrixWorld);lens.copy(camera.projectionMatrix)
  eye.copy(camera,false);eye.layers.set(10)
  eye.position.y=2*top-camera.position.y
  eye.rotation.set(-camera.rotation.x,camera.rotation.y,-camera.rotation.z,'YXZ')
  eye.updateMatrixWorld()
  proj.value.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse)
  rt.setSize(576,Math.min(840,Math.round(576/camera.aspect)))
  const bg=scene.background,prior=renderer.shadowMap.needsUpdate,alpha=renderer.getClearAlpha(),target=renderer.getRenderTarget()
  renderer.getClearColor(cw)
  try{
   renderer.shadowMap.needsUpdate=false
   scene.background=null
   renderer.setClearColor(0,0);renderer.setRenderTarget(rt);renderer.clear()
   renderer.render(scene,eye)
  }finally{
   renderer.setRenderTarget(target);renderer.setClearColor(cw,alpha)
   scene.background=bg;renderer.shadowMap.needsUpdate=prior
  }
 }
 function bind(o,tag,box){
  if(box.max.x< -36.1||box.min.x> -24.8||box.max.y<110.1||box.min.y>121)return
  if(tag==='granite8'){o.material=material(o.material);return}
  if(box.min.y>117&&box.max.y<120.23&&box.max.z>1.827&&box.max.z<3.21){
   o.layers.enable(10)
   // Old imported flower petals were included in a generic shiny alloy batch.
   if(tag==='alloy5'&&o.geometry.attributes.position.count>14000){
    o.material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true,roughness:.91,color:0xcac2b6})
   }
  }
 }
 return {update,bind}
}
