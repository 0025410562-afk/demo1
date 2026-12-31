// External faces in 08_1, checked against the roof plan in 05_5.
// Model in survey XY; shift the completed batch to the building for LOD selection.
import * as T from 'three'
const {cos,sin,PI,abs,min,max,ceil}=Math
const v=(x,y,z)=>new T.Vector3(x,y,z)
const tau=PI*2
function rebase(b){
 for(let i=0;i<b.p.length;i+=3){b.p[i]-=21;b.p[i+1]-=85}
}
function tube(b,points,w,col,n=7){
 b.stem(points,points.map(()=>w),n,col)
}
const iron=0x616664,trim=0x908477,ochre=0xc8a068
// Four waterproof pitches meet on one common hip curve. t = 0 at ridge, 1 at the drip edge.
function panel(side,u,t){
 const a=2*u-1
 const x=side<2?21+(side?-1:1)*(6.53+4.74*t):21+a*(6.53+4.74*t)
 const y=side<2?88.68+a*6.36*t:88.68+(side===2?1:-1)*6.36*t
 const lift=1.065*Math.pow(abs(a),9)*Math.pow(t,4)
 return v(x,y,8.43-4.12*t+.883*t*t+lift)
}
function tiles(b,l){
 const rows=[27,25,15][l]
 const ribs=[44,32,16][l],sx=[32,24,16][l],sy=[24,14,9][l],hipN=[31,22,11][l]
 for(let s=0;s<4;s++){
  const side=s<2
  for(let j=0;j<rows;j++){
   const r=(j+.5)/rows,segments=max(3,ceil((side?12.72*r:13.06+9.48*r)/[.219,.32,.71][l]))
   let prev
   // A projecting lip on each course casts a shadow on the next course.
   for(let i=0;i<=segments;i++){
    let u=i/segments,wear=.12*sin(7*j+3.8*i)+.08*cos(22*u+4*j)
    let soot=.23*max(0,r-.53)*(1+sin(7*u+r*4))
    const levels=l===2?[[0,.023,.76],[1,.023,1.05]]:[[0,0,.53],[.19,.022,.91],[1,.061,1],[1,0,.48]]
    const row=levels.map(([k,h,g])=>{
     const p=panel(s,u,(j+k)/rows)
     p.z+=h
     return b.pt(p,0xb55235,g*(1+wear-soot))
    })
    if(prev)for(let k=1;k<row.length;k++)b.quad(prev[k-1],row[k-1],row[k],prev[k])
    prev=row
   }
  }
  // Continuous dark sarking below the tile lips prevents gaps between courses
  // with different tile counts. It also closes the inside of the upturned corner.
  let under
  for(let j=0;j<=sy;j++){
   const row=[]
   for(let i=0;i<=sx;i++)row.push(b.pt(panel(s,i/sx,j/sy).add(v(0,0,-.063)),0x502f24,.62))
   if(under)for(let i=0;i<sx;i++)b.quad(under[i],row[i],row[i+1],under[i+1])
   under=row
  }
  // Dark, thin soffit and glazed edge bands follow the same curved edge.
  const eave=Array.from({length:ribs+1},(_,k)=>panel(s,k/ribs,1))
  const rail=(z,w,c)=>tube(b,eave.map(p=>p.clone().add(v(0,0,z))),w,c,l?5:9)
  rail(-.048,.089,0x692f24);rail(-.158,.058,0x598583);rail(-.221,.041,0x415756)
  let old
  for(let i=0;i<=ribs;i++){
   const row=[.60,.79,1].map(t=>b.pt(panel(s,i/ribs,t).add(v(0,0,-.12)),0x633629,.59))
   if(old)for(let k=0;k<2;k++)b.quad(old[k],row[k],row[k+1],old[k+1])
   old=row
  }
  if(l===0){
   const n=side?64:108
   for(let k=0;k<n;k++){
    let a=panel(s,(k+.5)/n,1)
    let p=panel(s,(k+.5)/n,.967)
    b.stem([p,a,a.clone().lerp(p,-.029)],[.081,.087,.014],7,k%3?0x783728:0x903e2b)
   }
  }
 }
 // Hip trim and the hooked, warm ochre scroll at each end.
 for(let side of [0,1])for(let end of [0,1]){
  const hip=Array.from({length:hipN+1},(_,k)=>panel(side,end,k/hipN))
  for(const [h,r,c] of [[.029,.165,0x564d46],[.124,.131,trim],[.212,.076,0xbfa989]]){
   tube(b,hip.map(p=>p.clone().add(v(0,0,h))),r,c,l?6:10)
  }
  const e=hip.at(-1),point=(d,z)=>e.clone().add(v((side?-1:1)*d*.594,(end?1:-1)*d*.804,z))
  const edge=[[0,.14],[.23,.27],[.407,.493],[.483,.782]]
  b.stem(edge.map(t=>point(...t)),[.154,.139,.094,.019],8,trim)
  for(let i=0;i<4;i++){
   const k=i*.15
   b.stem([point(-.53+k,-.101+k*.31),point(-.22+k,.139+k*.39),point(-.088+k,.313+k*.447),point(-.272+k,.404+k*.53)],[.076,.074,.047,.006],l?5:8,ochre)
   if(l<2){
    const curl=Array.from({length:12},(_,j)=>point(k-.28+.138*cos(j*.43)*(1-j*.061),.375+k*.35+.128*sin(j*.43)*(1-j*.063)))
    tube(b,curl,.031,ochre,l?4:7)
   }
  }
 }
 for(let [z,r,c]of [[8.477,.196,0x57483f],[8.605,.128,0x978573],[8.733,.053,0xb49a79]]){
  tube(b,[v(14.36,88.68,z),v(27.64,88.68,z)],r,c,10)
 }
 for(let x of [14.45,21,27.55]){
  b.turn(x,88.68,[[8.67,.234],[8.78,.18],[8.92,.147],[9.08,.081],[9.205,.011]],9,ochre)
  for(let sign of [-1,1]){
   b.stem([v(x,88.68,8.68),v(x+.14*sign,88.68,8.89),v(x+.17*sign,88.68,9.06)],[.072,.052,.008],6,ochre)
  }
 }
}
// Ventilation screen with a four-lobed pattern in each of the two courses.
function screen(b,l){
 const y0=83.99,Y=7.67,z0=3.83,dy=Y/16,dz=.391
 b.box(10.989,y0+Y*.5,z0+dz,.084,Y,.81,0x4a6b6a)
 const cyan=0x97c2bb
 for(let i=0;i<=16;i++)b.box(10.927,y0+i*dy,z0+dz,.071,.044,.818,cyan,.003)
 for(let i=0;i<=2;i++)b.box(10.927,y0+Y/2,z0+i*dz,.072,Y+.04,.036,cyan,.003)
 for(let i=0;i<16;i++)for(let j=0;j<2;j++){
  const y=y0+(i+.5)*dy,z=z0+(j+.5)*dz
  if(l===2){b.box(10.90,y,z,.042,.091,.095,cyan);continue}
  const curve=Array.from({length:17},(_,m)=>{
   const a=m*PI/8,k=.137+.039*cos(a*4)
   return v(10.906,y+cos(a)*k*1.22,z+sin(a)*k)
  })
  tube(b,curve,.033,0x94c1ba,5)
  for(let s of [-1,1])for(let t of [-1,1]){
   const p=v(10.91,y+s*.046,z+t*.046)
   b.stem([p,v(10.91,y+s*.166,z+t*.156)],[.015,.026],4,cyan)
  }
 }
}
function front(b,l){
 const plaster=0xd5d1c6
 b.box(21,88.68,2.57,19.96,10.86,5.28,plaster)
 b.box(21,88.68,5.268,19.92,10.68,.264,0x604d42)
 b.box(21,88.68,5.115,20.16,11.10,.29,0x756559)
 b.box(21,88.68,.606,20.04,10.91,1.376,0x989692)
 b.box(10.964,88.67,1.301,.088,10.94,.057,0xada9a0)
 for(let y of [86.19,89.43]){
  const w=2.595
  b.box(10.937,y,2.032,.086,w,1.996,0x343334)
  for(let i=0;i<4;i++)b.box(10.889,y+(i-1.5)*.655,1.85,.021,.613,1.641,i%2?0x372e29:0x282a2d,.002)
  for(let j of [-1.31,-.655,.0,.655,1.31]){
   b.box(10.864,y+j,1.859,.062,.043,1.702,iron)
   b.box(10.834,y+j,1.859,.018,.025,1.702,0xa8aa9c,.003)
  }
  for(let j of [-1.31,0,1.31])b.box(10.88,y+j,2.909,.06,.053,.416,0x979994)
  for(let z of [1.031,2.701,3.093])b.box(10.857,y,z,.081,w+.066,.064,0xb7b6ae)
  b.box(10.864,y,.984,.21,w+.134,.097,0xbdbaae)
 }
 screen(b,l)
 b.box(10.93,88.68,4.89,.274,10.98,.184,0x675449)
 b.box(10.90,88.68,4.778,.257,10.97,.051,0x9e9986)
 // The high, dark horizontal opening above the opaque panes is recessed.
 for(let y of [86.19,89.43]){
  for(let sign of [-1,1])b.box(10.902,y+sign*.645,2.897,.036,1.23,.31,0x18191a)
 }
}

function annex(b,l){
 const cap=y=>3.95+(y-74.62)*.101
 const low=1.546
 b.box(21.03,79.29,.696,20.14,8.1,1.56,0x8e8d86)
 b.box(21.03,75.246,1.49,20.2,.092,.081,0x69685f)
 b.box(10.949,79.23,1.491,.092,8.15,.081,0x726f63)
 // Folded sheet instead of freestanding bars. The low LOD reduces the section count.
 function sheets(u0,u1,h0,h1,point,base,spacing){
  const n=ceil((u1-u0)/(l===2?spacing*2:spacing))
  let prev
  for(let j=0;j<=n;j++){
   let x=u0+(u1-u0)*j/n
   const rim=j===n?[[0,0,1]]:l===2?[[0,0,.91],[.21,.024,1.02]]:[[0,0,.87],[.12,.026,1.06],[.29,.026,.94],[.41,0,.76]]
   for(let [dx,k,g]of rim){
    const u=x+dx*(u1-u0)/n
    const row=[h0(u),h1(u)].map((z,m)=>b.pt(point(u,z,k),base,g*(.83+.17*(1-m)+.061*sin(j*3.8))))
    if(prev)b.quad(prev[0],row[0],row[1],prev[1])
    prev=row
   }
  }
 }
 const wall=(y,z,k)=>v(10.948-k,y,z),join=y=>cap(y)-.013
 for(let [u,w] of [[75.22,78.34],[79.59,83.32]])sheets(u,w,()=>low,join,wall,0xbac9b7,.147)
 const side=(x,z,k)=>v(x,75.22-k,z)
 sheets(10.948,31.12,()=>low,()=>cap(75.22)-.018,side,0xa0b0a6,.149)
 // A single continuous sheet avoids interference between dozens of subpixel
 // creases. Retain a folded edge under the near overhang; filter the flutes in world units.
 const zinc=(x,y)=>b.pt(v(x,y,cap(y)+.005),0xbc495a,y<78?.94:.81)
 b.quad(zinc(10.33,74.62),zinc(31.89,74.62),zinc(31.89,83.51),zinc(10.33,83.51))
 if(l!==2)sheets(10.33,31.89,()=>74.62,()=>74.693,(x,y,k)=>v(x,y,cap(y)-.019+k*.71),0x9e3543,.155)
 for(let x of [10.33,31.89]){
  tube(b,[v(x,74.61,3.952),v(x,83.51,cap(83.51))],.063,0x9c343b)
 }
 b.box(21.11,74.62,3.906,21.635,.097,.11,0x97343f)
 b.box(21.03,75.203,3.948,20.23,.088,.082,0x616961)
 b.box(31.09,79.23,2.734,.09,8.055,2.533,0x7e8c86)
 // Shaded opening with three transverse stays and vertical bars.
 const rear=(y,z)=>b.pt(v(10.969,y,z),0x333231,.73)
 b.quad(rear(78.34,1.47),rear(79.59,1.47),rear(79.59,cap(79.59)-.005),rear(78.34,cap(78.34)-.005))
 for(let y of [78.338,79.592]){
  const top=cap(y)-.027
  b.box(10.902,y,(top+1.51)*.5,.088,.056,top-1.51,iron)
 }
 for(let z of [1.544,2.602,3.676,4.282])b.box(10.89,78.965,z,.081,1.287,.048,0x7d7871)
 for(let i=-5;i<=5;i++){
  const y=78.965+i*.105,top=cap(y)-.031
  b.box(10.904,y,(1.548+top)*.5,.027,.022,top-1.548,0x655c55,.003)
 }
 b.box(10.819,78.962,1.497,.225,1.342,.087,0xa5a298)
 if(!l)for(let j=0;j<=52;j+=2){
  let y=75.25+j*.148
  if(y>78.3&&y<79.63)continue
  for(let z of [1.621,2.69,3.81])b.box(10.915,y,z,.028,.028,.028,0x535953,.004)
 }
 // Red-brown end pier and light coping seen around the corner above the shrubs.
 b.box(10.915,75.29,.91,.321,.371,1.94,0x914d3e)
 b.box(10.916,75.286,1.898,.397,.459,.084,0xb2aaa0)
}
function buildingMaterial(){
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.81,side:T.DoubleSide})
 m.customProgramCacheKey=()=> 'survey-wing-28'
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 survey28;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   survey28=position+vec3(21.,85.,0.);
  `)
  s.fragmentShader=`varying vec3 survey28;
   float cell28(vec2 p){
    vec3 a=fract(p.xyx*vec3(.1031,.1137,.1423));a+=dot(a,a.zyx+31.71);
    return fract((a.x+a.y)*a.z);
   }
   float field28(vec2 p){
    vec2 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(cell28(a),cell28(a+vec2(1,0)),f.x),mix(cell28(a+vec2(0,1)),cell28(a+1.),f.x),f.y);
   }
  `+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 st28=survey28.xy+vec2(.47,.58)*survey28.z;
   float age28=.62*field28(st28*1.23)+.38*field28(st28*6.);
   float detail28=1.-smoothstep(.003,.04,length(fwidth(st28)));
   float grain28=(field28(st28*137.)-.5)*detail28;
   float tile28=smoothstep(4.97,5.16,survey28.z)*step(vColor.g*1.65,vColor.r);
   float foot28=1.-smoothstep(.0,1.18,survey28.z+.27*(age28-.5));
   float damp28=smoothstep(.43,.78,age28)*tile28*(1.-smoothstep(5.28,7.21,survey28.z));
   float soffit28=(1.-smoothstep(10.8,11.25,survey28.x))*smoothstep(3.37,4.91,survey28.z)*(1.-smoothstep(4.94,5.24,survey28.z));
   // Staggered end joints and patina on the terracotta courses.
   vec2 plane28=abs(survey28.xy-vec2(21.,88.68));
   float onGable28=step(plane28.y/6.36,(plane28.x-6.53)/4.74);
   float cross28=mix(survey28.x,survey28.y,onGable28);
   float run28=max(plane28.y/6.36,(plane28.x-6.53)/4.74);
   float u28=4.68*cross28+.49*mod(floor(run28*27.),2.);
   float crack28=1.-smoothstep(.016,.039+min(.22,fwidth(u28)),abs(fract(u28)-.5));
   float clay28=.8+.265*cell28(vec2(floor(u28+.5),floor(run28*27.)));
   float fill28=1.-smoothstep(.2,1.11,fwidth(cross28)*5.);
   diffuseColor.rgb*=mix(1.,clay28*(1.-.62*crack28),fill28*tile28);
   diffuseColor.rgb*=1.+.27*grain28+.38*(age28-.5);
   float pane28=step(10.875,survey28.x)*step(survey28.x,10.901)*step(1.045,survey28.z)*step(survey28.z,2.66)*step(84.82,survey28.y)*step(survey28.y,90.77);
   // Dark panes pick up a faint, broken sky reflection above the hedge.
   vec3 eye28=normalize(vViewPosition);
   float leaf28=smoothstep(.33,.81,field28(survey28.yz*vec2(2.7,1.72)+eye28.xy*1.6));
   diffuseColor.rgb+=pane28*mix(vec3(.003,.006,.002),vec3(.027,.036,.046),leaf28)*smoothstep(1.,2.9,survey28.z);
   float patina28=smoothstep(.41,.79,field28(st28*4.77)+.21*grain28);
   float under28=1.-smoothstep(5.49,6.52,survey28.z);
   diffuseColor.rgb*=1.-.61*tile28*under28*patina28;
   // Rust speckles and worn folds, confined to the dipped plane of the annex.
   float pitch28=3.95+(survey28.y-74.62)*.101;
   float metal28=(1.-smoothstep(.04,.082,abs(survey28.z-pitch28)))*step(survey28.y,83.515)*step(vColor.g*2.3,vColor.r);
   float rim28=min(min(survey28.y-74.62,83.51-survey28.y),min(survey28.x-10.33,31.89-survey28.x));
   float edge28=1.-smoothstep(.061,.293,rim28+.133*(age28-.5));
   float phase28=(survey28.x-10.33)*(140./21.56);
   float step28=fwidth(phase28);
   float filter28=1.-smoothstep(.24,.75,step28);
   float fold28=.5+.5*cos(phase28*6.2831853)*filter28;
   float overlap28=(1.-smoothstep(.011,.031+step28*.167,abs(fract(phase28/6.)-.5)))*(1.-smoothstep(1.,3.,step28));
   float rivet28=length(vec2(abs(fract(phase28/3.)-.5)*.462,abs(fract((survey28.y-74.29)/2.11)-.5)*2.11));
   float rivetWidth28=length(fwidth(survey28.xy));
   float rivetMask28=(1.-smoothstep(.012,.019+rivetWidth28*.4,rivet28))*(1.-smoothstep(.026,.12,rivetWidth28));
   float scale28=field28(survey28.xy*vec2(8.6,5.1));
   float corrosion28=smoothstep(.595,.84,scale28*.61+age28*.51+edge28*.36+.16*grain28);
   diffuseColor.rgb*=mix(vec3(1.),vec3(1.-.163*fold28-.114*overlap28-.5*rivetMask28)*mix(vec3(1.),vec3(.33,.37,.27),.81*corrosion28),metal28);
   diffuseColor.rgb*=mix(vec3(1.),vec3(.29,.28,.33),.68*foot28+.78*damp28+.55*soffit28);
  `).replace('#include <normal_fragment_maps>',`
   #include <normal_fragment_maps>
   vec3 ribNormal28=normalize(mat3(viewMatrix)*vec3(.245*filter28*sin(phase28*6.2831853),1.,.101));
   normal=normalize(mix(normal,ribNormal28,metal28*.92*max(0.,faceDirection)));
  `).replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   roughnessFactor=mix(clamp(.81+.21*grain28+.09*age28-.18*tile28-.19*metal28,.47,.99),.27,pane28);
  `)
 }
 return m
}
export function oppositeBank(add){
 const finish=buildingMaterial()
 add(21,86.16,0,finish,(b,l)=>{front(b,l);annex(b,l);tiles(b,l);rebase(b)},3,0,104,[11.25,10.45])
}
// The foreground stem at (5.82,86.1) cuts through the red border in V27.
// The gap between the left window and the mature canopy is visible in 08_1.
export function alignGarden28(site,grid,shade){
 const tree=site.trees.find(([x,y])=>Math.abs(x-5.82)<.02&&Math.abs(y-86.1)<.02)
 if(!tree)return
 // The visible canopy continues beyond the path bend in 05_5. Stay on the
 // far side of the existing walk and only fill gaps outside the playable bank.
 const band=[[34.8,84.05,10.4,8.7],[39.7,87.42,12.1,10.4],[44.39,88.03,9.8,8.73],
  [48.63,84.36,11.47,10.55],[52.83,82.25,13.16,10.21],[56.69,80.38,9.75,8.82],
  [58.26,76.75,11.13,9.45],[63.11,78.01,12.12,9.64],[64.38,70.35,11.46,10.14]]
 for(const [x,y,h,w] of band){
  const k=4000*Math.round(1840-y*10)+Math.round(1840+x*10)
  if(grid[k]!==254||site.trees.some(([u,v])=>Math.hypot(x-u,y-v)<3.14))continue
  site.trees.push([x,y,h,w,site.trees.length%11])
 }
 function visit(x,y,r,cb){
  for(let i=Math.floor((x-r)*10);i<=Math.ceil((x+r)*10);i++)for(let j=Math.floor((y-r)*10);j<=Math.ceil((y+r)*10);j++){
   const d=Math.hypot(i*.1-x,j*.1-y)
   if(d<r)cb(4000*(1840-j)+1840+i,d/r)
  }
 }
 visit(tree[0],tree[1],.32,k=>{if(grid[k]===255)grid[k]=0})
 // One existing trunk on the far side lines up with the new stem from the
 // overhead view. Move it within the inaccessible strip, clear of the window.
 const back=site.trees.find(([x,y])=>abs(x-6.53)<.02&&abs(y-91.43)<.02)
 if(back&&grid[4000*(1840-931)+1840+65]===254){
  back[1]=93.1
  if(shade)visit(back[0],back[1],2.1,(k,d)=>{shade[k]=min(shade[k],91+164*d)})
 }
 tree[0]=3.95;tree[1]=91.62
 visit(tree[0],tree[1],.272,k=>{if(grid[k]!==254)grid[k]=255})
 if(shade)visit(tree[0],tree[1],1.9,(k,d)=>{shade[k]=min(shade[k],95+160*d)})
}
