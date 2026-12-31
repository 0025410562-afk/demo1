import * as T from 'three'

// Three rooted specimens in tree-animate.zip. The branch and leaf meshes
// are in the same measured root frame as the bark. All share one transform.
const aux=['Bark','Branch','Leaf']
export async function treeKit8(unpack){
 const loader=new T.TextureLoader,tex={}
 const raw=new Float32Array(await unpack(ARBOR8.mesh))
 ARBOR8.mesh=null
 const wind={value:0}
 await Promise.all(Object.entries(ARBOR8.images).map(async ([name,url])=>{
  if(name==='Leaf_6_Opacity'||name==='LeafORM')return
  const t=await loader.loadAsync(url)
  t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=name.startsWith('Bark')?6:3
  if(aux.includes(name))t.colorSpace=T.SRGBColorSpace
  tex[name]=t
 }))
 ARBOR8.images=null
 const mats=aux.map((name,i)=>{
  const mat=new T.MeshStandardMaterial({roughness:i===2?.785:.93,side:i?T.DoubleSide:T.FrontSide,
   color:i===2?0xeafbd1:i===1?0xbeb29e:0xc6bcaf,
   alphaTest:i===2?.314:i===1?.285:0,map:tex[name],normalMap:tex[['Barknor','Branchnor','Leaf_nor2'][i]],
   normalScale:new T.Vector2(...(i===2?[.51,.51]:[.776,.776]))})
  if(!i){mat.roughnessMap=tex.Barkroug;mat.roughness=.999}
  mat.shadowSide=T.DoubleSide;mat.name='Tán cây · '+name
  mat.customProgramCacheKey=()=>'arbor8-'+i
  mat.onBeforeCompile=s=>{
   Object.assign(s.uniforms,{wind8:wind,occlude8:{value:tex.Leaf_ao},thin8:{value:tex.Leaf_sss}})
   s.vertexShader=`varying float elevation8,seed8;
    ${i?`attribute vec3 swayA,swayB,tipA,tipB;uniform float wind8;`:''}
    `+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     seed8=0.;
     #ifdef USE_INSTANCING
      seed8=sin(instanceMatrix[3].x*.57+instanceMatrix[3].y*.83);
     #endif
     elevation8=position.z;
     ${i?`
      float a8=wind8+seed8*2.6;
      vec3 gust8=swayA*cos(a8)+swayB*sin(a8)+tipA*cos(2.*a8)+tipB*sin(2.*a8);
      transformed+=gust8*mix(.37,.72,smoothstep(.206,.819,position.z));`:''}
    `)
   s.fragmentShader=`varying float elevation8,seed8;
    uniform sampler2D occlude8,thin8;
    `+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float crown8=smoothstep(.211,.984,elevation8);
      ${i===2?`
       float ao8=texture2D(occlude8,vMapUv).g;
       vec3 base8=diffuseColor.rgb;
       float lum8=dot(base8,vec3(.214,.682,.104));
       vec3 tint8=mix(vec3( .324,.792,.361),vec3(1.133,1.373,.418),.54+.433*seed8);
       diffuseColor.rgb=mix(lum8*tint8,base8*vec3(.61,1.18,.83),.51)*(.788+.861*crown8)*(.6+.411*ao8);
       diffuseColor.rgb+=vec3(.002,.005,.001);
      `:!i?`
       float root8=smoothstep(.002,.112,elevation8);
       diffuseColor.rgb*=mix(vec3(.411,.552,.353),vec3(1.,.994,1.035),root8)*(.825+.12*seed8);
      `:`diffuseColor.rgb*=.612+.381*crown8;`}
    `)
   if(i===2)s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',`
    #include <emissivemap_fragment>
    float back8=pow(clamp(dot(normalize(-vViewPosition),normalize(mat3(viewMatrix)*vec3(24.,44.,19.))),0.,1.),3.);
    float thickness=texture2D(thin8,vMapUv).g;
    totalEmissiveRadiance+=diffuseColor.rgb*(.197+.361*crown8+.87*back8)*(.7+thickness)+vec3(.002,.005,.002);
   `)
  }
  return mat
 })
 const forms=ARBOR8.trees.map(def=>def.map(([off,len,stride],i)=>{
  const geo=new T.BufferGeometry(),data=new T.InterleavedBuffer(raw.subarray(off,off+stride*len),stride)
  let step=0
  for(const key of ['position','normal','uv','swayA','swayB','tipA','tipB']){
   if(step>=stride)break
   const channels=key==='uv'?2:3
   geo.setAttribute(key,new T.InterleavedBufferAttribute(data,channels,step));step+=channels
  }
  geo.computeBoundingSphere()
  return {geo,mat:mats[i]}
 }))
 return {forms,wind}
}
export async function groves8(scene,terrain,unpack){
 const {forms,wind}=await treeKit8(unpack)
 const atlas=await new T.TextureLoader().loadAsync(ARBOR8.atlas)
 atlas.colorSpace=T.SRGBColorSpace
 atlas.anisotropy=4
 ARBOR8.atlas=null
 const farMat=new T.MeshBasicMaterial({map:atlas,side:T.DoubleSide,alphaTest:.332})
 const stems=LC.trees.filter(a=>a[4]<12)
 const limit=stems.length
 function batch(parent,geo,mat,shadow){
  const mesh=new T.InstancedMesh(geo,mat,limit)
  mesh.matrixAutoUpdate=false;mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.receiveShadow=true;mesh.castShadow=shadow;mesh.count=0;mesh.layers.enable(7)
  parent.add(mesh);return mesh
 }
 const near=forms.map(obj=>obj.map(({geo,mat},i)=>batch(terrain,geo,mat,i!==1)))
 const distant=[]
 for(let i=0;i<12;i++){
  const geo=new T.PlaneGeometry(1.49,1.12),uv=geo.attributes.uv
  for(let j=0;j<4;j++)uv.setXY(j,(i%4+.005+.99*uv.getX(j))/4,1.-(Math.floor(i/4)+.996-.992*uv.getY(j))/3)
  distant.push(batch(scene,geo,farMat,false))
 }
 const shadowMat=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false})
 const shadows=batch(scene,new T.IcosahedronGeometry(1,0),shadowMat,true)
 shadows.layers.set(0);shadows.renderOrder=97
 const all=near.flat().concat(distant,shadows)
 const M=new T.Matrix4(),C=new T.Color(),V=new T.Vector3()
 const list=stems.map(([x,y,h,w,l,rootY],j)=>{
  const id=(j+Math.floor(l*1.732))%3
  const rot=(x*17.26+y*5.11)%6.283185
  const size=w*[.802,.993,1.108][id]
  const tall=h*(.989+.058*Math.cos(rot*2))
  const m=new T.Matrix4().makeRotationZ(rot).scale(new T.Vector3(size,size*(1+.108*Math.sin(x)),tall)).setPosition(x,y,rootY??-.042)
  return {x,z:-y,rot,id,m,size,tall,w,near:false,ground:rootY??-.042}
 })
 console.info('Cây lá rộng',list.length)
 return (camera,fwd,q,reach,inside)=>{
  wind.value=(camera.userData.gardenTime??performance.now()*.001)*.401
  const x=camera.position.x,z=camera.position.z
  const radius=inside?12:[12,21,28][q]*Math.min(1,reach*1.125)
  const width=Math.tan(camera.fov*Math.PI/360)*camera.aspect+Math.abs(fwd.y)*1.56
  for(const b of all)b.count=0
  for(const plant of list){
   const {x:X,z:Z,rot,id,m,size,tall,w}=plant
   const dx=X-x,dz=Z-z,dist=dx*dx+dz*dz
   if(dist>12544)continue
   let dp=dx*fwd.x+dz*fwd.z,pad=w*.824+1.45
   if(camera.position.y<12&&(dp< -pad||Math.abs(dx*fwd.z-dz*fwd.x)>(dp+pad)*width+pad)){
    if(dist<24*24&&q>0){
     M.makeScale(.338*w,.23*tall,.356*w).setPosition(X,.556*tall,Z)
     shadows.setMatrixAt(shadows.count++,M)
    }
    continue
   }
   const gate=radius+.28*w+(plant.near?1.2:-.42)
   plant.near=dist<gate*gate
   if(plant.near){
    for(const b of near[id])b.setMatrixAt(b.count++,m)
   }else{
    let angle=Math.atan2(-dx,-dz)
    let slot=(4+Math.round((angle-rot)*2/Math.PI)%4)%4
    let b=distant[id*4+slot]
    M.makeRotationY(angle).scale(V.set(size,tall,1)).setPosition(X,.5*tall+plant.ground,Z)
    b.setMatrixAt(b.count,M)
    let light=.884+.095*Math.sin(rot)
    b.setColorAt(b.count++,C.setRGB(light,light*1.047,light*.972))
    if(dist<985){
     M.makeScale(.336*w,.219*tall,.338*w).setPosition(X,.57*tall,Z)
     shadows.setMatrixAt(shadows.count++,M)
    }
   }
  }
  for(const o of all){
   o.visible=!!o.count
   if(!o.visible)continue
   o.instanceMatrix.clearUpdateRanges();o.instanceMatrix.addUpdateRange(0,16*o.count);o.instanceMatrix.needsUpdate=true
   if(o.instanceColor){
    o.instanceColor.clearUpdateRanges();o.instanceColor.addUpdateRange(0,3*o.count);o.instanceColor.needsUpdate=true
   }
  }
 }
}
