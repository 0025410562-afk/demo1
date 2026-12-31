import {appendInstance,uploadInstances} from './instances.js'
import * as T from 'three'
import {wetlands8} from './wetlands8.js'
const cx=-30.4775,cy=80.1175
const shaders={
 plaza6:`
    float a=noise6(local.xy*3.7);
    float b=noise6(local.xy*.76);
    float ao=texture2D(senWorld,(wp.xz+184.)*vec2(.0025,.003125)).r;
    diffuseColor.rgb*=vec3(.624,.667,.751)*(.477+.32*a+.31*b+.316*micro)*(.18+.82*ao*ao);
 `, 
 ivory6:`
   vec2 cell=senUV/vec2(.079,.022);
   cell.x+=.5*mod(floor(cell.y),2.);
   vec2 grad=abs(dFdx(senUV))+abs(dFdy(senUV));
   vec2 f=abs(fract(cell)-.5);
   vec2 seam=1.-smoothstep(vec2(.008,.016),vec2(.035,.086)+grad*vec2(8.,28.),.5-f);
   float v=hash6(floor(cell))-.5;
   float dark=1.-smoothstep(.006,.042,length(grad));
   float defects=.64*noise6(senUV*vec2(13.,68.))+.36*noise6(senUV*vec2(7.,22.));
   float value=1.+dark*(v*.24-.246*max(seam.x,seam.y))+.325*(defects-.5)+(.701-micro)*.424;
   vec3 tint=mix(vec3(.81,.84,.88),vec3(1.17,1.1,1.01),noise6(senUV*vec2(2.,6.)));
   float shadow=1.-.29*exp(-8.*abs(local.z-2.18));
   float stepEdge=abs(abs(local.x)-.582);
   float returnEdge=abs(abs(local.x)-.879);
   if(abs(local.y)<.635&&local.z>2.7)
     shadow*=1.-.23*(exp(-22.*stepEdge)*step(local.z,6.1)+exp(-23.*returnEdge)*step(local.z,5.52));
   vec3 n=normalize(cross(dFdx(wp),dFdy(wp)));
   float side=smoothstep(.74,.995,n.x);
   float gray=.988+.18*noise6(senUV*vec2(36.,86.));
   diffuseColor.rgb*=value*tint*shadow*gray*mix(vec3(1.02,1.06,1.145),vec3(.751,.835,.986),side);
   if(abs(n.x)>.95 && local.z>2.67){
     float depth=abs(local.x);
     float gable=depth<.68?6.15-.827*abs(local.y):5.523-1.048*abs(local.y);
     float span=depth<.68?.4415:.3265;
     float gap=length(max(vec2(abs(local.y)-span,local.z-gable),vec2(0.)));
     if(depth<1.)diffuseColor.rgb*=1.-.406*exp(-26.*gap);
     if(depth>1.)diffuseColor.rgb*=1.096;
   }
   diffuseColor.rgb*=.906+.167*smoothstep(1.17,1.88,local.z);
 `,
 aqua6:`
   vec2 cell=senUV/.023;
   float grout=smoothstep(.43,.49,max(abs(fract(cell.x)-.5),abs(fract(cell.y)-.5)));
   float shadow=.49+.47*smoothstep(.08,.65,abs(local.z-1.18));
   diffuseColor.rgb*=shadow*(1.+(.32*grout+hash6(floor(cell))*.23-.14)*(1.-smoothstep(.28,.96,length(fwidth(cell)))));
 `,
 cap6:`
   float flecks=noise6(local.xy*228.)*.52+micro*.48;
   diffuseColor.rgb*=(.492+.99*flecks)*(.914+.17*noise6(local.xy*4.5));
 `,
 base6:`
   diffuseColor.rgb*=(.68+micro*.54)*(.72+.26*noise6(local.xy*6.));
 `,
 sod6:`
   vec3 grass=texture2D(senLawn,local.xy*.387).rgb;
   float layer=noise6(local.xy*1.8)*.65+noise6(local.xy*.37)*.35;
   vec3 color=mix(vec3(.094,.141,.026),vec3(.251,.292,.046),smoothstep(.22,.84,layer));
   diffuseColor.rgb=mix(color,grass*.504,.483)*(.404+.615*micro)*(.61+.71*noise6(local.xy*37.));
 `,
 pond6:`
   vec2 st=local.xy/32.+.5;
   vec2 wave=vec2(noise6(local.xy*vec2(5.,19.)+vec2(phase6,.4)),noise6(local.yx*vec2(7.,13.)+phase6*.69))-.5;
   wave+=.34*(vec2(noise6(local.xy*vec2(21.,63.)),noise6(local.xy*vec2(42.,37.)))-.5);
   float shade=texture2D(senShade,st+wave*.003).r;
   vec3 eye=normalize(cameraPosition-wp);
   float glint=pow(1.-abs(eye.y+wave.x*.055),3.);
   vec2 ray=normalize(vec2(-eye.x,eye.z)+wave*.13);
   float along=dot(-local.xy,ray);
   float width=length(local.xy+ray*along);
   float mirror=(1.-smoothstep(.79,1.24,width+wave.x*.27))*step(.0,along)*(1.-smoothstep(5.7,6.8,along*abs(eye.y)/max(.01,length(eye.xz))));
   float field=noise6(ray*7.+wave*.41+local.xy*.24);
   vec3 reflection=mix(vec3(.053,.093,.079),vec3(.366,.465,.513),smoothstep(.245,.89,field));
   reflection=mix(reflection,vec3(.451,.477,.486),.7*mirror);
   if(rendered7>.5){
    vec4 clip7=mirror7*vec4(wp,1.);
    vec2 uv7=.5+.5*clip7.xy/clip7.w+wave*vec2(.009,.016);
    float fade7=1.-smoothstep(.46,.49,max(abs(uv7.x-.5),abs(uv7.y-.5)));
    vec3 actual=texture2D(reflection7,uv7).rgb;
    reflection=mix(reflection,actual,fade7*.937);
   }
   diffuseColor.rgb=(vec3(.018,.032,.022)+(.143+.692*glint)*reflection)*(.463+.523*shade)*(.926+.39*wave.x);
 `}
export function pond6(terrain,models,grain,lawn,shadeMap,survey){
 const batches=[],materials={},phase={value:0}
 const mirror={matrix:{value:new T.Matrix4()},active:{value:0},map:{value:null}}
 // Orthographic, filtered canopy coverage on the water, including low quality mode.
 const map=new Uint8Array(1024*1024).fill(255)
 function shadow(x,y,r,z){
  const u=512+32*(x-.46*(z-.25)),v=512+32*(y+.33*(z-.25)),b=32*r*1.23
  for(let j=Math.floor(v-b);j<=v+b;j++)for(let i=Math.floor(u-b);i<=u+b;i++){
   let f=((i-u)**2+(j-v)**2)/(b*b)
   if(f<1)map[j*1024+i]*=.12+.88*f*f
  }
 }
 const mask=new T.DataTexture(map,1024,1024,T.RedFormat)
 mask.generateMipmaps=true;mask.magFilter=T.LinearFilter;mask.minFilter=T.LinearMipmapLinearFilter;mask.needsUpdate=true
 function surface(key){
  if(materials[key])return materials[key]
  const plant=key==='plant',water=key==='pond6'
  const mat=new T.MeshStandardMaterial({vertexColors:true,flatShading:!plant,roughness:water?.32:plant?.703:.641,side:T.DoubleSide})
  mat.customProgramCacheKey=()=>'sen6_'+key
  mat.onBeforeCompile=s=>{
   Object.assign(s.uniforms,{reflection7:mirror.map,mirror7:mirror.matrix,rendered7:mirror.active,senWorld:{value:shadeMap},senGrain:{value:grain},senShade:{value:mask},senLawn:{value:lawn},phase6:phase})
   s.vertexShader='varying vec2 senUV; varying vec3 wp;\n'+s.vertexShader.replace('#include <project_vertex>',`
    #include <project_vertex>
    senUV=uv;
    vec4 leafP=vec4(transformed,1.);
    #ifdef USE_INSTANCING
     leafP=instanceMatrix*leafP;
    #endif
    wp=(modelMatrix*leafP).xyz;`)
   s.fragmentShader=`varying vec2 senUV; varying vec3 wp;
    uniform sampler2D reflection7; uniform mat4 mirror7;uniform float rendered7;\n    uniform sampler2D senGrain,senShade,senLawn,senWorld;
    uniform float phase6;
    float hash6(vec2 p){
     vec3 t=fract(vec3(p.xyx)*vec3(.1097,.1133,.1247));
     t+=dot(t,t.yzx+33.33);
     return fract((t.x+t.y)*t.z);
    }
    float noise6(vec2 x){
     vec2 i=floor(x),f=fract(x); f=f*f*(3.-2.*f);
     return mix(mix(hash6(i),hash6(i+vec2(1,0)),f.x),mix(hash6(i+vec2(0,1)),hash6(i+1.),f.x),f.y);
    }
    `+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec3 local=vec3(wp.x+30.4775,-wp.z-80.1175,wp.y);
    float micro=texture2D(senGrain,(wp.xz+wp.y*.65)*.227).g;
    ${plant?`
     if(senUV.x<1.1){
      float r=length(senUV);
      float a=atan(senUV.y,senUV.x)*2.86479+.041*sin(r*10.)+noise6(senUV*6.)*.098;
      float line=abs(fract(a+.5)-.5)*r;
      float vein=1.-smoothstep(.003,.016+fwidth(r)*.97,line);
      float fork=abs(fract((r-abs(fract(a+.5)-.5)*.18)*17.+.26*noise6(senUV*14.))-.5);
      float branch=(1.-smoothstep(.02,.092,fork))*(1.-smoothstep(.014,.064,fwidth(r)));
      float rim=smoothstep(.955,1.,r);
      float stipple=noise6(senUV*14.)*.36+micro*.64;
      diffuseColor.rgb*=vec3(.691,.778,.931)+vec3(.576,.393,.192)*(vein*.69+branch*.232+rim*.872)+.688*(stipple-.572);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.427,.461,.184),.54*(1.-smoothstep(.005,.084,r)));
     }
     if (senUV.x<1.1) {
      diffuseColor.rgb*=.505+.526*smoothstep(.27,.922,wp.y);
      diffuseColor.rgb*=.713+.397*noise6(wp.xz*2.36+wp.y*.21);
      float edge6=smoothstep(.87,.977,length(senUV));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.127,.069,.028),edge6*.71*smoothstep(.70,.863,noise6(senUV*12.+wp.xz*3.)));
     }else if(diffuseColor.r>.524){
      diffuseColor.rgb*=vec3(.978,.911,.889)*(.85+.157*micro);
     }
    `:shaders[key]||''}
    `)
   if(plant)s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',`
    #include <emissivemap_fragment>
    totalEmissiveRadiance+=diffuseColor.rgb*(gl_FrontFacing?.088:.153);
   `)
  }
  return materials[key]=mat
 }
 function make(def,n){
  const [v,f,c,u]=def
  const geo=new T.BufferGeometry
  geo.setAttribute('position',new T.Float32BufferAttribute(v.flat(),3))
  geo.setIndex(f.flat());geo.computeVertexNormals()
  geo.setAttribute('color',new T.Float32BufferAttribute(c.flat(),3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(u.flat(),2))
  const mesh=new T.InstancedMesh(geo,surface('plant'),n)
  mesh.receiveShadow=true;mesh.castShadow=false;mesh.matrixAutoUpdate=false;mesh.frustumCulled=false
  mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(3*n),3)
  mesh.layers.enable(6);terrain.add(mesh);return mesh
 }
 // A single instanced batch can contain thousands of pads. Compute its
 // conservative world bounds once, including the mirrored view across the
 // water. The reflection target has its own aspect ratio, so retain the
 // whole batch whenever the mirror can run and the water is in the frustum.
 const area=new T.Box3(),part=new T.Box3(),frustum=new T.Frustum(),vp=new T.Matrix4()
 const waterBounds=new T.Box3(new T.Vector3(-44.3,.245,-91.7),new T.Vector3(-16.7,.28,-66.5))
 for(let [key,[hi,lo,poses]] of Object.entries(models)){
  const layers=[make(hi,poses.length),make(lo,poses.length)]
  for(const m of layers)m.geometry.computeBoundingBox()
  const isPad=key.startsWith('pad'),isBud=key.startsWith('bloom')
  const records=poses.map(([x,y,z,a,b,g,w,h,d,r,l,f])=>{
   if(isPad)shadow(x,y,w,z)
   let m=new T.Matrix4().makeRotationFromEuler(new T.Euler(g,b,a,'ZYX'))
   m.scale(new T.Vector3(w,h,d)).setPosition(x+cx,y+cy,z)
   for(const layer of layers)area.union(part.copy(layer.geometry.boundingBox).applyMatrix4(m))
   return [x,y,m,new T.Color(r,l,f)]
  })
  batches.push([layers,records,isBud?1:key==='stalk'?2:0])
 }
 area.applyMatrix4(new T.Matrix4().makeRotationX(-Math.PI/2)).expandByScalar(.02)
 const lake8=wetlands8(terrain,survey,models,make)
 function update(camera,quality){
  lake8(camera,quality)
  phase.value=performance.now()*.000157
  let x=camera.position.x-cx,y=-camera.position.z-cy,z=camera.position.y
  const photograph=z>13&&x*x+y*y<480
  camera.updateMatrixWorld()
  frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  const far=x*x+y*y>58**2||(!frustum.intersectsBox(area)&&!frustum.intersectsBox(waterBounds))
  for(let [layers,items,type] of batches){
   for(let m of layers)m.count=0
   const max=[3.17,5.82,9.4][quality]*(type===1?1.28:type===2?.55:1)
   if(!far)for(let [u,v,mat,color] of items){
    let d=(u-x)**2+(v-y)**2
    if(d>(type===2?34:46)**2&&!photograph)continue
    const m=layers[Number(photograph||d>max*max)]
    appendInstance(m,mat,color)
   }
   for(const m of layers)uploadInstances(m)
  }
 }
 return {surface,update,mirror,make,models}
}
