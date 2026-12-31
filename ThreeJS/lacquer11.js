import * as T from 'three'

// All lacquered slabs share one small mirror. Use the largest visible slab
// under the cursor, and keep the fitted wood grain when reflections are off.
export function lacquer11(renderer,scene,camera,sky,sun,hemi,tx){
 const target=new T.WebGLRenderTarget(1,1,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,stencilBuffer:false})
 const panels=[],project=new T.Matrix4(),eye=new T.PerspectiveCamera()
 const frustum=new T.Frustum(),vp=new T.Matrix4(),clip=new T.Plane(),corner=new T.Vector4(),plane=new T.Vector4()
 const last=new T.Matrix4(),oldSky=new T.Vector3(),pt=new T.Vector3(),proj=new T.Vector3()
 const inSlabSpace=new T.Matrix4(),lastFrame=new T.Matrix4()
 const reflectedFrom=new T.Vector3(),reflectedDir=new T.Quaternion()
 let previous=null,lastQ=-1,lastTime=0
 for(const obj of [sky,sun,hemi])obj.layers.enable(7)
 function slab(group,x,y,z,width,depth,tint,amount,polish=.33){
  const active={value:0},m=new T.MeshStandardMaterial({color:tint,roughness:polish})
  m.customProgramCacheKey=()=> 'lacquer11'
  m.onBeforeCompile=s=>{
   Object.assign(s.uniforms,{grain11:{value:tx.w},finish11:{value:tx.wP},project11:{value:project},glint11:active,
    slab11:{value:new T.Vector2(width,depth)},mirror11:{value:target.texture}})
   s.vertexShader='varying vec3 p11; varying vec2 wood11; uniform vec2 slab11;\n'+s.vertexShader.replace('#include <project_vertex>',`
    #include <project_vertex>
    p11=(modelMatrix*vec4(transformed,1.)).xyz;
    vec2 d=(uv-.5)*slab11;
    wood11=(slab11.x>slab11.y?d.yx:d.xy)*vec2(.94,.525)+.32;
   `)
   s.fragmentShader='varying vec3 p11; varying vec2 wood11; uniform mat4 project11; uniform sampler2D grain11,finish11,mirror11; uniform float glint11;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec3 coat=texture2D(finish11,wood11).rgb;
    vec3 veins=texture2D(grain11,wood11).rgb;
    float grain=clamp(dot(veins,vec3(5.4,7.,2.)),.39,1.84);
    diffuseColor.rgb*=mix(.94,grain,.79);
   `).replace('#include <roughnessmap_fragment>',`
    #include <roughnessmap_fragment>
    roughnessFactor=clamp(roughnessFactor*.61+coat.b*.35,.16,.49);
   `).replace('#include <opaque_fragment>',`
    if(glint11>0.){
     vec4 q=project11*vec4(p11,1.);
     vec2 uv11=q.xy/q.w*.5+.5;
     vec2 edge11=smoothstep(vec2(.0),vec2(.048),min(uv11,1.-uv11));
     vec2 ripple=(coat.rg-.5)*vec2(.008,.012);
     vec3 reflected=textureLod(mirror11,uv11+ripple,.63+roughnessFactor*3.).rgb;
     float fresnel=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
     float weight=glint11*edge11.x*edge11.y*(.79+.66*fresnel)*(.96-.34*coat.b);
     outgoingLight=outgoingLight*(1.-weight*.68)+reflected*weight*vec3(1.,.941,.859);
    }
    #include <opaque_fragment>
   `)
  }
  const surface=new T.Mesh(new T.PlaneGeometry(width,depth),m)
  surface.geometry.computeBoundingBox()
  surface.name='Phản chiếu trên mặt gỗ';surface.position.set(x,y,z);surface.receiveShadow=true
  group.add(surface)
  panels.push({surface,active,amount,area:width*depth})
 }
 function update(q){
  let chosen=null,best=0
  for(const p of panels)p.active.value=0
  if(!q){previous=null;return}
  camera.updateMatrixWorld()
  vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  const moving=!lastFrame.equals(vp),now=performance.now()
  lastFrame.copy(vp)
  for(const p of panels){
   if(!p.surface.parent.visible)continue
   pt.setFromMatrixPosition(p.surface.matrixWorld)
   const dist=camera.position.distanceTo(pt)
   if(camera.position.y<pt.y+.04||camera.position.y>pt.y+2.25||dist>6.8)continue
   // Test the slab itself instead of a sphere around the whole table.
   frustum.setFromProjectionMatrix(inSlabSpace.multiplyMatrices(vp,p.surface.matrixWorld))
   if(!frustum.intersectsBox(p.surface.geometry.boundingBox))continue
   proj.copy(pt).applyMatrix4(vp)
   if(proj.z>1||proj.z<0)continue
   const score=Math.sqrt(p.area)/(dist*(.53+proj.x*proj.x+proj.y*proj.y))
   if(score>best){best=score;chosen=p}
  }
  if(!chosen){previous=null;return}
  chosen.active.value=chosen.amount
  if(chosen===previous&&lastQ===q){
   if(last.equals(vp))return
   // The previous projection stays anchored to the wood. Refresh immediately
   // for jumps and for the first still frame after moving.
   if(moving&&now-lastTime<(q===2?55:104)&&camera.position.distanceToSquared(reflectedFrom)<.1&&
      Math.abs(camera.quaternion.dot(reflectedDir))>.997)return
  }
  const h=chosen.surface.matrixWorld.elements[13]
  eye.copy(camera,false);eye.layers.set(7)
  eye.position.y=2*h-camera.position.y
  eye.rotation.set(-camera.rotation.x,camera.rotation.y,-camera.rotation.z,'YXZ')
  eye.far=28;eye.updateProjectionMatrix();eye.updateMatrixWorld()
  // Oblique near plane keeps the furniture below the veneer out of the pass.
  clip.normal.set(0,1,0);clip.constant=-h-.0003
  clip.applyMatrix4(eye.matrixWorldInverse)
  plane.set(clip.normal.x,clip.normal.y,clip.normal.z,clip.constant)
  const e=eye.projectionMatrix.elements
  corner.set((Math.sign(plane.x)+e[8])/e[0],(Math.sign(plane.y)+e[9])/e[5],-1,(1+e[10])/e[14])
  const dot=plane.dot(corner)
  if(dot<.0001){chosen.active.value=0;previous=null;return}
  plane.multiplyScalar(2/dot)
  e[2]=plane.x;e[6]=plane.y;e[10]=plane.z+1;e[14]=plane.w
  eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert()
  project.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse)
  const width=q===2?640:352
  target.setSize(width,Math.min(800,Math.round(width/camera.aspect)))
  const before=renderer.shadowMap.needsUpdate,oldTarget=renderer.getRenderTarget()
  renderer.shadowMap.needsUpdate=false
  oldSky.copy(sky.position)
  try{
   renderer.setRenderTarget(target)
   renderer.render(scene,eye)
   previous=chosen;lastQ=q;last.copy(vp);lastTime=now
   reflectedFrom.copy(camera.position);reflectedDir.copy(camera.quaternion)
  }finally{
   renderer.setRenderTarget(oldTarget);renderer.shadowMap.needsUpdate=before
   sky.position.copy(oldSky)
  }
 }
 return {slab,update}
}
