import * as T from 'three'

// Diffuse skylight with a warm key, a low-contrast treeline and neutral ground bounce.
// This environment is convolved for rough reflections only. The sky is still procedural.
export function daylight8(scene,renderer){
 const w=256,h=128,px=new Uint16Array(w*h*4)
 const sun=new T.Vector3(24,44,19).normalize(),v=new T.Vector3()
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const a=2*Math.PI*((i+.5)/w-.5),b=Math.PI*((j+.5)/h-.5),el=Math.sin(b)
  v.set(Math.cos(a)*Math.cos(b),el,Math.sin(a)*Math.cos(b))
  const mu=Math.max(0,v.dot(sun)),glow=4*Math.pow(mu,15)+62*Math.pow(mu,378)
  const ridge=.064+.053*Math.sin(14*a)+.047*Math.sin(5*a+2.1)+.038*Math.sin(36*a)
  const color=el<-.1?[.25,.221,.187]:el<ridge?[.066,.102,.055]:[.9-.55*el,.991-.407*el,1.21-.381*el]
  for(let k=0;k<4;k++)px[4*(j*w+i)+k]=T.DataUtils.toHalfFloat(k===3?1:color[k]+glow*[1,.92,.746][k])
 }
 const sky=new T.DataTexture(px,w,h,T.RGBAFormat,T.HalfFloatType)
 sky.mapping=T.EquirectangularReflectionMapping;sky.needsUpdate=true
 if(renderer.extensions.has('EXT_color_buffer_float')){
  const pm=new T.PMREMGenerator(renderer)
  const radiance=pm.fromEquirectangular(sky)
  scene.environment=radiance.texture;scene.environmentIntensity=.321
  pm.dispose();sky.dispose()
 }
}
const noise=`
 float hashSite(vec2 p){
  vec3 s=fract(p.xyx*vec3(.1031,.103,.0973));
  s+=dot(s,s.zyx+33.333);
  return fract((s.x+s.y)*s.z);
 }
 float siteNoise(vec2 p){
  vec2 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hashSite(a),hashSite(a+vec2(1,0)),f.x),mix(hashSite(a+vec2(0,1)),hashSite(a+1.),f.x),f.y);
 }
 float shelter8(vec3 p){
  vec2 q=(p.xz+184.)*vec2(.0025,.003125);
  float y=texture2D(height8,q).x*16.19;
  return smoothstep(.23,1.57,y-p.y);
 }
 vec3 perturb8(vec3 N,vec3 p,vec2 texCoord,vec3 normalTex,float power){
  vec3 px=dFdx(p),py=dFdy(p);
  vec2 dx=dFdx(texCoord),dy=dFdy(texCoord);
  vec3 b=cross(py,N),t=cross(N,px);
  vec3 T8=b*dx.x+t*dy.x,B8=b*dx.y+t*dy.y;
  float scale=inversesqrt(max(1.e-12,max(dot(T8,T8),dot(B8,B8))));
  return normalize(N+scale*power*(T8*(normalTex.x*2.-1.)+B8*(normalTex.y*2.-1.)));
 }`
const registry={
 pot8:['s',.073,.35],granite8:['s',.34,.647],lime8:['c',.095,.825],beam8:['w',.273,.461],timber5:['w',.3,.401],
 roof8:['c',.284,.707],boulder8:['s',.712,.739],sand8:['d',.429,.917],grass:['g',.46,.941],
 slate:['s',.32,.679],pavement:['c',.427,.892],paleSt:['s',.247,.458],wood:['w',.232,.437],
 woodpanel:['w',.334,.429],woodfloor:['w',.223,.376],tiles:['c',.16,.686],granito:['s',.21,.315],
 plaza6:['s',.27,.658],ceramic:['c',.134,.338],gallery:['c',.063,.49],datnung:['t',.54,.581]
}
export async function finishes8(renderer,shade,unpack,lighting){
 const loader=new T.TextureLoader,tx={}
 const data=SITE8.tex
 const map=new T.DataTexture(new Uint8Array(await unpack(SITE8.canopy)),4000,3200,T.RedFormat)
 map.generateMipmaps=true;map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.needsUpdate=true
 SITE8.canopy=null
 const aniso=Math.min(6,renderer.capabilities.getMaxAnisotropy())
 await Promise.all(Object.entries(data).map(async ([key,url])=>{
  let t=await loader.loadAsync(url)
  t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=aniso
  if(!key.endsWith('N'))t.colorSpace=T.SRGBColorSpace
  tx[key]=t
 }))
 const tx10=await lighting
 tx.t=tx10.t;tx.tN=tx10.tP
 SITE8.tex=null
 const cache=new Map
 function tune(m,tag){
  let spec=registry[tag]
  if(!spec||m.userData.finish8)return m
  m.userData.finish8=true
  const [code,power,rough]=spec,wood=code==='w',grass=tag==='grass'
  let old=m.onBeforeCompile,oldName=m.customProgramCacheKey()
  m.customProgramCacheKey=()=>oldName+'|surface8|'+tag
  m.roughness=rough
  if(wood){m.emissive.multiplyScalar(.264);m.metalness=.028}
  m.onBeforeCompile=function(s,ren){
   old.call(m,s,ren)
   Object.assign(s.uniforms,{diff8:{value:tx[code]},nor8:{value:tx[code+'N']},height8:{value:map},ambient8:{value:shade}})
   s.vertexShader='varying vec3 place8;\n'+s.vertexShader.replace('#include <project_vertex>',`
    #include <project_vertex>
    place8=(modelMatrix*vec4(transformed,1.)).xyz;`)
   s.fragmentShader=`varying vec3 place8;
     uniform sampler2D diff8,nor8,height8,ambient8;
     ${noise}
    `+s.fragmentShader.replace('#include <alphatest_fragment>',`
     #include <alphatest_fragment>
     vec3 pt8=place8;
     vec3 n8=normalize(cross(dFdx(pt8),dFdy(pt8)));
     vec3 mag8=abs(n8);
     float horiz8=step(.747,mag8.y);
     vec2 face8=horiz8>.5?pt8.xz:vec2((mag8.x>mag8.z?pt8.z:pt8.x),pt8.y);
     vec2 uv8=face8*${tag==='datnung'?'vec2(.363,.354)':grass?'.452':wood?'vec2(.518,.672)':tag==='pavement'?'.552':'.627'};
     ${wood?`
      if(horiz8<.5)uv8=uv8.yx*vec2(.746,1.54);
     `:''}
     ${tag==='datnung'?`
       vec2 local10=mat2(-.4703,.8824,.8824,.4703)*(pt8.xz-vec2(57.86,20.44));
       if(abs(local10.x)<7.6&&abs(local10.y-2.86)<5.77)uv8=local10*vec2(.403,.298);
      `:''}
      vec3 texel8=texture2D(diff8,uv8).rgb;
     float fine8=dot(texel8,vec3(.271,.634,.095));
     float mult8=clamp(fine8*${wood?'7.2':code==='s'?'9.1':'8.93'},.38,1.78);
     float shade8=texture2D(ambient8,(pt8.xz+184.)*vec2(.0025,.003125)).r;
     float sky8=shelter8(pt8+n8*.16);
     float dirt8=siteNoise(face8*.642+2.);
     vec3 ink8=diffuseColor.rgb;
     ${wood?`
       float lum8=dot(ink8,vec3(.289,.586,.125));
       ink8=mix(ink8,lum8*vec3(1.45,.95,.683),.355);
       ink8*=vec3(.757,.843,.868)*(.882+.214*mult8)*(.873+.226*dirt8);
       ink8+=vec3(.0175,.007,.0038)*(.35+.736*mult8);
       ink8*=.893+.107*smoothstep(.0,.29,pt8.y);
      `:grass?`
       float s8=siteNoise(face8*.225);
       vec3 tint8=mix(vec3(.026,.069,.018),vec3(.152,.186,.051),smoothstep(.18,.797,.813*s8+.187*dirt8));
       vec3 ground8=texture2D(diff8,mat2(.8,.6,-.6,.8)*uv8*.36).rgb;
       vec3 base8=mix(ink8*vec3(.545,.698,.577),tint8*.92,.651);
       ink8=base8*clamp(.32+fine8*4.32+.794*ground8.g,.473,1.72);
       ink8=mix(ink8,texel8*vec3(.63,.712,.353),.123);
       float leafGap8=smoothstep(.36,.782,fine8*2.41+.194*dirt8+.24*siteNoise(face8*5.32));
       ink8*=mix(vec3(.239,.287,.322),vec3(1.04,.993,1.03),smoothstep(.19,.981,shade8));
       ink8*=.704+.426*leafGap8+.108*dirt8;
       // Ground layer in the side garden. Keep the existing lawn outside this footprint.
       float side27=smoothstep(52.,59.,-pt8.z)*(1.-smoothstep(90.,99.,-pt8.z))
                     *smoothstep(-20.,-12.,pt8.x)*(1.-smoothstep(50.,59.,pt8.x));
       float tuft27=siteNoise(face8*1.27);
       float damp27=smoothstep(.31,.74,.51*tuft27+.32*siteNoise(face8*.377)+.17*dirt8);
       float clay27=smoothstep(.65,.83,.3*tuft27+.34*siteNoise(face8*.625)+.36*siteNoise(face8*6.18));
       vec3 soil27=mix(vec3(.079,.052,.026),vec3(.132,.092,.055),dirt8);
       vec3 blades27=ink8*mix(vec3(.44,.70,.48),vec3(.172,.41,.32),damp27);
       blades27*=.65+.55*leafGap8+.18*tuft27;
       // Soften repeated colour patches and ground the hedge at the surveyed wall.
       vec2 delta28=vec2(10.94-pt8.x,-pt8.z-85.8);
       float shade28=exp(-abs(delta28.x)*.85)*(1.-smoothstep(8.8,10.4,abs(delta28.y)));
       float strip28=distance(pt8.x,clamp(10.13-max(0.,-pt8.z-80.2)*.324,5.95,9.83));
       float bed28=(1.-smoothstep(.28,.89,strip28+.25*(tuft27-.5)))*smoothstep(78.1,79.1,-pt8.z)*(1.-smoothstep(92.3,93.3,-pt8.z));
       vec3 sod28=mix(blades27*vec3(.99,.91,.81),soil27*(.27+.58*shade8),.65*clay27);
       ink8=mix(ink8,sod28,side27);
       ink8*=1.-.45*shade28;
       ink8=mix(ink8,soil27*.29,bed28*.78);
      `:tag==='datnung'?`
       float oc=(1.-smoothstep(4.93,6.4,abs(local10.x)))*smoothstep(-2.62,.85,local10.y)*(1.-smoothstep(6.9,7.8,local10.y));
       float bench10=length(max(abs(vec2(abs(local10.x)-1.327,local10.y-3.74))-vec2(.282,1.013),0.));
       float tea10=length(max(abs(local10-vec2(0.,2.412))-vec2(1.337,.463),0.));
       float shadow10=1.-smoothstep(0.,.613,min(bench10,tea10));
       ink8=texel8*vec3(1.52,1.36,1.531)*(.853+.254*dirt8)*(.61+.53*shade8);
       ink8*=mix(1.,.37,oc)*(1.-.69*shadow10);
      `:tag==='boulder8'?`
       float hue8=hashSite(floor(pt8.xz*.7));
       ink8=mix(vec3(.22,.188,.159),vec3(.35,.337,.307),dirt8)*(.294+.711*mult8);
       ink8*=.42+.63*smoothstep(-.02,.312,pt8.y+fine8*.24);
       ink8=mix(ink8,vec3(.091,.10,.053),.51*(1.-smoothstep(.0,.104,pt8.y))*dirt8);
      `:tag==='sand8'?`
       ink8=mix(ink8,vec3(.197,.131,.071),.43)*(.195+fine8*6.7)*(.11+.89*shade8);
      `:tag==='lime8'?`
       ink8*=vec3(.94,.963,.992)*(.903+.115*mult8)*(.94+.117*dirt8);
       ink8*=1.-.233*(1.-smoothstep(.01,.75,pt8.y))*(1.23-dirt8*.72);
      `:tag==='roof8'||tag==='tiles'?`
       float age8=siteNoise(face8*1.25+15.);
       ink8*=vec3(.812,.923,.974)*(.756+.302*mult8)*(.743+.363*age8);
       ink8=mix(ink8,vec3(.077,.059,.043),.32*smoothstep(.711,.934,age8));
      `:tag==='pavement'?`
       ink8=vec3(.117,.122,.122)*(.606+.466*mult8)*(.68+.411*dirt8)*shade8;
      `:`
       ink8*=(.752+.281*mult8)*(.88+.204*dirt8);
       ${tag==='granite8'||tag==='slate'||tag==='plaza6'?`
        ink8*=vec3(.864,.887,.937);
        ink8*=.61+.39*mix(shade8,1.,smoothstep(.12,2.44,pt8.y));
       `:''}
      `}
     float eaves8=1.-sky8*${wood?'.161':'.213'};
     diffuseColor.rgb=ink8*eaves8;
    `).replace('#include <normal_fragment_maps>',`
     #include <normal_fragment_maps>
     vec3 micro8=texture2D(nor8,uv8).xyz;
     normal=perturb8(normal,-vViewPosition,uv8,micro8,${power.toFixed(3)});
     roughnessFactor=${tag==='datnung'?'clamp(micro8.z*.782,.317,.823)':'clamp(roughnessFactor+.18*(.986-mult8),.206,.985)'};
    `)
  }
  return m
 }
 function native(tag){
  if(cache.has(tag))return cache.get(tag)
  const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true,roughness:.7})
  m.customProgramCacheKey=()=>tag
  tune(m,tag);cache.set(tag,m);return m
 }
 return {tune,native,tex:tx,heights:map}
}
