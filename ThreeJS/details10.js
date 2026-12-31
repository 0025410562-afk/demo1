import * as T from 'three'
const pi=Math.PI,tau=2*pi,pair=[-1,1],half=pi*.5
const wood=0x5f3020,rose=0x86462d,ebony=0x402620,porcelain=0xe2e0c6,cobalt=0x29406d,bronze=0xad793c,gold=0xd3ad69,steel=0x7d8b94
export async function finish10(renderer,scene,unpack){
 const tx={},loader=new T.TextureLoader()
 const kit=window.DETAIL10
 await Promise.all(Object.entries(kit.tex).map(async([id,url])=>{
  const t=await loader.loadAsync(url)
  t.wrapT=t.wrapS=T.RepeatWrapping
  if(id.length===1)t.colorSpace=T.SRGBColorSpace
  t.anisotropy=Math.min(6,renderer.capabilities.getMaxAnisotropy())
  tx[id]=t
 }))
 // The HDR is used for specular and diffuse lighting only. Keep the existing sky and fog.
 if(renderer.extensions.has('EXT_color_buffer_float')){
  const radiance=new T.DataTexture(new Uint16Array(await unpack(kit.hdr)),512,256,T.RGBAFormat,T.HalfFloatType)
  radiance.mapping=T.EquirectangularReflectionMapping;radiance.needsUpdate=true
  const filter=new T.PMREMGenerator(renderer)
  const env=filter.fromEquirectangular(radiance)
  scene.environment=env.texture;scene.environmentIntensity=.553
  scene.environmentRotation.y=1.084
  filter.dispose();radiance.dispose()
 }
 tx.relief=kit.paths
 delete window.DETAIL10
 return tx
}
// Blue stores linear roughness. Red and green encode the two components of the tangent normal.
export function varnish10(tx){
 const m=new T.MeshStandardMaterial({roughness:.368})
 m.customProgramCacheKey=()=> 'varnish-10'
 m.onBeforeCompile=s=>{
  s.uniforms.wood10={value:tx.w};s.uniforms.grain10={value:tx.wP}
  s.vertexShader='varying vec2 uv10; varying float tone10;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   vec3 scale10=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
   vec3 a10=position*scale10;
   float r10=dot(instanceMatrix[3].xyz,vec3(1.16,4.63,2.282));
   tone10=fract(r10);
   vec2 w10=scale10.z>max(scale10.x,scale10.y)?vec2(a10.x+a10.y,a10.z):
      scale10.x>scale10.y?vec2(a10.y+a10.z,a10.x):vec2(a10.z+a10.x,a10.y);
   uv10=w10*vec2(.922,.676)+vec2(fract(r10),fract(r10*12.37));
  `)
  s.fragmentShader='uniform sampler2D wood10,grain10; varying vec2 uv10; varying float tone10;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec3 tex10=texture2D(wood10,uv10).rgb;
   vec3 packed10=texture2D(grain10,uv10).rgb;
   float veins10=clamp(dot(tex10,vec3(4.34,6.62,1.86)),.45,1.74);
   diffuseColor.rgb*=mix(.944,veins10,.61)*(.964+.19*tone10)*vec3(1.13,1.068,.99);
   diffuseColor.rgb+=vec3(.0068,.0027,.0019);
  `).replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   roughnessFactor=clamp(.146+.586*packed10.b+.037*tone10,.192,.524);
  `).replace('#include <normal_fragment_maps>',`
   #include <normal_fragment_maps>
   vec3 t10=dFdx(-vViewPosition),b10=dFdy(-vViewPosition);
   vec2 dx10=dFdx(uv10),dy10=dFdy(uv10);
   vec3 s10=cross(b10,normal),q10=cross(normal,t10);
   vec3 u10=s10*dx10.x+q10*dy10.x,v10=s10*dx10.y+q10*dy10.y;
   float l10=inversesqrt(max(1.e-14,max(dot(u10,u10),dot(v10,v10))));
   normal=normalize(normal+((packed10.r-.5)*u10+(packed10.g-.5)*v10)*l10*1.26);
  `)
 }
 return m
}
export function cloth10(tx,color,scale=1){
 const f=tx.f.clone(),n=tx.fP.clone()
 for(const t of [f,n]){t.repeat.set(5*scale,2*scale);t.needsUpdate=true}
 const m=new T.MeshStandardMaterial({map:f,normalMap:n,normalScale:new T.Vector2(.439,.439),color,side:T.DoubleSide,roughness:.894})
 m.customProgramCacheKey=()=> 'linen-10'
 m.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>',`
    #include <roughnessmap_fragment>
    roughnessFactor=.33+.631*texture2D(normalMap,vNormalMapUv).b;`)
 }
 return m
}
function relief(paths,w,h,depth,curve=0){
 const tops=new Map(),bounds=new T.Box2()
 for(const [id,parent,points] of paths)if(parent<0){
  const v=points.map(([x,y])=>new T.Vector2(x,-y))
  for(const c of v)bounds.expandByPoint(c)
  tops.set(id,new T.Shape(v))
 }
 for(const [,parent,points] of paths)if(parent>=0&&tops.has(parent))
  tops.get(parent).holes.push(new T.Path(points.map(([x,y])=>new T.Vector2(x,-y))))
 const g=new T.ExtrudeGeometry([...tops.values()],{depth:3,bevelEnabled:true,bevelThickness:.72,bevelSize:.594,bevelSegments:1,curveSegments:2})
 const s=bounds.getSize(new T.Vector2())
 g.center();g.scale(w/s.x,h/s.y,depth/4.45)
 if(curve){
  const p=g.attributes.position
  for(let i=0;i<p.count;i++){
   let x=p.getX(i),y=p.getY(i)
   p.setZ(i,p.getZ(i)-(x*x+y*y*.692)/(2*curve))
  }
  g.computeVertexNormals()
 }
 return g.rotateX(half)
}
export function fittings10(tx,geo,surfaces,spun){
 const contact=new T.ShaderMaterial({
  transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
  vertexShader:'varying vec2 coord10; void main(){ coord10=uv-.5; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }',
  fragmentShader:'varying vec2 coord10; void main(){float a=1.-smoothstep(.235,.5,length(coord10));gl_FragColor=vec4(.012,.005,.002,.53*a*a);}'
 })
 surfaces.ao=contact;geo.foot=new T.PlaneGeometry(1,1)
 const native=new T.MeshStandardMaterial({roughness:.187,metalness:.094,side:T.DoubleSide})
 const shell=new T.MeshStandardMaterial({roughness:.442,side:T.DoubleSide})
 shell.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   float wobble=3.*sin(67.*vRind.x)+2.*sin(127.*vRind.x+3.*vRind.y)+1.31*sin(vRind.x*247.+vRind.y*11.);
   float fibre=sin(vRind.x*811.+wobble+sin(vRind.y*9.)+2.53*sin(37.*vRind.x));
   float ring=sin(127.*vRind.x+1.2*sin(12.1*vRind.y));
   diffuseColor.rgb*=.806+.031*fibre+.032*ring+.053*sin(31.*vRind.x+7.*vRind.y)+.047*sin(wobble*.53+vRind.x*1203.);
     float grain10=sin(89.*vRind.x+1.4*sin(8.*vRind.y))*sin(133.*vRind.x+7.*vRind.y);
     float knots10=pow(max(0.,grain10),6.);
     diffuseColor.rgb*=.963+.041*grain10-.31*knots10+.061*sin(14.*vRind.x+8.*vRind.y);
  `)
  s.fragmentShader='varying vec2 vRind;\n'+s.fragmentShader
  s.vertexShader='varying vec2 vRind;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vRind=uv;')
 }
 const polished=new T.MeshStandardMaterial({roughness:.205,metalness:.162,side:T.DoubleSide})
 Object.assign(surfaces,{china:native,husk:shell,finish:polished,linen:cloth10(tx,0xffe6b2,.36)})
 Object.assign(geo,{
  reliefL:relief(tx.relief[0],.191,2.994,.023),
  reliefR:relief(tx.relief[1],.182,2.984,.023),
  emblem:relief(tx.relief[2],.101,.109,.004,.158),
  ivorySprig:relief(tx.relief[3],.143,1.313,.008),
  drawerInlay:relief(tx.relief[4],1.892,.203,.006),
  stripInlay:relief(tx.relief[5],2.731,.068,.005),
  centreInlay:relief(tx.relief[6],.812,.421,.006),
  sideInlay:relief(tx.relief[7],.252,.511,.006),
  coconut:spun([[0,0],[.081,0],[.093,.01],[.112,.044],[.139,.088],[.153,.153],[.15,.194],[.142,.227],[.122,.253],[0,.253]],40),
  lid:spun([[0,.255],[.122,.255],[.108,.276],[.086,.298],[.053,.315],[.026,.326],[0,.324]],40),
  cup:spun([[.037,0],[.044,.006],[.042,.021],[.034,.055],[.029,.064],[.024,.071],[.023,.078],[.019,.078],[.017,.074],[0,.073]],28),
  dish:spun([[0,0],[.059,0],[.062,.008],[.086,.015],[.106,.027],[.112,.035],[.111,.039],[.102,.035],[.087,.025],[.069,.017],[0,.015]],44),
  circle:new T.TorusGeometry(1,.035,5,30),
  halo:new T.TorusGeometry(1,.078,6,26),
  burner:spun([[.4,-.5],[.42,-.441],[.29,-.384],[.276,-.283],[.428,-.218],[.49,-.082],[.475,.138],[.422,.216],[.33,.24],[.373,.284],[.397,.374],[.359,.405],[.156,.46],[0,.46]],20),
  helmet:spun([[0,0],[.201,0],[.2,.016],[.155,.043],[.136,.06],[.13,.089],[.107,.13],[.063,.16],[.028,.168],[0,.173]],32),
  brassFinial:spun([[0,-.5],[.367,-.5],[.442,-.391],[.342,-.286],[.264,-.125],[.376,-.05],[.364,.148],[.216,.202],[.186,.357],[.086,.455],[0,.5]],16)
 })
}
function ware({B,beam}){
 const x=-.107,y=2.248,z=.832
 B(x,y,z+.001,.36,.334,1,0xffffff,'ao','foot')
 B(x,y,z,1,1,1,0xd9b58a,'husk','coconut')
 B(x,y,z,1,1,1,0xe6c096,'husk','lid')
 B(x,y-.157,z+.141,1,1,1,0xb53e25,'p','emblem')
 B(x,y,z+.253,.122,.122,.044,0x64462c,'w','circle')
 B(x+.126,y,z+.252,.021,.044,.036,0x8f7257,'b')
 for(let i=0;i<3;i++)for(const k of [-1,1])B(x+.133,y+k*.018,z+.228+i*.019,.006,.007,.007,0x685437,'b','knob')
   B(x+.138,y,z+.253,.018,.018,.039,brassColor,'b','rod',0,half)
 const u=.193,r=2.244
 B(u,r,z+.001,.286,.264,1,0xffffff,'ao','foot')
 B(u,r,z,1,1,1,porcelain,'china','dish')
 for(const [rad,h] of [[.106,.036],[.092,.029],[.065,.018]])B(u,r,z+h,rad,rad,.031,cobalt,'china','circle')
 for(const [dx,dy] of [[-.031,-.034],[.052,-.006],[-.024,.05]]){
  const a=dx+u,b=dy+r,c=z+.018
  B(a,b,c,1,1,1,porcelain,'china','cup')
  B(a,b,c+.074,.036,.036,.002,0xa58a6b,'p','rod')
    for(const [rad,h] of [[.044,.009],[.028,.065],[.038,.041]])B(a,b,c+h,rad,rad,.036,cobalt,'china','circle')
  for(let j=0;j<7;j++){
   let dir=j*tau/7
   const dx=Math.sin(dir),dy=Math.cos(dir)
   B(a+.037*dx,b+.037*dy,c+.037,.007,.008,.026,cobalt,'china','knob',.31)
   B(a+.036*dx+.005*dy,b+.036*dy-.005*dx,c+.042,.011,.009,.012,cobalt,'china','knob')
   B(a+.032*dx,b+.032*dy,c+.057,.004,.005,.004,cobalt,'china','knob')
     B(a+.041*dx,b+.041*dy,c+.018,.004,.006,.011,cobalt,'china','knob')
  }
 }
}
const brassColor=0xbe9556
export function historic10(api){
 const {B,beam,frame,set,raised}=api
 set()
 ware(api)
 for(const k of pair){
  const x=k*1.965
  for(const y of [1.299,3.867]){
   B(x,y,1.931,.276,.063,3.321,ebony)
   frame(x,y-.041,1.931,.271,3.295,.007,.013,bronze,'b')
   B(x,y-.052,1.929,1,1,1,0xe0b874,'b',k<0?'reliefL':'reliefR')
  }
  B(k*1.346,7.083,1.741,.239,.083,3.219,ebony)
  frame(k*1.346,7.033,1.741,.224,3.193,.007,.012,0xc7ab76,'b')
  B(k*1.346,7.019,1.336,1,1,1,0xe7cf99,'b','ivorySprig')
  const sx=k*.714
  B(sx,6.437,1.454,.204,.204,.663,bronze,'b','bal')
  B(sx,6.437,1.133,.426,.39,1,0xffffff,'ao','foot')
  for(const [h,r] of [[1.135,.119],[1.174,.09],[1.455,.153],[1.777,.086]]){
   B(sx,6.437,h,r*2,r*2,.029,bronze,'b','rod')
   B(sx,6.437,h+.019,r,r,.121,gold,'b','circle')
  }
  // Two openwork diagonal rails and inset turned spindles on each bench.
  B(k*1.576,3.74,1.068,.065,2.18,.049,wood)
  for(let j=0;j<8;j++)B(k*1.576,2.712+j*.293,1.005,.038,.037,.156,rose)
  for(const y of [2.706,4.757]){
   B(k*1.318,y,.785,.552,.053,.052,ebony)
   for(let j=0;j<7;j++)B(k*(1.084+j*.079),y-.039,.759,.053,.053,.347,wood,'w','bal')
  }
 }
 // Dark wood altar cabinet with the central bronze vessel and the twin tall stands.
 B(0,7.151,1.804,12.245,.045,3.535,ebony)
 B(0,6.469,.549,1.972,.807,1.065,ebony)
 B(0,6.454,1.099,2.029,.864,.066,wood)
 B(0,6.454,1.045,2.05,.878,.031,0x715038)
 raised(0,6.014,.426,1.065,.771,wood)
 frame(0,5.947,.43,.902,.683,.017,.028,ebony)
 for(let i=-2;i<=2;i++){
  const u=i*.37
  raised(u,6.007,.936,Math.abs(i)===1?.307:.401,.192,ebony)
  frame(u,5.955,.936,Math.abs(i)===1?.241:.327,.143,.008,.011,0x906538,'b')
 }
 B(0,5.946,.948,1,1,1,gold,'b','drawerInlay')
 B(0,5.926,.547,1,1,1,gold,'b','centreInlay')
 for(const k of pair){
  const x=k*.752
  raised(x,6.021,.669,.326,.241,ebony)
  raised(x,6.021,.316,.326,.419,ebony)
  frame(x,5.966,.668,.231,.173,.009,.011,bronze,'b')
  frame(x,5.966,.311,.227,.351,.009,.011,bronze,'b')
  B(x,5.949,.509,1,1,1,gold,'b','sideInlay')
  B(k*.471,5.943,.457,.023,.028,.651,0x674335)
 }
 B(0,6.473,1.133,.606,.501,1,0xffffff,'ao','foot')
 // Square-footed bronze burner with a stepped lid and a sculpted finial.
 for(const [h,w,d,t,c] of [[1.157,.36,.253,.043,0x79522a],[1.201,.326,.223,.047,bronze],[1.239,.348,.241,.019,gold],[1.384,.329,.236,.041,bronze],[1.459,.39,.263,.121,0x916336],[1.536,.337,.271,.039,bronze],[1.582,.316,.238,.056,0x8e5e2e],[1.634,.364,.256,.048,gold],[1.671,.294,.203,.044,bronze],[1.715,.249,.186,.043,0x71502a]]){
  B(0,6.473,h,w,d,t,c,'b')
 }
 frame(0,6.334,1.459,.196,.097,.011,.022,0xb08342,'b')
 for(let j=-3;j<=3;j++)B(.022*j,6.324,1.459,.016,.011,.043,bronze,'b','box',j%2?.641:-.641)
 for(const k of pair)for(const j of pair){
  B(k*.12,6.473+j*.079,1.308,.082,.076,.142,brassColor,'b','bal')
  B(k*.144,6.473+j*.09,1.178,.071,.068,.098,bronze,'b','knob')
 }
 for(const k of pair){
  B(k*.176,6.47,1.677,.068,.093,.114,bronze,'b','halo',0,half)
  B(k*.212,6.471,1.427,.076,.091,.118,bronze,'b','brassFinial',-k*.319)
  B(k*.197,6.47,1.741,.054,.078,.055,gold,'b','knob')
 }
 B(0,6.473,1.784,.152,.112,.093,bronze,'b','knob')
 for(let j=-5;j<=5;j++)B(j*.024,6.342,1.634,.016,.006,.021,0xa47c43,'b','knob')
 for(let j=0;j<3;j++)B(0,6.345,1.568+j*.014,.276,.013,.007,0xbd8d53,'b')
 for(const k of pair)B(.054*k,6.473,1.751,.032,.065,.061,bronze,'b')
 B(-.078,6.473,1.835,.08,.084,.089,0x93673b,'b','knob')
 B(-.106,6.47,1.823,.055,.062,.047,bronze,'b','knob')
 beam(.051,6.47,1.783,.086,6.47,1.837,.025,bronze,'b','rod')
 B(.083,6.47,1.847,.031,.028,.051,bronze,'b','knob')
 // Dark tabletop, rubbed edges and inset brass diamonds.
 B(0,2.412,.825,2.82,1.031,.013,0x4b3028)
 for(const k of pair)B(0,2.412+k*.486,.832,2.78,.014,.006,0x6d482f)
 B(0,1.848,.772,1,1,1,ivoryColor,'b','stripInlay')
 for(let j=-14;j<=14;j++)B(j*.092,1.843,.706,.014,.011,.014,ivoryColor,'b','box',.785)
 // Small spindle details below the stone basin.
 for(let j=0;j<8;j++){
  const a=j*pi/4
  set(-1.126,-.882,a)
  B(.418,0,.415,.116,.117,.485,0x564f53,'p','bal')
  B(.334,0,.354,.088,.082,.079,0x706771,'p','halo',0,half)
 }
 set()
}
const ivoryColor=0xded2b3

export function bedroom10(api,z0){
 const {B,beam,frame,set,raised}=api
 // Bedside cabinet, inset drawer and the dial beneath a wire bail.
 const x=.149,y=3.315
 B(x,y,z0+.581,.49,.441,.045,rose)
 B(x,y,z0+.104,.443,.405,.042,wood)
 B(x,y,z0+.407,.456,.407,.033,wood)
 for(const k of pair){
  B(x+k*.218,y,z0+.321,.033,.409,.515,wood)
  for(const j of pair)B(x+k*.206,y+j*.179,z0+.086,.039,.046,.151,wood)
 }
 raised(x,3.089,z0+.49,.451,.151,rose)
 B(x,3.026,z0+.49,.041,.037,.041,bronze,'b','knob')
 B(.154,3.34,z0+.604,.268,.237,1,0xffffff,'ao','foot')
 B(-.003,3.205,z0+.604,.164,.101,1,0xffffff,'ao','foot')
 B(-.706,-1.923,z0+.781,.354,.31,1,0xffffff,'ao','foot')
 const u=-.009,v=3.205,z=z0+.696
 B(u,v,z,.148,.148,.066,steel,'b','rod',0,half)
 for(const k of pair)beam(u+k*.035,v,z-.049,u+k*.048,v,z-.092,.012,steel,'b','rod')
 B(u,v,z+.067,.041,.029,.041,steel,'b','halo',0,half)
 B(u,v,z+.086,.015,.015,.014,steel,'b','rod')
 // Curved brim, vent and stitched band of the helmet on the writing shelf.
 B(-.434,.499,z0+.7753,.479,.488,1,0xffffff,'ao','foot')
 for(let j=0;j<3;j++)B(-.434,.499,z0+.843+.005*j,.133-j*.002,.14-j*.002,.039,0x988e75,'p','circle')
 B(-.434,.499,z0+.777,1,1.065,1,0xb4aa8c,'p','helmet')
 B(-.434,.499,z0+.843,.142,.147,.131,0x857b63,'p','circle')
 B(-.434,.499,z0+.953,.04,.04,.018,0x988f78,'p','knob')
 for(const k of pair)B(-.434+k*.062,.599,z0+.893,.012,.012,.012,ebony,'p','knob')
 // Framed translucent shutters in the photograph at 32. The rosettes are solids.
 for(const k of pair){
  const x=-.902+k*.801
  frame(x,.174,z0+1.55,.394,1.314,.03,.063,wood)
  B(x,.161,z0+1.55,.359,.022,1.266,0xaaccc4,'g')
  for(let j=0;j<=5;j++)B(x,.186,z0+.916+j*.254,.361,.041,.021,wood)
  B(x,.18,z0+1.55,.014,.042,1.296,wood)
  for(const k of pair)for(const h of [.984,2.134]){
   B(x+k*.157,.219,z0+h,.049,.012,.012,0xb3986b,'b')
   B(x+k*.175,.219,z0+h,.014,.014,.075,0xa88855,'b','rod')
   B(x+k*.15,.227,z0+h,.005,.004,.005,0x765944,'p','knob')
  }
  for(let j=0;j<5;j++)for(const t of pair)for(let a=0;a<4;a++){
   B(x+.089*t,.205,z0+1.045+j*.254,.118,.004,.11,0xa6cabc,'p','petal',pi/4+a*half)
  }
 }
 frame(-.902,.176,z0+1.622,1.228,1.283,.037,.068,rose)
 for(let n=0;n<25;n++)B(-.902,.178,z0+1.014+n*.046,1.122,.055,.027,0x849886,'p','box',0,-.316)
 const curtain=new T.PlaneGeometry(1,1,62,15),p=curtain.attributes.position
 for(let i=0;i<p.count;i++){
  const s=p.getX(i)+.5,t=p.getY(i)+.5
  p.setXYZ(i,-1.479+1.153*s,.243+.024*Math.sin(17*pi*s+1.1*t)+.027*Math.sin(pi*t),z0+.993+t*.768+.013*Math.sin(s*41)*(.99-t))
 }
 curtain.computeVertexNormals()
 const fabric=cloth10(api.tx,0xcce1ef,.54)
 fabric.transparent=true;fabric.opacity=.827;fabric.depthWrite=false
 const drape=new T.Mesh(curtain,fabric);api.parent.add(drape)
 for(const k of pair)B(-.902+k*.555,.227,z0+1.76,.055,.068,.023,brassColor,'b')
 // Finish headboard and reading card, retaining the placement of the original bed.
 B(-.951,3.523,z0+.753,1.594,.042,.576,rose,'w','soft')
 B(-.951,3.524,z0+1.046,1.593,.052,.042,wood)
 B(-.951,3.517,z0+1.07,1.571,.04,.026,rose)
 B(-.377,2.899,z0+.523,.193,.262,.015,0xe2d1ae,'p')
 B(-.377,2.899,z0+.533,.167,.248,.009,0xf2e9d5,'p')
 for(let j=0;j<8;j++){
  const w=.083+.035*Math.cos(2.3*j)
  B(-.441+w*.5,2.82+j*.013,z0+.538,w,.001,.001,0xb4a38c,'p')
 }
 B(-.377,2.977,z0+.538,.112,.002,.001,0x947558,'p')
 B(-.377,2.955,z0+.538,.132,.001,.001,0xaf987c,'p')
 // Recessed wall lights and ribbed lens.
 for(const y of [-3.61,3.497]){
  const x=y<0?-.928:-.783
  B(x,y,z0+2.408,.381,.096,.126,0x997e4a,'b')
  B(x,y-Math.sign(y)*.057,z0+2.408,.345,.061,.104,0xeadca7,'p')
  for(const k of pair)B(x+k*.182,y,z0+2.408,.024,.142,.144,0xb69866,'b')
 }
 // Detail of the lower pavilion: the laminated table and the protected case.
 B(0,-.961,.949,1.139,4.299,.023,0x915332,'finish')
 for(let j=-2;j<=2;j++)B(.192*j,-.961,.961,.002,4.275,.002,wood)
 B(0,-2.604,.985,1.015,.817,.048,0x633d25)
 B(0,-2.604,1.043,.939,.746,.067,0x807158,'p')
 for(const k of pair){
  B(.478*k,-2.604,1.164,.012,.79,.323,0xffffff,'g')
  B(0,-2.604+k*.386,1.164,.95,.012,.323,0xffffff,'g')
  for(const j of pair)B(.477*k,-2.604+j*.386,1.168,.007,.007,.326,steel,'b')
 }
 B(0,-2.604,1.332,.974,.797,.011,0xd6e2dc,'g')
 // Transparent case, bound papers and the cylindrical object visible in view 15.
 B(0,-2.66,1.126,.328,.26,.088,0x76552e)
 B(0,-2.575,1.173,.138,.208,.142,0x978458,'p')
 B(0,-2.418,1.157,.141,.141,.135,0x463e23,'b','rod',0,half)
 B(0,-2.347,1.157,.058,.058,.053,bronze,'b','halo',0,half)
 for(const k of pair){
  for(let j=0;j<3;j++){
   B(k*.277,-2.64,1.082+.019*j,.168,.207,.016,0xd4c195,'p')
   B(k*.277,-2.64,1.092+.019*j,.171,.21,.004,0x82745b,'p')
  }
 }
 // Two sheets with paperweights and a tiered organizer, view 31.
 for(const x of [-1.359,-1.037]){
  B(x,-2.276,z0+.791,.224,.345,.007,0xc2ab89,'p')
  B(x,-2.276,z0+.798,.21,.322,.005,0xe8dcc6,'p')
  if(x< -1.2)B(x,-2.322,z0+.823,.05,.05,.094,0xd3cabc,'p','rod',half,0)
 }
 for(let j=0;j<4;j++){
  B(-1.123,-1.798-j*.052,z0+.933-j*.033,.287,.015,.142,rose,'w','box',0,-.253)
  B(-1.123,-1.825-j*.052,z0+.928-j*.033,.264,.079,.011,0xcaac83,'p','box',0,.127)
 }
 for(const k of pair)B(-1.123+k*.146,-1.858,z0+.864,.017,.246,.162,wood)
 for(const x of [-1.408,-.965,-.603]){
  raised(x,-2.558,z0+.691,x< -1.2?.526:.337,.121,rose)
  B(x,-2.611,z0+.691,.025,.028,.025,brassColor,'b','knob')
 }
 B(-.886,-2.014,z0+.802,.095,.095,.027,0xf1e8d8,'g','rod')
 B(-.886,-2.014,z0+.817,.05,.05,.027,ivoryColor,'china','circle')
}
export function museum10(api){
 const {B,beam,frame,set}=api
 for(const k of pair){
  const a=k*-.28
  set(k*2.182,-1.207,a)
  const edge=k*.407
  for(const h of [.272,1.145,2.832])for(const j of pair){
   B(edge,-.126,h+j*.048,.016,.013,.016,0xf6db90,'b','knob')
   B(edge,-.132,h+j*.048,.01,.002,.002,wood,'p')
  }
  // Vertical bail on the return leaf, with paired fixing plates (13).
  const side=-k*.401
  B(side,-.133,1.082,.025,.027,.17,0x9a9990,'b','rod')
  for(const j of pair){
   const z=1.082+j*.094
   B(side,-.068,z,.058,.019,.069,0xaea89a,'b')
   B(side,-.098,z,.033,.079,.033,0xbab6aa,'b','rod',0,half)
   B(side,-.131,z,.033,.032,.042,0xb7ad99,'b','knob')
   for(const r of pair)B(side+r*.018,-.08,z,.009,.005,.009,0xe8d8b5,'b','knob')
  }
  for(const dz of [-.071,-.025,.025,.071])B(side,-.133,1.082+dz,.032,.032,.005,0xaaa8a1,'b','rod')
  for(let j=0;j<3;j++)frame(0,-.087-j*.003,1.145,.717-j*.049,.305-j*.027,.015,.018,j===0?wood:rose)
  // Interlocking right-angle ornament. Pairs of light and dark strips form the bevel.
  for(const t of pair)for(const j of pair){
   for(const r of [-1,1]){
    const col=r===-1?0x602b1c:0xa45739
    const cy=1.142+r*.0026
    beam(t*.188,-.099,cy+j*.113,t*.069,-.099,cy,.005,col)
    beam(t*.188,-.099,cy,t*.069,-.099,cy+j*.113,.005,col)
    B(t*.223,-.099,cy+j*.078,.082,.006,.004,col)
    B(t*.239+r*.003,-.099,cy+j*.094,.005,.007,.033,col)
    beam(t*.061,-.099,cy,t*.003,-.099,cy+j*.056,.005,col)
   }
  }  set()
 }
}
