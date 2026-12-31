// Clay pantiles laid down the pitch (08_2). All distances are metres.
// The small upper roof projects beyond its eight-sided drum. No panorama textures.
import * as T from 'three'
const {sin,cos,PI,tan,abs,max,min}=Math
const v=(x,y,z)=>new T.Vector3(x,y,z)
const hip=PI/8,wedge=tan(hip),yaw=-PI/600
const floorZ=6.561,outer=7.912,neck=1.098,head=1.587,peak=.172
const cream=0xeeeadd,bright=0xf8f6ec,shadow=0xb4b4ac,brown=0x623528
const seed=(a,b,c)=>{const f=Math.sin(353.17*a+110.112*b+94.15*c)*12975;return f-Math.floor(f)}
function rotate(b,begin,angle,x=0,y=0){
 const C=cos(angle),S=sin(angle)
 for(let i=begin;i<b.p.length;i+=3){
  const u=b.p[i],w=b.p[i+1]
  b.p[i]=u*C-w*S+x;b.p[i+1]=u*S+w*C+y
 }
}
function baked(){
 const mat=new T.MeshStandardMaterial({roughness:.843,vertexColors:true,side:T.DoubleSide})
 mat.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 clayP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nclayP=position;')
  s.fragmentShader=`varying vec3 clayP;
   float fleck(vec3 a){a=fract(a*.1031);a+=dot(a,a.zxy+31.86);return fract((a.x+a.y)*a.z);}
   float pore(vec3 p){
    vec3 k=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    vec3 x=vec3(1.,0.,0.),y=x.zxy,z=x.yzx;
    return mix(mix(mix(fleck(k),fleck(k+x),f.x),mix(fleck(k+y),fleck(k+y+x),f.x),f.y),
     mix(mix(fleck(k+z),fleck(k+z+x),f.x),mix(fleck(k+z+y),fleck(k+z+x+y),f.x),f.y),f.z);
   }
   `+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    float coarse=pore(clayP*2.9);
    float pits=pore(clayP*29.2);
    float firing=.81+.203*coarse+.159*pits;
    firing+=(fleck(floor(clayP*281.))-.5)*.345*(1.-smoothstep(.002,.017,length(fwidth(clayP))));
    diffuseColor.rgb*=firing;
   `)
 }
 return mat
}
function plane(b,v0,v1,v2,v3,color,gain=1){
 const ids=[v0,v1,v2,v3].map(p=>b.pt(p,color,gain))
 b.quad(...ids)
}
function layout(b,side,upper,lod){
 const end=upper?head:outer,start=upper?peak:neck
 const z0=upper?9.234:floorZ,slope=upper?.385:.366
 const z=r=>z0+(end-r)*slope
 const A=side*PI/4
 const begin=b.p.length
 const pitch=upper?.166:.212,rows=upper?8:34
 
 const tile=[0xb9603e,0xc56843,0xc56844,0xba5e3b,0xbb643f,0xbb603c,0xcf734c,0xc66945]
 // The undersheet fills slivers under the mitred end of each row.
 const surface=(r,x,h)=>v(x,r,z(r)+h)
 const half=r=>r*wedge
 const sheet=(dz,col)=>plane(b,surface(start,-half(start),dz),surface(start,half(start),dz),
   surface(end,half(end),dz),surface(end,-half(end),dz),col)
 sheet(-.022,0x663523)
 const off=upper?.081:.147
 sheet(-off,0xeee5cf)
 for(const r of [start,end]){
  const w=half(r)
  plane(b,surface(r,-w,-off),surface(r,-w,-.022),surface(r,w,-.022),surface(r,w,-off),cream)
 }
 const count=Math.ceil(half(end)/pitch)
 for(let k=-count;k<count;k++){
  const lane=seed(k+53,side,4),u0=k*pitch
  const scorched=(side===4||side===5||side===2)&&lane<.23
  const stops=lod===2?[0,.32,.60,.81,1]:[0,.13,.32,.54,.684,.818,.918,1]
  const dh=lod===2?[.026,0,.021,.056,.026]:[.026,.004,0,.004,.04,.058,.053,.026]
  // At distance keep the slope and the profile of the barrel, dropping only
  // the individual overlaps. Column positions do not change between levels.
  const n=lod===2?1:rows
  for(let row=0;row<n;row++){
   const y0=start+row*(end-start)/n,y1=start+(row+1)*(end-start)/n
   if(max(u0,-u0-pitch)>half(y1)-.029)continue
   const gain=(.88+.161*lane)*(.9+.205*seed(k,row+1,side+1))*(scorched&&seed(k+3,row+5,7)>.33?.65:1)
   const col=tile[Math.floor(seed(k+28,row+3,side+2)*tile.length)]
   const bottom=[],top=[],lip=[]
   for(let j=0;j<stops.length;j++){
    // Clip the end tile against the diagonal without bending the entire course.
    const x=u0+stops[j]*pitch
    const clamp=r=>min(half(r)-.027,max(-half(r)+.027,x))
    const h=dh[j]*(upper?.78:1)
    const sun=.69+dh[j]*7.1
    const t=n===1?min(end,max(start,(abs(x)+.027)/wedge)):y0
    const p=surface(y1,clamp(y1),h+.019)
    top.push(b.pt(surface(t,clamp(t),h-.009),col,gain*sun*(n===1?.94:.86)))
    bottom.push(b.pt(p,col,gain*sun*1.01))
    lip.push(b.pt(v(p.x,p.y,p.z-.032),col,gain*.42))
    if(j){
     b.quad(top[j-1],top[j],bottom[j],bottom[j-1])
     b.quad(bottom[j-1],bottom[j],lip[j],lip[j-1])
    }
   }
  }
 }
 // Straight white fascia, a narrow drip and a darker underside.
 b.box(0,end-.038,z0-off*.68,2*half(end)-.021,.084,off*.94,cream,.006)
 b.box(0,end-.016,z0-off*1.19,2*half(end)-.032,.058,.03,shadow,.005)
 if(!upper){
  // Dark exposed purlins terminate just behind the plaster fascia.
  for(let j=-9;j<=9;j++){
   const x=j*.326,from=max(6.215,abs(x)/wedge+.18),to=end-.076
   const i=b.p.length
   b.box(x,(to+from)*.5,0,.091,to-from,.143,brown,.008)
   for(let t=i;t<b.p.length;t+=3)b.p[t+2]+=z(b.p[t+1])-off-.063
  }
 }
 rotate(b,begin,A)
}
function ridge(b,upper,side,lod){
 const start=upper?peak:neck,end=upper?head:outer,z0=upper?9.234:floorZ,slope=upper?.385:.366
 const begin=b.p.length
 const top=(y)=>z0+(end-y*cos(hip))*slope
 const width=upper?.076:.142
 const outline=[[-1,-.109],[-1,.047],[-.88,.082],[-.61,.088],[-.49,.117],[.49,.117],[.61,.088],[.88,.082],[1,.047],[1,-.109]]
 let last
 for(const y of [start/cos(hip)-.007,end/cos(hip)+.028]){
  const next=outline.map(([x,h])=>b.pt(v(width*x,y,top(y)+h*(upper?.77:1)),bright,.819+.172*(h+.11)/.23))
  if(last){
   for(let i=0;i<next.length;i++){
    const j=(i+1)%next.length
    b.quad(last[i],next[i],next[j],last[j])
   }
   for(let i=1;i<next.length-1;i++)b.tri(next[0],next[i],next[i+1])
  }
  last=next
 }
 if(!upper){
  const y=end/cos(hip)
  b.box(0,y-.056,z0-.078,.321,.189,.153,cream)
  const foot=b.p.length
  b.box(0,y-.929,0,.29,1.834,.312,0x7a4032,.012)
  for(let t=foot;t<b.p.length;t+=3)b.p[t+2]+=top(b.p[t+1])-.268
  // Short recurved white tips in 08_2.
  const horn=(coords,w)=>{
   b.stem(coords.map(([dy,dz])=>v(0,y+dy,z0+dz)),w,lod?6:10,bright)
  }
  horn([[-.325,.194],[-.202,.224],[-.073,.257],[.013,.312],[.087,.38],[.129,.407]],[.072,.076,.069,.052,.025,.002])
  horn([[-.042,.084],[.04,.134],[.092,.212],[.124,.261],[.174,.287]],[.094,.08,.058,.029,.002])
  horn([[-.156,.216],[-.201,.276],[-.272,.327],[-.417,.338],[-.485,.376]],[.039,.052,.041,.022,.003])
  horn([[-.13,.178],[-.013,.199],[.042,.26],[.019,.319]],[.077,.068,.055,.043])
  if(!lod)for(const k of [-1,1]){
   const arc=Array.from({length:15},(_,j)=>v(k*.061,y-.123+(.093-.005*j)*cos(.369*j),z0+.201+(.093-.005*j)*sin(.369*j)))
   b.stem(arc,arc.map((_,j)=>.019-.0008*j),6,cream)
  }
 }
 rotate(b,begin,side*PI/4-hip)
}
function roofs(b,lod){
 for(let i=0;i<8;i++)for(const top of [false,true]){
  layout(b,i,top,lod)
  ridge(b,top,i,lod)
 }
 // Small visible reveal beneath the cap, and the terminal stone button.
 const first=b.p.length
 b.turn(0,0,[[8.86,1.14],[9.013,1.183],[9.161,1.183],[9.194,1.17]],8,0xb3a091)
 b.turn(0,0,[[9.44,.178],[9.81,.214],[9.859,.221],[9.88,.179],[9.917,.148],[9.961,.048]],8,0xab5336)
 b.turn(0,0,[[9.877,.067],[9.914,.092],[9.948,.058],[10.001,.081],[10.069,.046],[10.124,0]],16,bright)
 rotate(b,first,hip)
}
export function roof24(add){
 add(-6.74,43.53,0,baked(),roofs,3,yaw,148)
}
