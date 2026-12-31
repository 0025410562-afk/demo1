import {yard32} from './veranda32.js'
// East garden. Trace 05_5 (roof and paving), 08_1 (bank and bridge), 08_2 (return).
import * as T from 'three'
import { weatheredIron, rails, decking, shoreline, gardenAccents, clipped, farGarden } from './garden27.js'
import {oppositeBank} from './bank28.js'
import trace from './trace26.js'
const {PI,sin,cos,hypot,abs,sqrt}=Math,TAU=PI*2
const v=(x,y,z)=>new T.Vector3(x,y,z)
const radial=(p,a,r,h)=>v(p.x+r*cos(a),p.y+r*sin(a),p.z+h)
function rand(i){return (a=0,b=1)=>a+(b-a)*(i=i*16807%2147483647)/2147483647}
const deckAngle=Math.atan2(.623,.782),cx=10.74,cy=69.52,half=3.36
const height=t=>arch(t,half,.38)
const stone=0xd0cfc4
// Mipmapped scalar field in metres, independent of UV seams. Keep the standard light,
 // shadow and fog chunks, modifying pigment and microsurface only.
function granite(){
 const r=rand(257),n=256,data=new Uint8Array(n*n)
 for(let i=0;i<data.length;i++)data[i]=r(0,256)
 const tex=new T.DataTexture(data,n,n,T.RedFormat)
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.generateMipmaps=true
 tex.minFilter=T.LinearMipMapLinearFilter;tex.magFilter=T.LinearFilter
 tex.colorSpace=T.NoColorSpace;tex.needsUpdate=true
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.81,side:T.DoubleSide})
 m.userData.grit=tex
 m.customProgramCacheKey=()=> 'garden-granite-27'
 m.onBeforeCompile=s=>{
  s.uniforms.grit25={value:tex}
  s.vertexShader='varying vec3 p25;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    p25=position;
    #ifdef USE_INSTANCING
     p25=(instanceMatrix*vec4(p25,1.)).xyz;
    #endif
  `)
  s.fragmentShader='uniform sampler2D grit25; varying vec3 p25;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 st=p25.xy+p25.z*vec2(.62,.86);
    float sand25=texture2D(grit25,st*.73).r-.5;
    float cloud25=texture2D(grit25,st*.026).r-.5;
    float patina25=texture2D(grit25,st*.009).r-.5;
    float fine25=texture2D(grit25,st*.233+vec2(.718,.25)).r-.5;
    float worn25=.66*patina25+.34*cloud25;
    diffuseColor.rgb *= (1.0+.53*sand25+.27*fine25+.2*cloud25+.26*patina25);
    diffuseColor.rgb *= mix(vec3(.83,.752,.637),vec3(1.),smoothstep(-.39,-.073,worn25));
    #ifdef USE_INSTANCING
     // The lower, wet faces of the bank stones darken and reflect more of the sky.
     float dry25=smoothstep(.023,.107,p25.z+.042*cloud25+.017*sand25);
     float growth25=(1.-smoothstep(.044,.147,p25.z))*smoothstep(.10,.304,patina25+.5*fine25);
     diffuseColor.rgb *= mix(vec3(1.),vec3(.47,.59,.28),growth25);
     diffuseColor.rgb*=mix(vec3(.33,.32,.25),vec3(1.),dry25);
    #endif
  `).replace('#include <roughnessmap_fragment>',`
    #include <roughnessmap_fragment>
    roughnessFactor=clamp(roughnessFactor+.21*sand25+.1*patina25,.42,.99);
    #ifdef USE_INSTANCING
     roughnessFactor=mix(.31,roughnessFactor,dry25);
    #endif
  `).replace('#include <normal_fragment_maps>',`
    #include <normal_fragment_maps>
    // Isotropic sand roughness, fading with the normal map's mip levels.
    vec3 grain25=vec3(sand25,fine25,cloud25*.56);
    normal=normalize(normal+.149*(grain25-normal*dot(grain25,normal)));
  `)
 }
 return m
}
function curveStrip(b,path,lo,hi,z,col,gain=1){
 let last
 for(const [x,y,a] of path){
  const row=[lo,hi].map(t=>b.pt(v(x-t*sin(a),y+t*cos(a),z),col,gain))
  if(last)b.quad(last[0],row[0],row[1],last[1])
  last=row
 }
}
// The original approach stopped diagonally across the far end of the deck.
// End the pavement normal to the rail axis, with a bend wider than the kerb.
const approach29=trace.road.slice(0,-12)
{
 const [x0,y0]=approach29.at(-1),radius=1.676
 const axis=Math.atan2(13.37,3.16),sweep=PI-axis
 const X=47.65-radius*sin(sweep),Y=74.8-radius*cos(sweep)
 for(let j=1;j<=12;j++){
  const t=j/12
  approach29.push([x0+(X-x0)*t,y0+(Y+radius-y0)*t*t*(3-2*t),Math.atan2(6*t*(1-t)*(Y+radius-y0),X-x0)])
 }
 for(let j=1;j<=15;j++){
  const a=j*sweep/15
  approach29.push([X+radius*sin(a),Y+radius*cos(a),-a])
 }
}
function paving(b){
 const R=rand(1123),pl=v(6.03,65.66,0)
 // Circular field of staggered grey slabs. Clip each row to the actual circumference.
 const point=(a,r,h)=>radial(pl,a,r,h)
 b.turn(pl.x,pl.y,[[-.06,2.91],[.025,2.91],[.025,0]],96,0x575450)
 for(let j=-6;j<6;j++){
  let a=(j+.5)*.475
  for(let i=-5;i<=5;i++){
   const x=(i+.5*(j&1))*.735
   if(hypot(x,a)>3.27)continue
   const col=[0x92949b,0x86888b,0x959699,0x979698,0x88898e,0xa1a0a1][Math.floor(R(0,6))]
   let last
   for(let k=0;k<=6;k++){
    let y=a-.233+k*.466/6,w=sqrt(Math.max(0,2.85**2-y*y))
    const points=[Math.max(-w,x-.364),Math.min(w,x+.364)]
    if(points[0]>=points[1])continue
    let row=points.map(t=>b.pt(v(pl.x+t,pl.y+y,.036),col))
    if(last)b.quad(last[0],last[1],row[1],row[0])
    last=row
   }
  }
 }
 for(let i=0;i<100;i++){
  const a=i*TAU/100,d=a+TAU/100-.001
  const h=cos(a-deckAngle)>.910||cos(a-PI)>.967||cos(a-2.4)>.963||cos(a-4.17)>.967?.043:.099
  let last
  for(const [r,z]of [[2.94,-.05],[2.94,h-.009],[2.93,h],[2.86,h],[2.85,h-.01],[2.85,.024]]){
   let row=[a,d].map(q=>b.pt(point(q,r,z),stone,.9+.09*sin(23*a)))
   if(last)b.quad(last[0],last[1],row[1],row[0])
   last=row
  }
 }
 for(const road of [approach29,trace.returnWalk]){
 curveStrip(b,road,-1.36,1.36,.021,0x48484c)
 for(let j=1;j<road.length;j++){
  const p=road[j-1],q=road[j]
  for(let k=-2;k<2;k++){
   curveStrip(b,[p.map((t,i)=>t*.993+q[i]*.007),q.map((t,i)=>t*.993+p[i]*.007)],k*.66+.005,k*.66+.655,.032,0x898a90,R(.83,1.19))
  }
 }
 for(let side of [-1,1]){
  // Open only the edge facing the return end of the bridge.
  const spans=side>0&&road===trace.returnWalk?
   [road.filter(p=>p[0]<43.25),road.filter(p=>p[0]>45.34)]:[road]
  for(const span of spans){
   curveStrip(b,span,1.32*side,1.42*side,.052,0xeee9d7)
   const path=span.map(([x,y,a])=>v(x-1.37*side*sin(a),y+1.37*side*cos(a),.003))
   b.stem(path,path.map(()=>.064),8,stone)
  }
 }
 }
}
function slab(b,p,a,w,d,h,col){
 let last
 for(const [z,k,shade]of [[-.065,0,.36],[h-.013,0,.8],[h,.012,1.03]]){
  const u=d/2-k,t=w/2-k
  const row=[[-u,-t+.024],[-u+.02,-t],[u-.03,-t],[u,-t+.026],[u,t-.021],[u-.026,t],[-u+.015,t],[-u,t-.014]].map(([x,y])=>b.pt(v(p.x+x*cos(a)-y*sin(a),p.y+y*cos(a)+x*sin(a),z),col,shade))
  if(last)for(let i=0;i<8;i++)b.quad(last[i],last[(i+1)%8],row[(i+1)%8],row[i])
  last=row
 }
 for(let i=1;i<7;i++)b.tri(last[0],last[i],last[i+1])
}
// Continuous strips keep the side normals aligned across spans, with a hard edge at each bevel.
const longHalf=hypot(3.16,13.37)*.5,longAngle=Math.atan2(13.37,3.16)
const arch=(x,L,rise)=>.064+rise*(1-x*x/(L*L))
function bridge(b,rail,long=false){
 const L=long?longHalf:half,W=long?.943:1.025,rise=long?.514:.38
 const h=x=>arch(x,L,rise),n=long?68:42
 const pos=Array.from({length:n+1},(_,i)=>L*(2*i/n-1))
 if(rail)return rails(b,L,W,h,pos,long)
 function band(y,w,lo,hi,c){
  const l=y-w/2,r=y+w/2
  const profile=[[l,lo,.5],[r,lo,.54],[r,hi-.014,.91],[r-.014,hi,1],[l+.014,hi,1],[l,hi-.014,.91]]
  for(let k=0;k<profile.length;k++){
   let prev
   for(let x of pos){
    const row=[profile[k],profile[(k+1)%profile.length]].map(([Y,Z,g])=>b.pt(v(x,Y,h(x)+Z),c,g))
    if(prev)b.quad(prev[0],prev[1],row[1],row[0])
    prev=row
   }
  }
  for(let x of [-L,L]){
   const cap=profile.map(([Y,Z])=>b.pt(v(x,Y,h(x)+Z),c,.69))
   for(let j=1;j<cap.length-1;j++)b.tri(cap[0],cap[j],cap[j+1])
  }
 }
 band(0,W*2+.14,-.14,0,long?0xb99783:0xcabdb4)
 for(let s of [-1,1]){
  band(W*s,.15,-.146,.068,long?0xba8a77:0xb29b86)
  band((W-.061)*s,.123,-.179,-.146,0x998473)
  band((W-.124)*s,.088,long?-.235:-.364,-.18,long?0x603728:0x354354)
  for(let z of long?[-.252]:[-.382,-.207])band((W-.124)*s,.16,z,z+.029,long?0x824536:0x495362)
 }
 if(!long)decking(b,W,L,h)
 for(let j=1;j<(long?20:9);j++){
  const x=L*(2*j/(long?20:9)-1)
  b.box(x,0,h(x)+.0015,.007,2*W-.15,.002,0x917f74,.0004)
 }
 for(let s of [-1,1]){
  b.box(s*(L-.268),0,-.14,.54,2*W+.146,.32,0x918578)
 }
 if(long){
  b.box(0,0,-.006,.524,1.506,.538,0x968373,.019)
  b.box(0,0,.27,.638,1.943,.056,0x6f5148)
  b.box(0,0,.319,.754,2.044,.073,0x8b4839)
  b.box(0,0,.368,.681,1.531,.064,0x887260)
  b.box(0,0,.411,.557,1.404,.048,0x917666)
 }
}
// One shared blade-and-petal mesh per variety at each viewing distance.
function croton(b,lod){
 const R=rand(2099),p=v(0,0,-.018)
 const n=[12,9,5][lod]
 for(let j=0;j<n;j++){
  const a=j*2.4,r=R(.058,.146),h=R(.304,.496)
  const q=radial(p,a,r,h)
  if(lod!==2)b.stem([p,radial(p,a,r*.27,h*.48),q],[.008,.005,.002],4,0x705236)
  const count=[13,10,7][lod]
  for(let i=0;i<count;i++){
   const t=.18+.82*i/count,yaw=a+2.39*i+R(-.25,.25)
   const start=radial(p,a,r*t*t,h*t)
   const length=R(.047,.079)*(1+.233*lod),width=R(.017,.027)*(1+.364*lod)
   const rise=length*(.34+.68*t),drop=length*(.86-.39*t),roll=R(-.82,.82)
   const gain=R(.67,1.16)*(.43+.77*t)
   const c=[0x81412f,0xac5340,0x9b4638,0x7e3627,0x692c20,0x666832][i%6]
   if(lod)b.blade(start,yaw,length,width*1.12,rise,drop,c,gain,lod===2||i%3!==0,roll)
   else{
    // The vein shares the curved leaf cross-sections. Nothing hovers above the lamina.
    const across=radial(v(0,0,0),yaw+PI/2,cos(roll),sin(roll))
    let prev
    for(const u of [0,.21,.51,.81,1]){
     const span=width*Math.pow(Math.max(0,sin(PI*u)),.72)
     const mid=radial(start,yaw,length*u,rise*u-drop*u*u)
     const row=[-1,0,1].map(w=>{
      const q=mid.clone().addScaledVector(across,span*w)
      q.z+=span*(w===0?.24:.02)
      return b.pt(q,c,gain*(w===0?1.34:.84)*(.57+.52*u))
     })
     if(prev)for(let k=0;k<2;k++){
      if(u===.21)b.tri(prev[0],row[k],row[k+1])
      else if(u===1)b.tri(prev[k],row[0],prev[k+1])
      else b.quad(prev[k],row[k],row[k+1],prev[k+1])
     }
     prev=row
    }
   }
  }
 }
}
// Small clipped yellow-leaved shrubs between the stones and the red hedge in 08_1.
// Place both leaves of a shoot on the same woody stalk at each level.
function edging28(b,lod){
 const R=rand(5223),p=v(0,0,-.008),shoots=[9,7,5][lod]
 for(let j=0;j<shoots;j++){
  const a=j*2.4,r=j===0?0:R(.047,.121),h=.446-.89*r+R(-.066,.034)
  const shoot=t=>radial(p,a,r*t*(1.88-.88*t),h*t)
  if(!lod)b.stem([p,shoot(.45),shoot(1)],[.007,.005,.0016],3,0x876528)
  const pairs=[7,5,3][lod]
  for(let i=0;i<pairs;i++){
   const t=.138+.845*(i+.15)/pairs,u=a+i*1.47+R(-.18,.18)
   const c=t<.34?0x708028:t<.55?0xafad25:i%2?0xdbc82b:0xedce33
   for(let k=0;k<2;k++){
    const len=R(.044,.078)*(1.16-.4*t+.23*lod),w=R(.015,.023)*(1+.6*lod)
    const rise=R(.061,.109)*(.7+.6*t)*(1+.14*lod),dip=rise*(.78-.6*t)
    const light=R(.67,1.16)*(.34+.71*t),roll=R(-.74,.74)
    b.blade(shoot(t),u+k*PI,len,w,rise,dip,c,light,lod>0,roll)
   }
  }
 }
}
function flower(b,lod,type){
 if(type===3)return edging28(b,lod)
 if(type===2)return croton(b,lod)
 const R=rand(type*771+4267),count=[7,4,2][lod]
 for(let i=0;i<count;i++){
  const a=i*2.4+R(-.33,.33),r=R(.028,.175),h=R(.22,.44)
  const base=v(0,0,0),q=radial(base,a,r,h)
  const stalk=t=>radial(base,a,r*t*t,h*t)
  if(!lod)b.stem([base,stalk(.56),q],[.006,.005,.002],3,0x668033)
  for(let k=0;k<[10,6,5][lod];k++){
   let t=.13+k/[13,8,7][lod],u=a+2.4*k
   const c=[0x49712b,0x547624,0x315b1e,0x718c26,0x677829][k%5]
   const len=R(.071,.14)*(1+lod*.33),width=R(.017,.034)*(1+lod*.55)
   if(lod===0)b.oval(stalk(t),u,len,width,R(.057,.142),R(.017,.106),c,t*.71+.39,R(-1.03,1.03))
   else b.blade(stalk(t),u,len,width,R(.057,.142),R(.017,.106),c,t*.71+.39,true,R(-1.03,1.03))
  }
  if(!lod&&i===3)continue
  const col=i%3===0?0xf6b316:0xf6c926
  const size=R(.038,.067)*(1+lod*.39)
  if(!lod){
   for(let k=0;k<10;k++){
    let u=a+k*2.4
    b.blade(q,u,size*(k<6?1:.67),size*.41,size*(k<6?.65:1),size*.23,col,R(.85,1.26),true,sin(u)*.36)
   }
   b.turn(q.x,q.y,[[h+.012,.019],[h+.039,.011],[h+.04,0]],5,0xe79007)
  }else{
   let last
   const mid=b.pt(q,0xf39b0d)
   for(let j=0;j<=8;j++){
    const point=b.pt(radial(q,j*PI/4,size,j%2===0?.015:.042),col,j%2===0?.88:1.15)
    if(j)b.tri(mid,last,point)
    last=point
   }
  }
 }
}
function urn(b){
 // Blue-grey glazed pot with orange panels and pale foot ring, bridge entry in 08_1.
 const rim=0x556075,blue=0x6a8391
 for(let i=0;i<6;i++){
  let a=i*TAU/6
  b.box(.225*cos(a),.225*sin(a),.044,.108,.108,.088,rim)
 }
 b.turn(0,0,[[.081,.263],[.108,.291],[.128,.273],[.161,.277],[.27,.354],[.443,.406],[.475,.424],[.502,.45],[.532,.448],[.544,.397],[.425,.366]],40,blue)
 for(const [z,r]of [[.094,.29],[.149,.282],[.252,.35],[.462,.424],[.515,.453]]){
  b.turn(0,0,[[z-.013,r-.003],[z,r+.004],[z+.012,r]],40,rim)
 }
 for(let j=0;j<10;j++){
  const ang=j*TAU/10
  let prev
  for(let i=-5;i<=5;i++){
   const a=ang+i*.052
   const row=[[.27,.36],[.282,.365],[.432,.41],[.446,.412]].map(([z,r])=>b.pt(v(cos(a)*r,sin(a)*r,z),0xb95231))
   if(prev)for(let k=0;k<3;k++)b.quad(prev[k],row[k],row[k+1],prev[k+1])
   prev=row
  }
  const p=v(.393*cos(ang),.393*sin(ang),.36)
  const mid=b.pt(p,0xe79541)
  let last
  for(let i=0;i<=16;i++){
   const t=i*TAU/16,l=i%2?.058:.039,a=ang+cos(t)*l/.39,z=.36+sin(t)*l,r=.394+(z-.36)*.31
   const edge=b.pt(v(r*cos(a),r*sin(a),z),0xf2c278)
   if(i)b.tri(mid,last,edge)
   last=edge
  }
 }
 b.turn(0,0,[[.468,.389],[.468,0]],32,0x3b2b24)
 const R=rand(251)
 for(let i=0;i<112;i++){
  const a=R(0,TAU),r=R(.092,.37),w=R(.006,.022)
  b.turn(r*cos(a),r*sin(a),[[.467,w],[.47,w*.82],[.47+w*.28,0]],5,i%3?0x473327:0x5c4832)
 }
}
// Secondary twigs with alternating leaf pairs. A dark core holds the colour
// at medium distances, small brighter shoots break up the canopy edge.
function spray28(b,p,r,h,seed,l){
 const R=rand(seed),n=[38,21,10][l]
 for(let j=0;j<n;j++){
  const a=j*2.39996+R(-.42,.42),z=R(-.83,.96),span=r*sqrt(1-z*z)*R(.48,1.07)
  const end=radial(p,a,span,h*z*.85)
  const mid=radial(p,a+.276,span*.45,h*(.055+z*.41))
  const start=mid.clone().lerp(end,.11)
  if(!l)b.stem([p,mid,end],[r*.013,r*.008,.001],3,0x624a34)
  const m=[11,7,5][l],tint=j%5===0?0x6b8b27:j%3?0x437029:0x375f25
  for(let i=0;i<m;i++){
   const t=(i+.36)/m,q=start.clone().lerp(end,t)
   let yaw=a+(i%2?-1:1)*R(.63,1.71)
   const len=R(.135,.314)*r*[1,1.38,1.83][l],w=len*R(.17,.29)
   const k=R(.68,1.1)*(.46+.59*t+.28*z)
   const lift=len*R(.29,.91),drop=len*R(.12,.87),twist=R(-1.24,1.24)
   if(!l&&i>=4)b.oval(q,yaw,len,w,lift,drop,tint,k,twist)
   else b.blade(q,yaw,len,w*(l===2?1.43:1.25),lift,drop,tint,k,l===2||l===1&&i<5,twist)
  }
 }
}
function foliage(b,lod,seed,h,cloud,trim){
 const R=rand(seed),p=v(0,0,-.068),top=v(.042,-.06,h*.946)
 const sway=trim?.018:sin(seed*11)*h*.052
 const trunk=[p,v(sway,.031,h*.23),v(-.031,.023,h*.61),top]
 b.stem(trunk,[h*.032,h*.018,h*.011,.012],9,0x66503b)
 if(!lod)for(let j=0;j<6;j++){
  const a=seed+1.04*j
  b.stem([v(0,0,.14),radial(p,a,h*.065,.034),radial(p,a,h*.109,-.005)],[.036,h*.016,.008],5,0x60462c)
 }
 const count=trim?3:14
 for(let i=0;i<count;i++){
  let a=i*2.4+seed,r=trim?.027:R(.123,.31)*h
  const f=trim?.298+.289*i:.334+.041*i+.029*sin(i*3.41+seed)
  const q=radial(p,a,r,h*f),tip=radial(q,a,.05,h*(trim?.045:.135))
  const t=Math.max(.13,f-(trim?.14:.227))
  const base=t<.23?trunk[0].clone().lerp(trunk[1],t/.23):trunk[1].clone().lerp(trunk[2],Math.min(1,(t-.23)/.38))
  const mid=base.clone().lerp(tip,.56)
  const bend=radial(mid,a+.4,r*.139,-h*.021)
  b.stem([base,base.clone().lerp(bend,.58),bend,bend.clone().lerp(tip,.41),tip],[.027,.022,.017,.012,.006],5,0x604932)
  if(trim)clipped(b,tip,.517-i*.099,.327,seed+53*i,lod)
  else spray28(b,tip,h*R(.198,.29),h*R(.168,.289),seed+53*i,lod)
 }
}
// Bent coconut stems, annular leaf scars and paired, gravity-curved pinnae.
function coconut(b,lod,seed,H,s){
 const R=rand(seed)
 const center=f=>v(s*(-.61*f*f+.27*f)+.027*sin(14*f),.55*f*f+.024*sin(f*8),H*f-.07)
 const count=[68,48,21][lod],n=[21,14,9][lod]
 const U=rand(seed*43),bark=Array.from({length:count},()=>U(-.28,.28))
 let last
 for(let j=0;j<=count;j++){
  let f=(j+(j>0&&j<count?bark[j]:0))/count,w=.117+.035*(1-f)+.105*Math.exp(-f*21)
  const rings=lod===2?[[0,1,.89]]:[[0,.99,.72],[.079,1.041,.78],[.18,1.024,1.06],[.49,1,.94]]
  for(let [u,k,g] of rings){
   const row=[],z=f+u/count,p=center(z)
   for(let i=0;i<n;i++){
    const a=TAU*i/n,r=w*k*(1+.023*sin(5*a+f*2.98)+.016*cos(8*a))
    const dp=.008*sin(3*a+f*12.1)+.012*cos(a+f*5.23)
    row.push(b.pt(radial(p,a,r,dp),j%7===0?0x827464:0x786e59,g*(.94+.116*sin(i*7+j*.96)+.07*cos(3*a+f*3.18))))
   }
   if(last)for(let i=0;i<n;i++)b.quad(last[i],last[(i+1)%n],row[(i+1)%n],row[i])
   last=row
  }
 }
 const crown=center(.995)
 for(let i=0;i<19;i++){
  const a=i*2.39996+seed*.19,r=R(2.55,3.57)*(1-.37*i/18),rise=1.08+.129*i,drop=R(2.39,2.79)
  const side=R(-.59,.59)
  const mid=f=>radial(radial(crown,a,r*f,rise*f-drop*f*f),a+PI/2,side*f*f,0)
  const rachis=Array.from({length:10},(_,j)=>mid(j/9))
  b.stem(rachis,rachis.map((_,j)=>.051-.0054*j),lod?4:7,i<7?0x898032:0x7f9635)
  const n=[40,23,12][lod]
  for(let j=1;j<=n;j++){
   const t=.089+.901*j/n
   for(let sign of [-1,1]){
    const h=t+R(-.006,.006)
    const k=(.155+.634*Math.pow(sin(PI*Math.min(1,h)),.69))*R(.86,1.14)
    b.blade(mid(h),a+sign*(1.19-.61*h+R(-.18,.18)),k,.032*(42/n),k*(.32+.15*sin(j*35)),k*R(.67,1.36),i<6?0x48621e:i<14?0x688526:0x91a63c,R(.64,1.25),lod>0,R(-.4,.42))
   }
  }
 }
 for(let i=0;i<7;i++){
  const p=radial(crown,TAU*i/7,.195,-.162-R(.03,.27))
  b.turn(p.x,p.y,[[p.z-.14,.015],[p.z-.071,.091],[p.z+.03,.102],[p.z+.15,.036]],7,0x857e2a)
 }
}
function verge(b,lod,x0,y0){
 const R=rand(1995)
 for(const [s,bank]of trace.branch.entries()){
  for(let j=1;j<bank.length;j++){
   const [x,y]=bank[j-1],[X,Y]=bank[j],a=Math.atan2(Y-y,X-x)
   const n=Math.ceil(hypot(Y-y,X-x)*[9,4,2][lod])
   for(let k=0;k<n;k++){
    const t=(k+R())/n,d=(s?1:-1)*R(.02,.58),p=v(x+(X-x)*t-sin(a)*d,y+(Y-y)*t+cos(a)*d,-.061)
    if(!s&&p.x>21.1&&p.x<30.75)continue
    if(abs((p.x-46.07)*sin(longAngle)-(p.y-68.115)*cos(longAngle))<1.26)continue
    p.x-=x0;p.y-=y0
    const w=R(.69,1.31)
    for(let i=0;i<[14,9,6][lod];i++)b.blade(p,a+i*2.4,R(.07,.26)*w,.016*(1+lod*.91),R(.136,.42)*w,R(.027,.115),[0x69792b,0x557126,0x679137,0x416b2d][i%4],R(.66,1.19),true,R(-1.21,1.21))
   }
  }
 }
}
export function garden25(add,scatter,plant,solid,grid,cloud,lanternPost){
 const granite25=granite(),iron=weatheredIron(granite25.userData.grit)
 const R=rand(3775),blooms=[[],[],[],[]]
 function paint(x,y,w,d,q,fn){
  if(!grid)return
  const r=hypot(w,d)
  for(let j=Math.floor((y-r)*10);j<=Math.ceil((y+r)*10);j++)for(let i=Math.floor((x-r)*10);i<=Math.ceil((x+r)*10);i++){
   const a=i/10-x,b=j/10-y,u=a*cos(q)+b*sin(q),t=-a*sin(q)+b*cos(q)
   if(abs(u)<=w&&abs(t)<=d)grid[4000*(1840-j)+1840+i]=fn(u,t)
  }
 }
 function obstacle(x,y,w,d=w){paint(x,y,w,d,0,()=>255)}
 add(0,0,0,granite25,paving,1,0,143)
 add(cx,cy,0,granite25,b=>bridge(b,false),1,deckAngle,111)
 add(cx,cy,0,iron,b=>bridge(b,true),1,deckAngle,106)
 // Pave the two approaches first. Where they meet the abutments the deck height wins.
 for(const [x,y,a] of [...approach29,...trace.returnWalk])paint(x,y,.32,1.272,a,()=>3)
 paint(cx,cy,half+.11,1.097,deckAngle,(x,t)=>abs(t)>.956?255:Math.round(height(x)*100))
 const L=longHalf,A=longAngle
 add(46.07,68.115,0,granite25,b=>bridge(b,false,true),1,A,100)
 add(46.07,68.115,0,iron,b=>bridge(b,true,true),1,A,99)
 paint(46.07,68.115,L+.091,1.038,A,(x,t)=>abs(t)>.889?255:Math.round(arch(x,L,.514)*100))
 for(const [i,[x,y]] of [[41.95,62.2],[47.12,61.34]].entries())add(x,y,0,plant,(b,l)=>coconut(b,l,294+i*247,6.53+i*.68,i*2-1))
 add(32,66,0,plant,(b,l)=>verge(b,l,32,66),3,0,65)
 oppositeBank(add)
 obstacle(21,85.87,10.12,9.44)
 function pose(x,y,z,a,w,d,h,g){
  const mat=new T.Matrix4().makeRotationZ(a).scale(v(w,d,h)).setPosition(x,y,z)
  return [mat,g]
 }
 function bush(x,y,t,s=1){
  const k=s*R(.74,1.13)
  blooms[t].push(pose(x,y,-.05,R(0,TAU),k,k,s*R(.73,1.25),R(.67,1.22)))
 }
 const flags=[]
 for(let [j,path] of trace.walks.entries())for(let [i,[x,y,a]]of path.entries()){
  if(hypot(x-6.03,y-65.66)<3.047||flags.some(p=>hypot(p.x-x,p.y-y)<.447))continue
  const offset=R(-.047,.047)
  flags.push({edging:j===4,x:x-offset*sin(a),y:y+offset*cos(a),a:a+R(-.06,.06),w:j===4?R(.674,.864):R(.824,.994),d:j===4?R(.204,.283):R(.263,.342),h:j===4?R(-.008,.004):R(.001,.015)})
 }
 add(0,0,0,granite25,b=>{
  const tones=[0xb9b59d,0xa9aaa4,0xc1bbaf,0x9c9d94,0xb1afa5]
  for(let p of flags)slab(b,p,p.a,p.w,p.d,p.h,(p.edging?[0x8f8c7a,0x8d8f7e,0x9b9485,0x868c81,0x9e9a8d]:tones)[Math.floor(R(0,5))])
 },1,0,131)
 function onPath(x,y,margin){
  return hypot(x-6.03,y-65.66)<2.94+margin||flags.some(p=>hypot(x-p.x,y-p.y)<.52+margin)||approach29.some(([X,Y])=>hypot(x-X,y-Y)<1.39+margin)
 }
 for(let [j,path] of trace.walks.entries())for(let [i,[x,y,a]]of path.entries()){
  for(let s of [-1,1]){
   if(j===2&&s===-1&&i>9&&i<32||j===4&&s!==-1||j===5)continue
   for(let t of [-.15,.105]){
    const r=R(.721,.886)*s,X=x-r*sin(a)+t*cos(a),Y=y+r*cos(a)+t*sin(a)
    if(R()<.033||Y<56.99||onPath(X,Y,.189)||hypot(X-3.96,Y-67.88)<.74)continue
    bush(X,Y,j===4?3:i%2,j===4?1.36:1.09+.141*sin(i*.58))
   }
  }
 }
 // Dense crotons outside the yellow edging at the red sheet-metal roof.
 for(let k=0;k<2;k++)for(let [x,y,a] of trace.walks[4]){
  const t=1.332+.459*k,X=x+t*sin(a),Y=y-t*cos(a)
  if((X<10.28||Y<75.55)&&!onPath(X,Y,.43)&&hypot(X-3.95,Y-91.62)>.67){
   bush(X,Y,2,1.94+R(.23,.71))
   if(k===0)bush(X+.21*cos(a),Y+.21*sin(a),2,1.97+R(.03,.48))
  }
 }
 for(let i=0;i<52;i++){
  const x=11.62+i*.364
  if(i<9&&!onPath(x,75.33,.24))bush(x,75.33,0,1.45)
 }
 // Low trimmed growth wraps the two offsets in the paving, without
 // running through the returns. Use a separate seed from the main garden.
 for(const [i,[x,y]] of [[49.70,-29.90],[55.20,-31.40]].entries()){
  add(x,y,0,plant,(b,l)=>coconut(b,l,650+i*917,6.98-.22*i,1-i*2),3,i*.72,87)
  obstacle(x,y,.243)
 }
 yard32({add,scatter,pose,plant,stone:granite25,hedge:boxwood31,foliage,cloud,grid})
 const frame31=[],r31=rand(15674)
 function edging(x,y,X,Y,h,w){
  const n=Math.ceil(hypot(X-x,Y-y)/.278)
  for(let j=0;j<=n;j++){
   const u=x+(X-x)*j/n,v=y+(Y-y)*j/n
   const dx=r31(-.062,.062),dy=r31(-.062,.062)
   frame31.push(pose(u+dx,v+dy,-.024,r31(0,TAU),w,w,h*r31(.86,1.14),r31(.72,1.27)))
   obstacle(u,v,w*.238)
  }
 }
 for(let s of [-1,1]){
  const y=s<0?23.28:30.76
  edging(21.82,y,23.03,y,1.21,1.17)
  edging(21.87,y+s*.37,23.01,y+s*.37,1.08,1.28)
  if(s>0)edging(23.01,31.38,23.01,32.51,1.28,1.14)
  edging(25.84,s<0?22.74:32.74,27.47,s<0?22.74:32.74,1.21,1.17)
  if(s>0)edging(27.54,32.51,27.54,30.86,1.22,1.15)
  // The lower row is behind the cornice, towards the water.
  edging(20.72,27.01+s*2.44,20.72,27.01+s*4.36,.98,1.24)
  edging(6.98,27.01+s*2.37,6.98,27.01+s*4.28,.76,.91)
 }
 scatter(plant,boxwood31,frame31,3,70)
 shoreline({add,scatter,pose,plant,granite:granite25,onPath})
 farGarden({add,plant,solid,scatter,pose,obstacle,foliage,cloud})
 gardenAccents({add,scatter,pose,plant,solid,obstacle,lanternPost,onPath})
 obstacle(-6.07,64.42,.126)
 for(let [i,rows] of blooms.entries())scatter(plant,(b,l)=>flower(b,l,i),rows,3,62)
 for(let [x,y] of [[6.62,63.18],[15.63,74.45]]){
  add(x,y,.028,solid,lanternPost,2);obstacle(x,y,.157)
 }
 for(let [j,[x,y]]of [[6.45,67.96],[8.35,65.48]].entries()){
  add(x,y,.037,granite25,urn,1)
  add(x,y,.505,plant,(b,l)=>foliage(b,l,551+j,[1.77,1.47][j],cloud,true))
  obstacle(x,y,.425)
 }
 for(let [j,[x,y,h]] of [[-10.21,59.62,2.72],[-11.96,64.61,2.48],[-9.72,68.35,1.55],[-7.31,74.72,2.58],[-2.5,59.38,2.53],[.28,62.37,1.54],[-1.36,70.53,2.37],[.28,67.75,1.82]].entries()){
  add(x,y,0,plant,(b,l)=>foliage(b,l,744+j*61,h,cloud,false))
  obstacle(x,y,.158)
 }
}

// Short, closely pruned sprays at the four returns. Keep the matte,
// shaded interior at low LOD, reserving paired veined leaves for close views.
function boxwood31(b,l){
 const R=rand(62451),base=v(0,0,-.034)
 const count=[104,61,38][l],leaves=[6,5,4][l]
 for(let i=0;i<count;i++){
  const a=2.399965*i+R(-.14,.14),f=(i+.42)/count
  const r=.265*Math.pow(1-f**3,.38)*R(.84,1.02)
  const h=.046+.428*f+R(-.023,.023)
  const tip=radial(base,a,r,h)
  const mid=radial(base,a+.13,r*.76,h*.71)
  if(!l&&i%3===1)b.stem([base,mid,tip],[.007,.004,.0016],4,0x5d5034)
  for(let j=0;j<leaves;j++){
   const t=(j+1)/leaves,p=mid.clone().lerp(tip,t)
   const length=R(.038,.072)*[1,1.38,1.88][l],w=length*R(.261,.423)
   const k=(.4+f*.49+t*.26)*R(.73,1.19)
   const c=[0x89962a,0x658222,0x6f9029,0x94aa31,0x436520,0x5a7e1e][i%6]
   const yaw=a+(j%2?1:-1)*R(.4,1.83),u=R(.13,.79)*length,d=R(.24,.74)*length,roll=R(-1.3,1.3)
   if(!l&&j>=4)b.oval(p,yaw,length,w,u,d,c,k,roll)
   else b.blade(p,yaw,length,w,u,d,c,k,true,roll)
  }
 }
 // Darker older leaves fill the centre and underside.
 for(let i=0;i<[48,29,18][l];i++){
  const p=radial(base,i*2.4,.096,R(.071,.314))
  b.blade(p,i*2.4,.171,.082,.108,.085,0x365216,R(.43,.86),true,R(-1.37,1.37))
 }
}
