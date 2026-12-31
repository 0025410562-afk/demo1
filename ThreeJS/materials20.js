import * as T from 'three'
import {radiance20} from './measured20.js'

// Interior only. The gallery looks down +X. Cube data is stored in camera axes.
// Mean radiances come from the six 360VR faces, with a soft roll-up for bright doors.
function probe(){
 const bytes=atob(radiance20),faces=[]
 let k=0
 for(let face=0;face<6;face++){
  const data=new Uint8Array(64*64*4)
  for(let i=0;i<data.length;i+=4){
   data[i]=bytes.charCodeAt(k++);data[i+1]=bytes.charCodeAt(k++);data[i+2]=bytes.charCodeAt(k++);data[i+3]=255
  }
  faces.push(new T.DataTexture(data,64,64))
 }
 const tex=new T.CubeTexture(faces)
 tex.name='Gian thờ · ánh cửa, trần và nền'
 tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.needsUpdate=true
 return tex
}

// Periodic hardwood. Pack colour, two surface slopes and pore density in one lookup.
function timber(){
 const w=512,h=256,buf=new Uint8Array(4*w*h),field=new Float32Array(w*h)
 let seed=41899
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const noise=Float32Array.from({length:w*h},()=>rand()-.5)
 const at=(x,y)=>(x&511)+((y&255)<<9)
 function value(u,v,n,m){
  let x=Math.floor(u),y=Math.floor(v),a=u-x,b=v-y
  a=a*a*(3-2*a);b=b*b*(3-2*b)
  const s=(i,j)=>noise[(i&(n-1))+((j&(m-1))<<9)]
  return (1-b)*((1-a)*s(x,y)+a*s(x+1,y))+b*((1-a)*s(x,y+1)+a*s(x+1,y+1))
 }
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=at(x,y),u=x/w,v=y/h
  const bend=value(4*u,2*v,4,2)*.042+value(16*u,4*v,16,4)*.006
  const s=u+bend+value(u*8,v*4,8,4)*.004
  const fibre=value(s*256,v*8,256,8),grain=value(s*32,v*4,32,4),pore=Math.max(0,value(s*512,v*64,512,64)-.192)
  const wave=Math.sin(6.283185*(s*57+grain*.83))
  field[i]=.29*fibre-.93*pore+.039*wave+.07*noise[i]
  buf[4*i]=Math.max(0,Math.min(255,128+grain*118+fibre*106+wave*17-145*pore+23*noise[i]))
  buf[4*i+3]=Math.max(0,Math.min(255,81+510*pore+52*fibre))
 }
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=at(x,y)*4
  buf[i+1]=128+180*(field[at(x-1,y)]-field[at(x+1,y)])
  buf[i+2]=128+180*(field[at(x,y-1)]-field[at(x,y+1)])
 }
 const tex=new T.DataTexture(buf,w,h)
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.generateMipmaps=true
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.anisotropy=4
 tex.needsUpdate=true;tex.name='Thớ gỗ · sơn cánh gián'
 return tex
}

// A continuous diagonal fret, instead of three rectangular photo crops.
// Store the bevel and troughs in tangent normals and the recess shadow in diffuse.
export function fret20(){
 const n=256,pix=new Uint8Array(4*n*n),norm=new Uint8Array(4*n*n)
 const runs=[[0,0,32,0],[0,0,0,32],[16,0,16,10],[16,10,6,10],[6,10,6,5],[6,5,11,5],[22,0,22,21],[22,21,28,21],[28,21,28,16],[22,6,27,6],[27,6,27,11],[0,16,16,16],[16,16,16,26],[16,26,10,26],[10,26,10,21],[5,16,5,27],[22,27,32,27]]
 const mod=u=>(u+48)%32-16
 const height=(u,v)=>{
  let d=100
  for(const [a,b,c,e] of runs){
   const x=Math.max(0,Math.abs(mod(u-(a+c)/2))-Math.abs(a-c)/2)
   const y=Math.max(0,Math.abs(mod(v-(b+e)/2))-Math.abs(b-e)/2)
   d=Math.min(d,x*x+y*y)
  }
  const t=Math.max(0,Math.min(1,(Math.sqrt(d)-.65)/.88))
  return t*t*(3-2*t)
 }
 const field=new Float32Array(n*n),idx=(x,y)=>(x&255)+((y&255)<<8)
 for(let i=0;i<n*n;i++)field[i]=height((i%256)/8,(i>>8)/8)
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const k=idx(i,j),dx=field[idx(i-2,j)]-field[idx(i+2,j)],dy=field[idx(i,j-2)]-field[idx(i,j+2)]
  const s=127/Math.hypot(dx,dy,.52),a=.39+.61*field[k]
  pix.set([255*a,249*a,245*a,255],4*k)
  norm.set([128+dx*s,128+dy*s,128+.52*s,255],4*k)
 }
 function tex(a){
  const t=new T.DataTexture(a,n,n)
  t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;t.anisotropy=6
  t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true
  return t
 }
 const m=new T.MeshStandardMaterial({vertexColors:true,map:tex(pix),normalMap:tex(norm),roughness:.33,normalScale:new T.Vector2(.86,.86)})
 m.name='Hồi văn chéo'
 return m
}

// Wrap only meshes belonging to this room. The bronze, wood and glass base materials
// are shared with the burial canopy, which must keep its own daylight response.
export function lightHall20(groups){
 const cube=probe(),grain=timber(),variants=new Map()
 const kindOf=(m,g)=>{
  const name=m.name
  if(g.name.startsWith('Đền · sen và mây nổi'))return 'hammered'
  if(name.startsWith('Đồng đúc'))return g.name.startsWith('Án thờ · vân')?'timber':'cast'
  if(name.startsWith('Hạc và rùa'))return 'bronze'
  if(name==='Đồng đánh bóng')return g.name.startsWith('Lư hương · bệ')?'pedestal':'brass'
  if(name==='Thủy tinh')return 'glass'
  if(name==='Gỗ án · thớ ngang')return 'altar'
  if(name==='Gỗ sơn'||name==='Hồi văn chéo')return 'timber'
  if(name.startsWith('Men '))return 'glaze'
  if(name==='rank')return 'print'
  if(name==='wing'||name==='lotus'||name==='scroll')return 'foil'
 }
 for(const [g] of groups)if(g.position.x===-6.74)g.traverse(o=>{
  if(!o.isMesh)return
  const src=o.material,kind=kindOf(src,g)
  if(!kind)return
  const id=src.uuid+kind
  if(variants.has(id)){o.material=variants.get(id);return}
  const mat=src.clone()
  variants.set(id,mat);o.material=mat
  const wood=kind==='timber'||kind==='altar',cast=kind==='cast',bird=kind==='bronze'
  const form=cast||bird
  if(kind==='print'){mat.metalness=0;mat.roughness=.26;mat.emissiveIntensity=.465}
  if(kind==='glass'){mat.opacity=.18;mat.forceSinglePass=true}
  if(kind==='glaze'&&mat.map){mat.roughness=.221;mat.emissiveIntensity=.305}
  mat.customProgramCacheKey=()=> 'chinhdien20-'+kind
  mat.onBeforeCompile=(s,r)=>{
   if(form)src.onBeforeCompile.call(src,s,r)
   s.uniforms.cube20={value:cube}
   if(wood)s.uniforms.fibre20={value:grain}
   s.vertexShader='varying vec3 place20;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nplace20=position;')
   s.fragmentShader=`
    uniform samplerCube cube20;
    varying vec3 place20;
    ${wood?'uniform sampler2D fibre20;':''}
    vec3 room20(vec3 r, float m) {
      vec3 a=textureLod(cube20,r.zyx,m).rgb;
      a*=a;
      float l=dot(a,vec3(.25,.66,.09));
      return a*(.72+.36*l+3.4*smoothstep(.58,.97,l));
    }\n`+s.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 n20=inverseTransformDirection(normal,viewMatrix);
     vec3 v20=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
     float fres20=pow(clamp(1.-dot(n20,v20),0.,1.),5.);
     float key20=max(.0,dot(n20,normalize(vec3(-.75,.61,.33))));
     vec3 col20=diffuseColor.rgb;
     vec3 ray20=reflect(-v20,n20);
     ${wood?`
      vec2 top20=vec2(place20.y,place20.x);
      vec2 face20=vec2(place20.x+.843*place20.y,place20.z);
      vec2 st20=mix(face20,top20,step(.78,abs(n20.y)));
      ${kind==='altar'?'st20=vec2(place20.z+.71*place20.y,place20.x);':''}
      vec4 grain20=texture2D(fibre20,st20*vec2(2.1,1.13));
      vec3 tint20=col20*(.749+.49*grain20.r);
      float rr20=1.32+grain20.a*1.81;
      vec3 bump20=normalize(n20+.094*vec3(grain20.g-.5,grain20.b-.5,grain20.g-.5));
      vec3 env20=room20(reflect(-v20,bump20),rr20);
      float cavity20=smoothstep(.004,.035,col20.r);
      outgoingLight=outgoingLight*.46+tint20*(.27+.44*key20+.135*n20.y)
       +env20*(.013+.023*cavity20+.193*fres20)*(.98-.56*grain20.a);
      ${kind==='altar'?`
      // Step riser occlusion and highlights along the rounded nosing.
      float h20=place20.z-.006;
      if(h20<.641){
       float level20=clamp(floor((h20+.001)/.16),0.,4.);
       float reveal20=2.195+.244*level20-place20.y;
       float shade20=smoothstep(0.,.082,max(.0,reveal20));
       float tread20=smoothstep(.92,.994,n20.y);
       float occlusion20=mix(1.,.71+.29*shade20,tread20*step(.5,level20)*step(level20,3.5));
       outgoingLight=(outgoingLight*vec3(1.21,.93,.79)+.016*env20)*occlusion20;
      }else{
       outgoingLight*=vec3(1.1,1.02,.97);
       float ledge20=1.-smoothstep(0.,.067,abs(1.576-place20.z));
       outgoingLight*=1.-.28*ledge20;
      }`:''}

     `:form?`
      float gold20=${bird?'0.':'smoothstep(.125,.41,col20.g)*smoothstep(.067,.23,col20.r-col20.b)'};
      float grime20=clamp(.49+.36*cloud+.285*mid+.17*fine,0.,1.);
      float blur20=mix(1.76,.51,gold20)+1.02*grime20;
      vec3 bump20=normalize(n20+vec3(mid,fine,cloud)*.043);
      vec3 refl20=room20(reflect(-v20,bump20),blur20);
      vec3 tint20=mix(col20,sqrt(col20),.39);
      float cavity20=smoothstep(.014,.12,col20.r);
      vec3 metal20=col20*(.156+.39*key20+.159*n20.y)+
         refl20*(tint20*vec3(1.82,1.72,1.31)+vec3(.064+.29*fres20))*(1.25-.59*grime20)*cavity20;
      outgoingLight=mix(outgoingLight,metal20,${bird?'.78':'.52+.204*gold20'})*${bird?'vec3(.72,.72,.73)':'(1.-.22*gold20)'};
     `:kind==='hammered'?`
      float ridge20=1.-smoothstep(.744,.751,place20.y);
      float dot20=fract(51.913*fract(dot(floor(place20.xz*895.),vec2(.06711,.00584))));
      float tooth20=mix(.97,.76+.41*dot20,1.-smoothstep(.001,.005,length(fwidth(place20.xz))));
      vec3 env20=room20(ray20,3.47-1.89*ridge20);
      vec3 base20=col20*(.236+.395*key20+.21*n20.y);
      outgoingLight=base20*tooth20+env20*(.1+.68*ridge20)*sqrt(col20)+.047*outgoingLight;
     `:kind==='pedestal'?`
      vec3 env20=room20(ray20,2.88);
      outgoingLight=.08*outgoingLight+col20*(.17+.29*key20+.53*env20)+.027*env20;
     `:kind==='brass'?`
      vec3 refl20=room20(ray20,1.21);
      outgoingLight=.129*outgoingLight+col20*(.199+.31*key20+.093*n20.y)
       +refl20*(1.11*mix(col20,sqrt(col20),.23)+.068+.21*fres20);
     `:kind==='glass'?`
      vec3 refl20=room20(ray20,.66);
      float bright20=dot(refl20,vec3(.21,.71,.08));
      outgoingLight=.109*col20+.87*refl20;
      diffuseColor.a=clamp(.075+.39*fres20+.24*bright20,.065,.82);
     `:kind==='foil'?`
      vec3 env20=room20(ray20,2.22);
      outgoingLight=outgoingLight*.81+col20*(.095+.17*key20+.66*env20);
     `:kind==='print'?`
      outgoingLight=.81*outgoingLight+.16*col20+room20(ray20,.97)*(.016+.09*fres20);
     `:`
      vec3 refl20=room20(ray20,1.08);
      outgoingLight=outgoingLight*.47+col20*(.30+.28*key20+.088*n20.y)+refl20*(.092+.27*fres20);
     `}
     #include <opaque_fragment>`)
  }
 })
}
