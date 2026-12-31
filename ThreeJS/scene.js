import {appendInstance,uploadInstances} from './instances.js'
import {streamInteriors} from './stream.js'
import {crossing31} from './crossing31.js'
import {alignGarden28} from './bank28.js'
import {graveStone18} from './polish18.js'
import {lacquer11} from './lacquer11.js'
import {paperAtlas12} from './gallery12.js'
import * as T from 'three'
import {createSanctuaryModel,templeFloor15} from './shrine15.js'
import {classroom13} from './classroom13.js'
import {architecture9} from './architecture9.js'
import {groves8,prepareGroves} from './arbor8.js'
import {precinct8} from './precinct8.js'
import {finish10} from './details10.js'
import {finishes8} from './materials8.js'
import {waterways8} from './wetlands8.js'
import {contactPass,reflectionPass} from './lighting7.js'
import {pond6} from './pond6.js'
import {atmosphere,meadows} from './weather5.js'
import {courtyard21} from './courtyard21.js'
export const $=s=>document.getElementById(s)
export function step(n,text){window.progress36(24+Math.round(n*.76),text);return new Promise(r=>setTimeout(r,12))}
export async function unpack(str){
 const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(str):Uint8Array.from(atob(str),a=>a.charCodeAt(0))
 const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'))
 return new Response(stream).arrayBuffer()
}
function speckle(type){
 const c=document.createElement('canvas');c.width=c.height=512
 const ctx=c.getContext('2d');let px=ctx.createImageData(512,512)
 let seed=737
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let y=0;y<512;y++)for(let x=0;x<512;x++){
  const i=(x+y*512)*4,h=(x+64*(Math.floor(y/64)%2))%128
  let g=(type==='water'?204:224)+rand()*29
  if(type==='slate'){
   g-=23*Math.sin(22.34*Math.floor(y/64)+1.254*Math.floor((x+64*(Math.floor(y/64)%2))/128))**2
   if(h<1.7||y%64<1.7)g*=.64
  }else if(type==='water')g+=14*Math.cos(x*.123+y*.245)+15*Math.sin(.02454*x+.04909*y)
  else g-=rand()*41
  px.data[i]=px.data[i+1]=px.data[i+2]=g;px.data[i+3]=255
 }
 ctx.putImageData(px,0,0)
 return new T.CanvasTexture(c)
}
export async function build(){
 const renderer=new T.WebGLRenderer({canvas:$('world'),antialias:true,powerPreference:'high-performance',alpha:false})
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.055
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false
 const scene=new T.Scene,camera=new T.PerspectiveCamera(58,1,.045,430)
 scene.background=new T.Color(0xadd4e5);scene.fog=new T.FogExp2(0xd0e0de,.0081)
 const terrain=new T.Group;terrain.rotation.x=-Math.PI/2;scene.add(terrain)
 const hemi=new T.HemisphereLight(0xc7ddfa,0xc4b298,1.24)
 const sun=new T.DirectionalLight(0xffebcd,3.18);sun.position.set(24,44,19);sun.castShadow=true
 scene.add(hemi,sun,sun.target)
 const sky=atmosphere(scene)
 await step(8,'Đang nạp ánh sáng và bề mặt…')
 // Start independent image decoders and inflate streams together. Defer
 // dependent work until the required buffer is ready; release each base64 string.
 const lighting=finish10(renderer,scene,unpack)
 const decode=key=>{const task=unpack(LC[key]);LC[key]=null;return task}
 const [shadeBytes,gridBytes]=await Promise.all([decode('shade'),decode('grid')])
 const shade=new T.DataTexture(new Uint8Array(shadeBytes),4000,3200,T.RedFormat)
 const groveData=prepareGroves(unpack)
 const surfaces=finishes8(renderer,shade,unpack,lighting)
 const data=Promise.all([decode('data'),decode('lawn'),decode('occlusion'),decode('sen6'),unpack(SITE8.lotus),paperAtlas12()])
 SITE8.lotus=null
 const shadow=sun.shadow;Object.assign(shadow.camera,{left:-34,right:34,top:34,bottom:-34,near:.25,far:135})
 shadow.camera.updateProjectionMatrix();shadow.bias=-.00024;shadow.normalBias=.027;shadow.mapSize.set(2048,2048);shadow.radius=2
 const grid=new Uint8Array(gridBytes)
 // 05_5 shows a single spreading fan, not two coconut palms crossing the side walk.
 const oldPalms=(x,y)=>Math.hypot(x-49.7,y+29.9)<.06||Math.hypot(x-55.2,y+31.4)<.06||Math.hypot(x+48.91,y-58.035)<.05||Math.hypot(x+58.8,y-57.2)<.05
 LC.trees=LC.trees.filter(([x,y,,,id])=>{
  if(id!==12||!oldPalms(x,y))return true
  const r=Math.round((184-y)*10),s=Math.round((184+x)*10)
  for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++){
   const k=4000*(r+j)+s+i
   if(grid[k]===255)grid[k]=0
  }
  return false
 })
 await step(18,'Đang dựng đường đi và sân…')
 const [binary,lawn,occlusion,senBytes,lotus,pages]=await data
 // Data-URL images also decode asynchronously. The loading barrier follows the
 // current batch even when the loader is idle between geometry chunks.
 let decoded=Promise.resolve(),resolveBatch
 const manager=new T.LoadingManager()
 manager.onStart=()=>{decoded=new Promise(done=>{resolveBatch=done})}
 manager.onLoad=()=>resolveBatch()
 const textures={},mats={},loader=new T.TextureLoader(manager)
 shade.generateMipmaps=true;shade.magFilter=T.LinearFilter;shade.minFilter=T.LinearMipmapLinearFilter;shade.needsUpdate=true
 const groundSampler={value:shade}
 await step(23,'Đang nạp vật liệu gỗ, đá và thảm thực vật…')
 const [pbr,tx10]=await Promise.all([surfaces,lighting])
 const water8=waterways8(renderer,scene,camera,sky,sun,hemi,shade,pbr.tex.cN)
 const mask=new Uint8Array(lawn)
 const edge=new T.DataTexture(mask,4000,3200,T.RedFormat)
 edge.magFilter=T.LinearFilter;edge.minFilter=T.LinearFilter;edge.needsUpdate=true
 const existing12=new Set([...scene.children,...terrain.children])
 const grassDraw=meadows(scene,mask,shade)
 const groundEdge={value:edge}
 const occ=new T.Data3DTexture(new Uint8Array(occlusion),192,192,224)
 occ.format=T.RedFormat;occ.magFilter=T.LinearFilter;occ.minFilter=T.LinearFilter;occ.unpackAlignment=1;occ.needsUpdate=true
 const occlusionVolume={value:occ}
 const detailMap={value:loader.load(VL.plaza3)}
 detailMap.value.wrapS=detailMap.value.wrapT=T.MirroredRepeatWrapping
 
 const stoneMicro={value:speckle('grain')};stoneMicro.value.wrapS=stoneMicro.value.wrapT=T.RepeatWrapping
 const lut=new T.Vector2(1/400,1/320)
 const macros=new Set(['grass','slate','pavement','water'])
 function texture(tag){
  if(textures[tag])return textures[tag]
  let tex=tag==='slate'?loader.load(VL.gardenpath):tag==='grass'?loader.load(VL.lawn3):macros.has(tag)?speckle(tag):loader.load(VL[tag])
  tex.wrapS=tex.wrapT=macros.has(tag)?T.RepeatWrapping:T.MirroredRepeatWrapping
  if(['slate','grass'].includes(tag))tex.wrapS=tex.wrapT=T.MirroredRepeatWrapping
  tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());tex.colorSpace=T.SRGBColorSpace;textures[tag]=tex
  return tex
 }
 function material(tag,fol,sculpt=false){
  let id=sculpt?'sculpt':tag+(fol?'b':'')
  if(mats[id])return mats[id]
  const o={vertexColors:true,flatShading:true,side:T.DoubleSide,roughness:.833,metalness:0}
  const trim=['glass5','bulb5','alloy5','timber5'].includes(tag)
  if(tag==='glass5'){
   const g=new T.MeshPhysicalMaterial({color:0xb3dbdc,transparent:true,opacity:.108,roughness:.117,metalness:.15,depthWrite:false,side:T.DoubleSide})
   g.forceSinglePass=true;return mats[id]=g
  }
  if(tag==='bulb5')return mats[id]=new T.MeshBasicMaterial({color:0xfff5da,side:T.DoubleSide,toneMapped:false})
  if(tag==='alloy5'){o.metalness=.591;o.roughness=.292}
  if(tag==='timber5'){o.roughness=.492}
  if(tag&&!trim){o.map=texture(tag);if(tag==='water'){o.roughness=.23;o.metalness=.251;o.color=0xb6efe9}}
  let m=new T.MeshStandardMaterial(o)
  if(sculpt){m.flatShading=false;m.roughness=.554;m.emissive.setRGB(.009,.005,.003)}
  if(tag==='grass')m.color.setRGB(3.92,3.93,3.72)
  if(tag==='slate'){m.color.setRGB(3.85,4.017,4.095);m.roughness=.651}
  if(['slate','gardenpath','paleSt','granito','woodfloor','ceramic','gallery','datnung','woodpanel','wood','tiles','floor'].includes(tag)){
   m.bumpMap=o.map;m.bumpScale=(tag==='tiles'?.116:tag==='slate'?.055:.031)
   m.roughness=['granito','woodfloor','ceramic'].includes(tag)?.261:['woodpanel','floor','gallery'].includes(tag)?.446:tag==='tiles'?.683:.787
  }
  if(tag==='pavement'){m.color.setRGB(.413,.443,.475);m.bumpMap=o.map;m.bumpScale=.019;m.roughness=.943}
  if(tag&&!trim&&!macros.has(tag)){m.emissiveMap=o.map;m.emissive.setRGB(.18,.18,.18)}
  if(tag.startsWith('inlay')){m.emissive.setRGB(.813,.768,.706);m.color.setRGB(.47,.46,.45);m.roughness=.83}
  if(['granito','woodpanel','woodfloor','gallery','datnung'].includes(tag))m.emissive.setRGB(.208,.215,.223)
  if(fol){
   m.color.setRGB(.923,.979,.912)
   m.customProgramCacheKey=()=>'canopyTrunk'
   m.onBeforeCompile=s=>{
    s.uniforms.barkAtlas={value:pbr.tex.t}
    s.vertexShader='varying vec3 grove;\\n'.replace('\\n','\n')+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
     grove=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;`)
    s.fragmentShader='varying vec3 grove; uniform sampler2D barkAtlas;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    if(diffuseColor.r>diffuseColor.g*1.04){
     vec2 v=vec2(grove.x*.883+grove.z*.696,grove.y);
     vec3 grain=texture2D(barkAtlas,v*vec2(1.473,.474)).rgb;
     float bark=clamp(dot(grain,vec3(.26,.51,.23)),.015,.441);
     vec3 base=mix(diffuseColor.rgb,vec3(.177,.141,.103),.52);
     diffuseColor.rgb=base*vec3(.872,.968,.972)*(.147+2.62*bark)*(.461+.61*smoothstep(.035,1.17,grove.y));
    }else{
     diffuseColor.rgb*=vec3(.864,.953,.873)*(.834+.255*smoothstep(.84,7.,grove.y));
    }`)
   }
   m.roughness=.945;mats[id]=m;return m
  }
  m.onBeforeCompile=shader=>{
   shader.uniforms.grassEdge=groundEdge;shader.uniforms.worldShadow=groundSampler;shader.uniforms.grit=stoneMicro;shader.uniforms.interiorAO=occlusionVolume;shader.uniforms.groundPhoto=detailMap
   shader.vertexShader='varying vec3 atWorld;\n'+shader.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
   vec4 shadowP=vec4(transformed,1.0);
   #ifdef USE_INSTANCING
   shadowP=instanceMatrix*shadowP;
   #endif
   atWorld=(modelMatrix*shadowP).xyz;`)
   shader.fragmentShader='varying vec3 atWorld; uniform sampler2D grassEdge;uniform sampler2D worldShadow;uniform sampler2D grit; uniform highp sampler3D interiorAO;uniform sampler2D groundPhoto;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    float sh=texture2D(worldShadow,(atWorld.xz+184.)*vec2(.0025,.003125)).r;
    float influence=1.-smoothstep(.32,2.32,atWorld.y);
    float grains=texture2D(grit,(atWorld.xz+vec2(.353,.515)*atWorld.y)*.598).g;
    float moss=texture2D(grit,atWorld.xz*.00714).g;
    ${tag==='timber5'||tag==='woodpanel'||tag==='woodfloor'||tag==='wood'?`
     vec2 uv5=vec2(atWorld.x+atWorld.z*.869,atWorld.y+atWorld.z*.144);
     float grain5=texture2D(grit,uv5*vec2(.153,.0089)).r;
     float figure5=sin(uv5.x*134.+14.*grain5+sin(uv5.y*3.4)*1.72);
     float g5=(grain5-.72)*.354+figure5*.033;
     diffuseColor.rgb*=vec3(.963,.947,.911)+g5*vec3(1.,1.14,1.22);
    `:''}
    ${['grass','slate','pavement','paleSt','granito','ceramic','tiles','water','gallery','datnung'].includes(tag)?`
     float tileAge=texture2D(grit,atWorld.xz*.0258+vec2(.127,.22)).r;
     float pits=texture2D(grit,(atWorld.xz+atWorld.y*.71)*1.034).g;
     diffuseColor.rgb*=.587+.219*tileAge+.319*pits;
    `:''}
    ${tag==='grass'?`
     float verge=texture2D(grassEdge,(atWorld.xz+184.)*vec2(.0025,.003125)).r;
     float variation=texture2D(grit,atWorld.xz*.0121).g;
     float tufts=texture2D(grit,atWorld.xz*.1881).r;
     float bank=smoothstep(.53,.827,verge+.215*(tufts-.71));
     diffuseColor.rgb=mix(vec3(.194,.151,.076)*(.52+tufts*.57),diffuseColor.rgb,bank)*(.84+.324*tufts);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.052,.093,.018),.396);
     diffuseColor.rgb*=.56+smoothstep(.46,.89,tufts)*.632;
     diffuseColor.rgb*=mix(vec3(.663,.69,.534),vec3(1.04,1.124,.963),smoothstep(.405,.853,variation));
    `:''}
    float stain=mix(.86,1.1,clamp(5.*moss-3.72,0.,1.));
    diffuseColor.rgb*=.808+grains*.256;
    if(atWorld.y<.12){
     float patches=texture2D(grit,atWorld.xz*.042).g;
     diffuseColor.rgb*=mix(vec3(.72,.767,.644),vec3(1.172,1.119,1.067),smoothstep(.38,.963,patches));
    }
    if(atWorld.y<.095)diffuseColor.rgb*=stain;
    ${tag==='slate'||tag==='pavement'||tag==='paleSt'?`
     float distEdge=texture2D(grassEdge,(atWorld.xz+184.)*vec2(.0025,.003125)).r;
     float edgeRough=texture2D(grit,atWorld.xz*.124+vec2(.76,.24)).g;
     float weather=smoothstep(.242,.51,distEdge+(edgeRough-.686)*.158);
     diffuseColor.rgb*=mix(vec3(1.),vec3(.638,.653,.503),weather);
     vec2 seams=atWorld.xz*vec2(3.19,3.22);
     vec2 sd=abs(fract(seams)-.5);
     float joint=smoothstep(.479,.499,max(sd.x,sd.y));
     float fade5=1.-smoothstep(2.3,9.,distance(cameraPosition,atWorld));
     diffuseColor.rgb*=1.-joint*.139*fade5;
    `:''}
    if(sh<.94 && atWorld.y<1.4){
     float flecks=texture2D(grit,atWorld.xz*.043).r;
     float rustle=texture2D(grit,atWorld.xz*.023+vec2(.306,.231)).r;
     sh=mix(sh,clamp(sh*(.48+.891*smoothstep(.423,.932,flecks*.49+rustle*.51)),.115,1.),.712);
    }
    float aisle=1.-smoothstep(12.36,13.45,max(abs(atWorld.x+89.45),abs(atWorld.z+52.07)));
    vec2 pos=atWorld.xz;
    float warm=pow(.5+.5*cos((pos.x+77.9)*2.14),3.)*pow(.5+.5*cos((pos.y+52.07)*1.109),2.);
    float pool=pow(.5+.5*cos(pos.y*2.76+.43),4.)*exp(-.48*abs(atWorld.y-2.15));
    diffuseColor.rgb*=mix(vec3(1.),vec3(.72,.614,.513)+vec3(1.183,.973,.781)*warm+vec3(.91,.668,.492)*pool,aisle);
    influence*=1.-.62*aisle;
    vec3 area31=cross(dFdx(atWorld),dFdy(atWorld));
    vec3 aoNormal=area31*inversesqrt(max(1.e-18,dot(area31,area31)));
    vec3 zone=vec3(0.);float room=-1.;float cell=.103;
    if(abs(pos.x+6.74)<7.5&&abs(pos.y+43.53)<7.5){zone=vec3((pos+vec2(6.74,43.53))/15.,atWorld.y/7.);room=0.;cell=.085;}
    else if(abs(pos.x+21.15)<8.24&&abs(pos.y-9.56)<8.24){zone=vec3((pos+vec2(21.15,-9.56))/16.5,atWorld.y/6.);room=1.;cell=.093;}
    else if(abs(pos.x-60.39)<10.&&abs(pos.y-21.79)<10.){zone=vec3((pos-vec2(60.39,21.79))/20.,atWorld.y/6.);room=2.;cell=.107;}
    else if(abs(pos.x+89.45)<15.&&abs(pos.y+52.07)<15.){zone=vec3((pos+vec2(89.45,52.07))/30.,atWorld.y/6.);room=3.;cell=.157;}
    if(room>-.1&&zone.z<.966){
     vec3 coord=vec3(.5+zone.x,.5-zone.y,zone.z)+vec3(aoNormal.x,-aoNormal.z,aoNormal.y)*vec3(.0076,.0076,.023);
     float occ=texture(interiorAO,vec3(coord.xy,(clamp(coord.z,.012,.987)+room)*.25)).r;
     float radial=1.-smoothstep(.46,.5,max(abs(zone.x),abs(zone.y)));
     diffuseColor.rgb*=1.-.831*radial*occ;
     if(room==3.&&atWorld.y<4.994){
      float wall12=smoothstep(4.91,5.5,abs(pos.y+52.07)) * smoothstep(77.05,78.45,-pos.x);
      float amber12=.5+.5*cos((pos.x+77.9)*2.14);
      float base12=smoothstep(.78,1.01,atWorld.y);
      float spot12=pow(amber12,3.)*smoothstep(.65,1.72,atWorld.y);
      float pillar12=1.-smoothstep(.24,.91,abs(abs(pos.y+52.07)-5.09));
      diffuseColor.rgb*=mix(vec3(1.),vec3(.698,.633,.55)+vec3(.63,.43,.21)*spot12+.194*base12,wall12);
      diffuseColor.rgb*=1.-.39*pillar12*(1.-base12);
     }
     if(room==2.)diffuseColor.rgb*=vec3(1.23,1.106,.983);
     if(room==1.)diffuseColor.rgb*=vec3(.925,1.051,1.116);
    }
    if(atWorld.y<.10 && atWorld.y>.01 && pos.x < -18.0 && pos.x > -46.0 && pos.y < -77.2 && pos.y>-106.0){
      vec3 tile=texture2D(groundPhoto,vec2(atWorld.x*.085,atWorld.z*.197)).rgb;
      diffuseColor.rgb*=.273+tile*tile*2.16;
    }
    if(diffuseColor.r>.176 && diffuseColor.r>diffuseColor.g*1.386 && diffuseColor.g>diffuseColor.b*2.02){
     float glint=pow(clamp(dot(aoNormal,normalize(normalize(cameraPosition-atWorld)+vec3(.521,.817,.22))),0.,1.),19.);
     diffuseColor.rgb*=.811+.49*pow(max(0.,1.-abs(aoNormal.y)),3.)+1.683*glint;
    }
    if(atWorld.y<.095 && sh<.97)sh=pow(clamp(sh,0.,1.),1.29);
    diffuseColor.rgb*=mix(1.,sh*(.84+.215*grains),influence);
    if(atWorld.y<.51 && distance(atWorld.xz,vec2(100.74,37.23))<4.65){
      if(atWorld.y>.044){
       float sand=texture2D(grit,vec2(atWorld.x+atWorld.y*.65,atWorld.z-atWorld.y)*.73).g;
       diffuseColor.rgb*=vec3(.627,.569,.506)*(.412+.656*sand+.21*grains);
      }else if(abs(atWorld.y-.037)<.0015){
       diffuseColor.rgb*=.593+.359*grains;
      }
    }
    vec2 gpos=abs(pos+vec2(53.77,44.21));
    ${tag==='water'?`
     float wave5=texture2D(grit,vMapUv*vec2(.483,1.211)).r;
     float fac5=pow(1.-abs(normalize(cameraPosition-atWorld).y),3.);
     diffuseColor.rgb=mix(vec3(.028,.088,.062),vec3(.156,.29,.294)*(.65+wave5*.463),fac5);
    `:''}
    if((gpos.x<3.87 && gpos.y<9.52 && abs(atWorld.y-.324)<.02)||(aisle>.84&&abs(atWorld.y-.828)<.02)){
     float value=dot(diffuseColor.rgb,vec3(.299,.587,.114));
     diffuseColor.rgb=mix(diffuseColor.rgb,value*vec3(1.28,1.15,.87)*1.46,.913);
    }
    if(gpos.x<3.87&&gpos.y<9.52&&atWorld.y<3.641){
     float g=smoothstep(.0,.71,length(fract((pos+vec2(53.77,44.21))/vec2(1.34,1.427)+.5)-.5));
     diffuseColor.rgb*=(1.61-.58*g)*vec3(1.26,1.194,1.09);
    }
    ${tag==='alloy5'?`
     vec3 reflected=reflect(normalize(atWorld-cameraPosition),aoNormal);
     float band=.25+.83*pow(max(0.,1.-abs(reflected.y-.32)),7.)+.63*pow(max(0.,1.-abs(reflected.y+.54)),12.);
     diffuseColor.rgb*=1.25+band;
    `:''}
    if(room==0. && abs(zone.x)<.174 && atWorld.y<4.35)diffuseColor.rgb*=vec3(1.526,1.34,1.19);
    ${sculpt?`
     vec3 N=normalize(inverseTransformDirection(vNormal,viewMatrix));
     float facing=max(dot(N,normalize(cameraPosition-atWorld)),0.);
     float bounce=.079+.054*(1.-abs(N.y))+.086*facing;
     float keyLight=max(0.,dot(N,normalize(vec3(.8,1.,.45))));
     diffuseColor.rgb+=vColor.rgb*vec3(1.,.842,.673)*(bounce+keyLight*.424);
     if(room==0.)diffuseColor.rgb+=vColor.rgb*2.1;
     if(room==2.)diffuseColor.rgb+=vColor.rgb*vec3(.815,.699,.62)*(.51+.76*facing);
     if(vColor.r>.612&&room==3.)diffuseColor.rgb*=.764;
     if(room==3.){
       float fill=.52+.37*max(0.,dot(N,normalize(vec3(1.,.281,.57))));
       diffuseColor.rgb+=vColor.rgb*vec3(.728,.643,.578)*fill;
     }
    `:''}

    `)
  }
  const shade5=m.onBeforeCompile
  m.onBeforeCompile=s=>{
   shade5(s)
   s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    ${tag==='water'?`
      float fr5=pow(1.-abs(normalize(cameraPosition-atWorld).y),4.);
      vec3 reflection=mix(vec3(.031,.092,.076),vec3(.319,.451,.471),fr5*.69);
      totalEmissiveRadiance+=reflection*(.291+.543*texture2D(grit,vMapUv*vec2(.492,1.482)).r);
    `:''}
    vec2 loc5=abs(atWorld.xz+vec2(53.77,44.21));
    if(loc5.x<3.87&&loc5.y<9.52&&abs(atWorld.y-.324)<.023){
      totalEmissiveRadiance=vec3(.118,.109,.082);
      vec2 grid5=(atWorld.xz+vec2(53.77,44.21))/vec2(1.34,1.427);
      vec2 mirror5=fract(grid5*.681+.29)-.5;
      totalEmissiveRadiance+=vec3(.185,.172,.129)*exp(-91.*dot(mirror5,mirror5));
    }
    ${sculpt?`if(abs(atWorld.x+89.45)<2.1 && abs(atWorld.z+52.07)<4.9 && atWorld.y>1.2){
      vec3 nStatue=normalize(inverseTransformDirection(vNormal,viewMatrix));
      totalEmissiveRadiance+=vColor.rgb*vec3(1.,.86,.669)*(.516+1.092*max(dot(nStatue,normalize(vec3(.49,.84,.132))),0.));
    }
    if(abs(atWorld.x+4.96)<.36&&abs(abs(atWorld.z+43.53)-2.013)<.56){
      vec3 nBronze=normalize(inverseTransformDirection(vNormal,viewMatrix));
      vec3 dBronze=reflect(normalize(atWorld-cameraPosition),nBronze);
      totalEmissiveRadiance+=vec3(.16,.108,.073)*(.31+.43*nBronze.y+pow(max(.0,1.-abs(dBronze.y-.23)),12.)+pow(1.-abs(dBronze.z),12.));
    }
    if(abs(atWorld.x+2.77)<.66&&abs(atWorld.z+43.53)<.644&&atWorld.y>3.256){
      vec3 ns=normalize(inverseTransformDirection(vNormal,viewMatrix));
      totalEmissiveRadiance+=vColor.rgb*(.318+.596*max(0.,dot(ns,vec3(-.611,.67,.412))));
    }`:''}
   `)
  }
  m.customProgramCacheKey=()=>tag==='water'?'canal':['pavement','slate','paleSt'].includes(tag)?'roads':sculpt?'volume':tag==='alloy5'?'gold':tag==='grass'?'lawn':['woodpanel','woodfloor','wood','timber5'].includes(tag)?'woodgrain':['slate','pavement','paleSt','granito','ceramic','tiles','water','gallery','datnung'].includes(tag)?'tilegrain':'terrain'
  mats[id]=m;return m
 }
 const sen=pond6(terrain,JSON.parse(new TextDecoder().decode(senBytes)),stoneMicro.value,texture('grass'),shade,new Int16Array(lotus))
 const precinct=precinct8(scene,loader,sen,pbr,grid,mask)
 tx10.lacquer=lacquer11(renderer,scene,camera,sky,sun,hemi,tx10)
 tx10.pages12=pages
 const outdoor12=[...scene.children,...terrain.children].filter(o=>!existing12.has(o))
 const buildings=architecture9(terrain,tx10)
 const show15=createSanctuaryModel(terrain,pbr)
 let show13=()=>{}
 const checkZone=streamInteriors(show15.prepare,async()=>{
  const exhibits=new T.Group()
  show13=await classroom13(exhibits,unpack)
  terrain.add(exhibits)
  exhibits.updateMatrixWorld(true)
 })
 const granite15=templeFloor15(renderer,scene,camera,sun,hemi)
 const polish=graveStone18(renderer,scene,camera,sun,hemi)
 const post=contactPass(renderer,scene,camera,LC.rooms)
 const lakeMirror=reflectionPass(renderer,scene,camera,sky,sun,hemi,sen.mirror)
 let stat=[],arr=[],clock=0
 for(const [start,len,type,tex,uv,poses,l] of LC.meta){
  if((type==='tree'&&l!==12)||type==='Lòng tán'||type==='Lá rời')continue
  const view=new Float32Array(binary,start,len/4),stride=uv?6:4
  const n=view.length/stride,sculpt=tex==='sculpt'||tex==='visage'
  const normalBytes=sculpt?new Int8Array(binary,start,len):null,smooth=sculpt?new Int8Array(n*3):null
  const packed=new Uint8Array(binary,start,len),v=new Float32Array(n*3),rgb=new Uint8Array(n*3),u=(!sculpt&&(uv||tex))?new Float32Array(n*2):null
  const scale=tex==='grass'?.457:tex==='slate'?.144:tex==='water'?.121:.635
  for(let i=0,j=0,f=0;i<n;i++,j+=stride,f+=3){
   v[f]=view[j];v[f+1]=view[j+1];v[f+2]=view[j+2]+(tex==='sand8'?.038:0)
   const k=4*j+12
   for(let ll=0;ll<3;ll++){let ch=packed[k+ll];rgb[f+ll]=Math.round(ch*ch/255)}
   if(sculpt)for(let cc=0;cc<3;cc++)smooth[f+cc]=normalBytes[k+4+cc]
   if(u){u[i*2]=uv?view[j+4]:view[j]*scale;u[i*2+1]=uv?view[j+5]:view[j+1]*scale}
  }
  const geo=new T.BufferGeometry;geo.setAttribute('position',new T.BufferAttribute(v,3));geo.setAttribute('color',new T.BufferAttribute(rgb,3,true))
  if(u)geo.setAttribute('uv',new T.BufferAttribute(u,2))
  if(sculpt)geo.setAttribute('normal',new T.BufferAttribute(smooth,3,true))
  const mat=tex==='water'?water8.water:tex.endsWith('8')&&!VL[tex]?pbr.native(tex):pbr.tune(tex.endsWith('6')&&!VL[tex]?sen.surface(tex):material(sculpt?'':tex,!!poses,sculpt),tex)
  if(!poses){
   if(tex==='glass5')continue // All seven physical covers now use the Fresnel glass in gallery12.
   const o=new T.Mesh(geo,mat)
   if(['beam8','timber5','wood','woodpanel','woodfloor','roof8','tiles','lime8'].includes(tex))o.layers.enable(7)
   if(['ivory6','aqua6','cap6','metal6','plaque6','disk6'].includes(tex))o.layers.enable(6)
   o.receiveShadow=true;o.castShadow=type==='solid'&&!['grass','slate','water','pavement','glass5','bulb5','pond6','sod6'].includes(tex)
   geo.computeBoundingSphere();const h=geo.boundingSphere
   if(tex==='granito'&&Math.abs(h.center.x+6.74)<7.1&&Math.abs(h.center.y-43.53)<7.1)o.material=granite15.finish(mat)
   if(sculpt&&Math.abs(h.center.x+6.74)<6.1&&Math.abs(h.center.y-43.53)<6.1)o.layers.enable(9)
   geo.computeBoundingBox()
   const box=geo.boundingBox
   polish.bind(o,tex,box)
   o.userData.outside12=box.max.z<.72||box.min.z>5.68||box.min.x> -75.44||box.max.x< -103.8||box.max.y<38.32||box.min.y>65.85
   o.matrixAutoUpdate=false;terrain.add(o)
   stat.push([o,h.center.x,-h.center.y,h.radius,type==='roof'?4:(Math.abs(h.center.x+83.32)<2.33&&Math.abs(h.center.y-52.06)<2.45&&h.radius<4.9)?5:sculpt?3:type==='fine'?1:type==='micro'?2:0])
  }else{
   const matrices=poses.filter(a=>l!==12||!oldPalms(a[12],a[13])).map(a=>new T.Matrix4().fromArray(a))
   const layers=[]
   function layer(geometry,dist,shadow){
    let o=new T.InstancedMesh(geometry,mat,matrices.length)
    o.instanceMatrix.setUsage(T.DynamicDrawUsage)
    o.frustumCulled=false;o.layers.enable(7);o.castShadow=shadow;o.receiveShadow=true;o.matrixAutoUpdate=false;o.count=0
    terrain.add(o);layers.push([o,dist])
   }
   const isTree=type==='tree'
   if(isTree&&l!==12){
    let keep=[]
    for(let j=0;j<n;j+=3){
     let f=j*3
     if(rgb[f]>rgb[f+1]||(l>=13&&j%9===0))keep.push(j,j+1,j+2)
    }
    geo.setIndex(keep)
   }
   if(type==='Lá rời'){
    // Full modeled sprays within reach, sparse paired leaf triangles beyond.
    layer(geo,3.6,true)
    const keep=[],sparse=new T.BufferGeometry
    for(let j=0;j+5<n;j+=54)keep.push(j,j+1,j+2,j+3,j+4,j+5)
    sparse.attributes=geo.attributes;sparse.setIndex(keep);layer(sparse,10,false)
   }else layer(geo,isTree?(l===12?15:9.5):4.8,true)
   if(type==='Lòng tán'){
    const g=new T.IcosahedronGeometry(.617,1)
    const pa=g.attributes.position
    const color=new Uint8Array(pa.count*3)
    for(let i=0;i<pa.count;i++){
     let x=pa.getX(i),y=pa.getY(i),z=pa.getZ(i)
     let amp=1+.072*Math.cos(18*x+7*y-11*z)
     pa.setXYZ(i,x*amp,y*amp,z*amp)
     const a0=.543+.277*z+.153*Math.sin(32*x-16*y)
     for(let j=0;j<3;j++)color[i*3+j]=Math.min(255,rgb[j]*1.546*a0)
    }
    g.setAttribute('color',new T.BufferAttribute(color,3,true))
    layer(g,85,false)
   }
   if(isTree){
    // progressively discard tiny leaf faces, keeping trunks and large leaves
    let idx=[]
    for(let i=0;i<n;i+=3){
     const j=3*i,ax=v[j+3]-v[j],ay=v[j+4]-v[j+1],az=v[j+5]-v[j+2]
     const bx=v[j+6]-v[j],by=v[j+7]-v[j+1],bz=v[j+8]-v[j+2]
     let ar=(ay*bz-az*by)**2+(az*bx-ax*bz)**2+(ax*by-ay*bx)**2
     if(rgb[j]>rgb[j+1]||l===12||(l>=13&&i%27===0))idx.push(i,i+1,i+2)
    }
    const lo=new T.BufferGeometry;lo.attributes=geo.attributes;lo.setIndex(idx);layer(lo,36,false)
   }
   arr.push({matrices,layers})
  }
  if(performance.now()-clock>107){await step(28+Math.floor(start/binary.byteLength*48),'Đang ghép từng khu vực…');clock=performance.now()}
 }
 // Use the corresponding full-tree render beyond the 3D range.
 const atlas=loader.load(VL.atlas);atlas.colorSpace=T.SRGBColorSpace
 atlas.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy())
 const farMat=new T.MeshBasicMaterial({color:0xabbab6,map:atlas,alphaTest:.31,side:T.DoubleSide})
 // Only atlas slot 12 has a live far billboard. The other trees use groves8.
 const palms=LC.trees.filter(t=>t[4]===12)
 const boards=[12].map(i=>{
  const geo=new T.PlaneGeometry(1.38,1.38)
  const uv=geo.attributes.uv
  for(let j=0;j<4;j++)uv.setXY(j,(i%4+uv.getX(j)*.992+.004)*.25,((i>>2)+uv.getY(j)*.992+.004)*.25)
  const o=new T.InstancedMesh(geo,farMat,palms.length)
  o.instanceMatrix.setUsage(T.DynamicDrawUsage);o.matrixAutoUpdate=false
  o.frustumCulled=false;o.layers.enable(7);o.count=0;scene.add(o);return o
 })
 const farMatrix=new T.Matrix4,farScale=new T.Vector3,farCol=new T.Color
 await step(78,'Đang ráp thân, cành và tán lá…')
 const fixed12=new Set([...scene.children,...terrain.children])
 alignGarden28(LC,grid,shade.image.data);shade.needsUpdate=true
 const groves=groves8(scene,terrain,await groveData)
 const yard=courtyard21(terrain,LC,mask,grid)
 crossing31(terrain,grid)
 const exterior12=outdoor12.concat([...scene.children,...terrain.children].filter(o=>!fixed12.has(o)))
 let closed12=false,wasVisible12=[]
 const door15=[[-12.61,-43.53,1.968,.46],[-6.74,-49.46,1.193,.41],[-6.74,-37.60,1.193,.41]].map(([x,z,w,d],i)=>
  new T.Box3(new T.Vector3(x-(i?w:d),.82,z-(i?d:w)),new T.Vector3(x+(i?w:d),i?3.91:4.75,z+(i?d:w))))
 // A player looking through either circular grille can see the courtyard.
 for(const z of [-47.82,-39.29])door15.push(new T.Box3(new T.Vector3(-11.60,2.25,z-.6),new T.Vector3(-10.43,3.48,z+.6)))
 const spots=new T.Vector3(0,999,0),fwd=new T.Vector3,fr=new T.Frustum,pm=new T.Matrix4
 let fastDraws=0,shadowsAuto=false
 let quality=1,perfScale=1,lastScaleAt=0,lastPos=new T.Vector3(),slow=0
 function size(){
  renderer.setPixelRatio(Math.min(quality===2?Math.max(devicePixelRatio,1.21):devicePixelRatio,perfScale*Math.sqrt([480000,1280000,2700000][quality]/(innerWidth*innerHeight))))
  renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
 }
 function qualityMode(q){
  quality=q;perfScale=1;slow=0;fastDraws=0;shadowsAuto=false;size();sun.castShadow=q===2;renderer.shadowMap.needsUpdate=true;spots.y=999
  scene.fog.near=[7.5,12.5,16][q];scene.fog.far=[66,88,102][q]
 }
 qualityMode(1);addEventListener('resize',size)
 // The world and the Z-up terrain root never move. Avoid forcing every
 // descendant's world transform to be rebuilt on each reflection and main pass.
 scene.updateMatrixWorld(true)
 scene.matrixAutoUpdate=terrain.matrixAutoUpdate=false
 function draw(player,inside,frameMs){
  const waiting=checkZone(camera.position,quality)
  if(waiting)return waiting.then(()=>draw(player,inside))
  if(frameMs>0&&lastPos.distanceToSquared(player)>.00005){
   // Isolated short frames after shader stalls do not imply spare GPU time.
   if(frameMs>=29&&fastDraws>0)fastDraws=Math.max(0,fastDraws-(frameMs>40?2:1))
   if(quality===1&&!shadowsAuto&&frameMs<29&&++fastDraws>24){
    shadowsAuto=true;sun.castShadow=true;renderer.shadowMap.needsUpdate=true
   }
   if(quality===1&&shadowsAuto&&slow>=8){
    fastDraws=-265;shadowsAuto=false;sun.castShadow=false
   }
   // A slow stretch after a long fast run must not take another 100 frames to recover.
   slow=frameMs>40?Math.min(25,Math.max(0,slow)+1):frameMs<28?Math.max(-90,Math.min(0,slow)-1):Math.trunc(slow*.78)
   if((slow>(quality===2?14:10)||slow< -75)&&performance.now()>lastScaleAt+1600){
    const factor=slow>0?.84:1.067;slow=0;lastScaleAt=performance.now();const next=Math.min(1,Math.max(quality===2?.782:.625,perfScale*factor));if(next!==perfScale){perfScale=next;size()}
   }
  }
  lastPos.copy(player)
  const x=player.x,z=player.z
  show13(camera,quality);show15(camera,quality)
  sky.position.copy(camera.position)
  // Gallery wings have uninterrupted exterior walls. Test the eye as well as the
  // player, so a third-person camera in the entrance still sees the garden.
  const galleryDepth=-camera.position.x-76.15,lateral=Math.abs(camera.position.z+52.06)
  let shrineClosed=false
  if(inside&&inside[1]===11&&Math.abs(camera.position.x+6.74)<5.25&&Math.abs(camera.position.z+43.53)<5.25){
   camera.updateMatrixWorld()
   fr.setFromProjectionMatrix(pm.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
   shrineClosed=!door15.some(box=>fr.intersectsBox(box))
  }
  const enclosed=shrineClosed||!!(inside&&inside[1]>=17&&inside[1]<=29&&camera.position.y<5.25&&
    galleryDepth>1.4&&galleryDepth<26.56&&lateral<13.22&&
    (galleryDepth>9.21||lateral>5.34&&galleryDepth<8.72))
  if(closed12!==enclosed){
   closed12=enclosed
   if(enclosed){
    wasVisible12=exterior12.map(o=>o.visible)
    for(const obj of exterior12)obj.visible=false
   }else{
    exterior12.forEach((o,i)=>o.visible=wasVisible12[i])
   }
   camera.far=enclosed?32:430;camera.updateProjectionMatrix()
   renderer.shadowMap.needsUpdate=true;spots.y=999
  }
  if(spots.distanceToSquared(player)>(enclosed?400:quality===1?12:4.5)){
   sun.target.position.set(x,0,z);sun.position.set(x+24,44,z+19)
   spots.copy(player);renderer.shadowMap.needsUpdate=true
  }
  camera.getWorldDirection(fwd)
  const q=[.619,.937,1.212][quality]
  const cabin=inside&&inside[1]!==15
  const range=cabin?.546*q:q
  const dome=cabin&&inside[1]>=16&&inside[1]<=29
  const radius=dome?23:cabin?42:91
  const foliageRange=(dome?.257*q:range)*Math.max(.787,perfScale)
  for(let i=0;i<stat.length;i++){
   let [o,X,Y,r,f]=stat[i];let d=(x-X)**2+(z-Y)**2
   o.visible=d<((f===1?16.1:f===2?7.3:f===3?(camera.fov<30?21:12.8):f===4?16.9:f===5?47:radius)*q+r)**2
   if(enclosed){
    // Keep the shell. Do not rasterize exhibits across both opaque gallery partitions.
    const xx=Math.abs(X+(shrineClosed?6.74:89.46)),zz=Math.abs(Y+(shrineClosed?43.53:52.07))
    if(xx>13.66+r||zz>13.56+r||(!shrineClosed&&(f===4||o.userData.outside12)))o.visible=false
    if(f>=1&&f<=3&&d>(r+(quality===0?6.6:quality===1?8.45:10.25))**2)o.visible=false
    if(f===2&&d>(r+[3.9,5.9,7.5][quality])**2)o.visible=false
   }
   if(f)o.castShadow=quality>0&&f===1&&d<(r+10.2)**2
  }
  granite15.update(perfScale>.862?quality:0)
  polish.update(perfScale>.862?quality:0)
  yard(camera,quality,enclosed)
  if(enclosed){
   for(const o of boards)o.visible=false
   for(const batch of arr)for(const [o] of batch.layers)o.visible=false
   buildings(camera,quality,!shrineClosed)
   return post.render(quality===2||(quality===1&&shadowsAuto&&perfScale>=.925),true)
  }
  for(const o of boards)o.count=0
  for(const [xx,yy,h,w] of palms){
   const dx=xx-x,dz=-yy-z,dd=dx*dx+dz*dz
   if(dd<(35*foliageRange)**2||dd>(dome?1850:22000)||dx*fwd.x+dz*fwd.z<-15)continue
   const o=boards[0]
   farMatrix.makeRotationY(Math.atan2(camera.position.x-xx,camera.position.z+yy)).scale(farScale.set(w,h,1)).setPosition(xx,.55*h-.047,-yy)
   o.setMatrixAt(o.count,farMatrix)
   let t=.97+.105*Math.sin(xx*3.75-yy)
   o.setColorAt(o.count++,farCol.setRGB(t,.973*t,.935*t))
  }
  for(const o of boards)uploadInstances(o)
  const cone=Math.max(.8,Math.tan(camera.fov*Math.PI/360)*camera.aspect+Math.abs(fwd.y)*1.52)
  for(const batch of arr){
   const layers=batch.layers
   for(let [o] of layers)o.count=0
   for(let mat of batch.matrices){
    let m=mat.elements,dx=m[12]-x,dz=-m[13]-z,d=dx*dx+dz*dz
    const forward=dx*fwd.x+dz*fwd.z
    if(forward < -7.7 || Math.abs(dx*fwd.z-dz*fwd.x)>(forward+6.5)*cone+6.5)continue
    for(let i=0;i<layers.length;i++){
     const [o,dist]=layers[i]
     if(d<dist*dist*foliageRange*foliageRange){appendInstance(o,mat);break}
    }
   }
   for(let [o] of layers)uploadInstances(o)
  }
  const water=textures.water
  if(water)water.offset.x=performance.now()*.000013
  scene.fog.near=camera.position.y>12?27:[7.5,12.5,16][quality]
  const onAxis=1-T.MathUtils.smoothstep(Math.abs(x+30.47),4,21)
  scene.fog.far=camera.position.y>12?104:[66,88,104][quality]+onAxis*[0,14,31][quality]
  buildings(camera,quality);groves(camera,fwd,quality,foliageRange,cabin);precinct(camera,quality);sen.update(camera,quality);grassDraw(camera,quality,inside)
  const reflectQ=quality===2?2:quality===1&&perfScale>.76?1:0
  lakeMirror(reflectQ);water8.update(reflectQ);tx10.lacquer.update(reflectQ)
  return post.render(quality===2||(quality===1&&shadowsAuto&&perfScale>=.925))
 }
 await decoded
 return {scene,camera,renderer,grid,draw,qualityMode,limits:post.limits,hdr:post.supported}
}
