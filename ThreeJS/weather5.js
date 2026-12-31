import * as T from 'three'
// World-space sky. RGB is specified in display space to meet the terminal fog exactly.
export function atmosphere(scene){
 const horizon=new T.Color(0xd1dfdf)
 scene.fog=new T.Fog(horizon,18,98)
 scene.background=horizon
 const sun=new T.Vector3(24,44,19).normalize()
 const sky=new T.Mesh(new T.SphereGeometry(360,42,27),new T.ShaderMaterial({
   side:T.BackSide,depthWrite:false,toneMapped:false,
   uniforms:{sunDir:{value:sun},mist:{value:horizon.clone().convertLinearToSRGB()},time5:{value:0}},
   vertexShader:`varying vec3 ray;
    void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec3 ray;uniform vec3 sunDir,mist;uniform float time5;
   float hash(vec2 p){
     vec3 w=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));
     w+=dot(w,w.yzx+19.19);
     return fract((w.x+w.y)*w.z);
   }
   float noise(vec2 p){
    vec2 f=fract(p),i=floor(p);f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.)),f.x),f.y);
   }
   float clouds(vec2 p){
    mat2 rot=mat2(1.66,1.26,-1.26,1.66);
    float a=.51,c=0.;
    for(int j=0;j<5;j++){c+=a*noise(p);p=rot*p+vec2(9.7,3.61);a*=.498;}
    return c;
   }
   void main(){
    vec3 d=normalize(ray);
    float y=max(0.,d.y),mu=max(0.,dot(d,sunDir));
    vec3 col=mix(mist,vec3(.253,.465,.712),1.-exp(-3.09*y));
    col+=vec3(1.,.768,.484)*(.146*pow(mu,6.)+.33*pow(mu,56.)+.57*pow(mu,690.));
    if(y>.055){
     vec2 p=d.xz/(y+.08)*1.76+vec2(time5*.009,time5*.002);
     float n=clouds(p);
     float depth=smoothstep(.463,.684,n);
     float cover=smoothstep(.394,.617,n)*smoothstep(.056,.28,y);
     vec3 vapor=mix(vec3(.985,.978,.958),vec3(.669,.745,.853),depth);
     vapor+=vec3(.103,.072,.051)*mu;
     col=mix(col,vapor,cover*.864);
     col+=vec3(.65,.623,.52)*smoothstep(.99949,.99974,mu);
    }
    col=mix(mist,col,smoothstep(0.,.087,y));
    gl_FragColor=vec4(col,1.);
   }`
 }))
 sky.frustumCulled=false;sky.renderOrder=90;scene.add(sky)
 sky.onBeforeRender=()=>{sky.material.uniforms.time5.value=performance.now()*.001}
 return sky
}
// A signed-distance field is derived from the actual path, step, building and pond outlines.
export function meadows(scene,mask,shade){
 const time={value:0}
 const strips=[]
 function patch(step,radius,blades,tall){
  const capacity=Math.ceil((2*radius/step+7)**2)
  const points=new T.InstancedBufferAttribute(new Float32Array(capacity*3),3).setUsage(T.DynamicDrawUsage)
  const geo=new T.InstancedBufferGeometry(),pos=[],ids=[],tri=[]
  for(let j=0;j<blades;j++){
   let k=pos.length/3
   const verts=tall?[[-1,0],[1,0],[-.64,.63],[.64,.63],[0,1]]:[[-1,0],[1,0],[0,1]]
   for(let [u,z] of verts){pos.push(u,z,j);ids.push(j)}
   if(tall)tri.push(k,k+1,k+2,k+2,k+1,k+3,k+2,k+3,k+4)
   else tri.push(k,k+1,k+2)
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('patchAt',points);geo.setIndex(tri)
  const fade={value:radius}
  const mat=new T.ShaderMaterial({
    side:T.DoubleSide,
    uniforms:{time5:time,shadeTex:{value:shade},range:{value:radius},spacing:{value:step},fade},
    vertexShader:`attribute vec3 patchAt;uniform sampler2D shadeTex;
    uniform float time5,spacing,range,fade;
    varying vec3 col;
    void main(){
     float seed=patchAt.z+position.z*32.871;
     vec4 h=fract(vec4(seed)*vec4(.11313,.61642,.13237,.91752));
     h=fract((h+h.wzxy)*(h.yxwz+vec4(18.27,28.49,12.427,23.37)));
     vec2 root=patchAt.xy+(h.xy-.5)*spacing*.938;
     float d=distance(root,cameraPosition.xz);
     float f=1.-smoothstep(fade*.653,fade,d);
     float t=position.y;
     float angle=6.28318*h.z;
     vec2 dir=vec2(cos(angle),sin(angle));
     float wind=sin(dot(root,vec2(1.43,.79))+time5*1.74)+.254*sin(root.y*4.49-time5*2.1);
     float span=.073+.038*h.w+.019*sin(.711*root.x+root.y*.98);
     float side27=smoothstep(52.,59.,-root.y)*(1.-smoothstep(90.,99.,-root.y))
          *smoothstep(-20.,-12.,root.x)*(1.-smoothstep(50.,59.,root.x));
     float bunch27=.5+.21*sin(4.17*root.x+root.y*2.97)+.18*sin(root.y*7.59-root.x*.37)+.11*cos(11.38*root.x);
     span*=mix(1.,.69+.76*bunch27,side27);
     vec2 lean=(dir*(.043+side27*(.036*h.z+.03*bunch27))+vec2(.011,.004)*wind)*t*t;
     vec2 p=root+(lean+vec2(-dir.y,dir.x)*position.x*(.0042+.0045*h.y))*f;
     vec3 world=vec3(p.x,-.052+t*span*f,p.y);
     float sh=texture2D(shadeTex,(root+184.)*vec2(.0025,.003125)).r;
     vec3 grass=mix(vec3(.022,.047,.009),vec3(.139,.237,.049),h.w*.74+.26*h.x);
     grass=mix(grass,vec3(.288,.257,.071),smoothstep(.918,.99,h.y)*.56);
     grass*=mix(vec3(1.),vec3(.69,.9,.66)*(.73+.34*bunch27),side27);
     col=grass*(.682+1.014*t)*(.82+.26*h.x)*(.29+1.028*sh);
     gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
    }`,
    fragmentShader:`varying vec3 col;
     void main(){gl_FragColor=vec4(col,1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
    }`
  })
  const mesh=new T.Mesh(geo,mat);mesh.frustumCulled=false;mesh.renderOrder=1;scene.add(mesh)
  strips.push({step,radius,geo,mesh,points,fade,tall})
 }
 patch(.116,4.5,9,true);patch(.175,11.8,6,false)
 // The grass lives only on the main layer. Reject patches wholly outside
 // that frustum. Include blade spread, wind, and motion between cache updates.
 const frustum=new T.Frustum(),clip=new T.Matrix4(),rotation=new T.Quaternion()
 let lastX=1e6,lastZ=1e6,lastY=0,lastQ=-1,lastLens=0,lastAspect=0
 return (camera,q,inside)=>{
  time.value=camera.userData.gardenTime??performance.now()*.001
  const x=camera.position.x,z=camera.position.z
  const lod=inside&&inside[1]>=16&&inside[1]<=29?-1:q
  if((x-lastX)**2+(z-lastZ)**2+(camera.position.y-lastY)**2<.36&&lastQ===lod&&
     lastLens===camera.fov&&lastAspect===camera.aspect&&Math.abs(rotation.dot(camera.quaternion))>.9997)return
  lastX=x;lastZ=z;lastY=camera.position.y;lastQ=lod
  lastLens=camera.fov;lastAspect=camera.aspect;rotation.copy(camera.quaternion)
  camera.updateMatrixWorld()
  frustum.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  const planes=frustum.planes
  for(let {step,radius,geo,mesh,points,fade,tall} of strips){
   const r=radius*[.63,.862,1][q]
   fade.value=r
   if(lod<0||(q===0&&tall)){mesh.visible=false;continue}
   const R=Math.ceil((r+.68)/step),ox=Math.floor(x/step),oz=Math.floor(z/step)
   let count=0
   const margin=1.08+.052*(r+1)
   for(let j=-R;j<=R;j++)patches:for(let i=-R;i<=R;i++){
    if(i*i+j*j>R*R)continue
    let X=(ox+i)*step,Z=(oz+j)*step
    const a=Math.round((X+184)*10),b=Math.round((Z+184)*10)
    if(a<1||a>3998||b<1||b>3198||mask[b*4000+a]<(tall?144:150))continue
    for(let k=0;k<6;k++){
     const plane=planes[k],n=plane.normal
     if(n.x*X+n.z*Z+plane.constant< -margin)continue patches
    }
    let seed=Math.imul(ox+i,73856093)^Math.imul(oz+j,19349663)
    points.setXYZ(count++,X,Z,(seed&65535)*.0471)
   }
   geo.instanceCount=count;mesh.visible=count>0
   points.clearUpdateRanges();points.addUpdateRange(0,count*3);points.needsUpdate=true
  }
 }
}
