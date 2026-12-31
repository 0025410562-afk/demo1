// Garden details from 08_1 (the two different parapets), 08_2 and 05_5.
// Survey in map XY, Z up. Bridge builders run in the frame of their own arch.
import * as T from 'three'
import trace from './trace26.js'
const {PI,abs,hypot,cos,sin,sqrt,min,max}=Math,tau=2*PI
const v=(x,y,z)=>new T.Vector3(x,y,z)
function random(i){return (a=0,b=1)=>a+(b-a)*(i=i*16807%2147483647)/2147483647}
const polar=(p,a,r,h)=>v(p.x+r*cos(a),p.y+r*sin(a),p.z+h)

export function weatheredIron(noise){
 const m=new T.MeshStandardMaterial({vertexColors:true,metalness:.32,roughness:.47,side:T.DoubleSide})
 m.customProgramCacheKey=()=> 'bridge-iron-27'
 m.onBeforeCompile=s=>{
  s.uniforms.wear27={value:noise}
  s.vertexShader='varying vec3 q27;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   q27=position;
  `)
  s.fragmentShader='varying vec3 q27; uniform sampler2D wear27;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 u27=q27.xz+vec2(.37,1.13)*q27.y;
   float m27=texture2D(wear27,u27*vec2(.037,.13)).r;
   float k27=texture2D(wear27,u27*.84).r;
   float chip27=smoothstep(.70,.875,.53*m27+.47*k27);
   diffuseColor.rgb=mix(diffuseColor.rgb*(.8+.29*m27+.12*k27),vec3(.21,.082,.028),chip27*.56);
  `).replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   roughnessFactor=clamp(roughnessFactor+.25*(k27-.5)+chip27*.32,.34,.9);
  `)
 }
 return m
}
export function rails(b,L,W,h,pos,long){
 const rail=long?0x57332b:0x50382f,mount=long?0x452d26:0x382b27
 const bays=long?10:3,step=2*L/bays
 for(let side of [-1,1]){
  const y=side*W
  for(const z of long?[.228,.697,.961]:[.471,.915]){
   const pts=pos.map(x=>v(x,y,h(x)+z)),r=z>.8?.038:long?.025:.022
   b.stem(pts,pts.map(()=>r),14,rail)
  }
  for(let i=0;i<=bays;i++){
   const x=-L+i*step,z=h(x),H=long?.957:.911
   b.turn(x,y,[[z+.064,.052],[z+.161,.052],[z+.17,.035],[z+H,.035],[z+H+.03,.044],[z+H+.042,.032],[z+H+.047,0]],12,rail)
   b.box(x,y,z+.078,.167,.143,.022,mount,.003)
   for(let sign of [-1,1]){
    const u=x+.063*sign
    b.turn(u,y,[[z+.089,.012],[z+.094,.012],[z+.094,.009],[z+.103,.009],[z+.104,0]],6,0x827263)
   }
   for(let e of long?[.228,.697,.961]:[.471,.915]){
    for(let sign of [-1,1]){
     if(!i&&sign<0||i===bays&&sign>0)continue
     const joint=[.014,.032,.043,.048].map(t=>v(x+sign*t,y,h(x+sign*t)+e))
     const r=e>.8?.038:long?.025:.022
     b.stem(joint,[r,r+.005,r+.003,r-.001],10,mount)
    }
   }
   if(long&&i<bays){
    // The crossing braces occupy different planes on either side of the uprights.
    for(let j=0;j<2;j++)for(const s of [-1,1]){
     const a=x+step*j/2,d=a+step/2,Y=y+s*.018
     b.stem([v(a,Y,h(a)+.463-s*.231),v(d,Y,h(d)+.463+s*.231)],[.0165,.0165],7,rail)
    }
   }
  }
  if(!long)for(let i=-2;i<=2;i++){
   const x=1.087*i,y=side*(W-.074)
   b.box(x,y,h(x)-.276,.134,.019,.142,0x404750,.004)
   for(let a of [-1,1])for(let c of [-1,1]){
    const p=v(x+a*.044,y,h(x)-.276+c*.047)
    b.stem([p,polar(p,PI/2,side*.017,0),polar(p,PI/2,side*.021,0)],[.011,.011,0],6,0x74655a)
   }
  }
 }
}
// Relief at the end grain, the narrow shadow line and rolled arris are actual geometry.
export function decking(b,W,L,h){
 for(let i=0;i<29;i++){
  const x=L*(2*(i+.5)/29-1),z=h(x)-.103
  for(let s of [-1,1]){
   let last
   for(let [u,r,g] of [[.05,.094,.56],[.088,.094,.83],[.098,.089,1],[.099,.076,.96],[.098,.071,.7],[.101,.067,.95],[.104,.036,1],[.104,0,.75]]){
    let row=[]
    for(let k=0;k<14;k++){
     const a=tau*k/14
     row.push(b.pt(v(x+r*cos(a),s*(W+u),z+.94*r*sin(a)),i%3?0xb89775:0xae8a6b,g*(.86+.14*cos(2*a))))
    }
    if(last)for(let k=0;k<14;k++){
     let j=(k+1)%14
     if(r)b.quad(last[k],last[j],row[j],row[k]);else b.tri(last[k],last[j],row[k])
    }
    last=row
   }
  }
 }
}

// Split stones, cut from three independently fractured profiles. Adjacent facets get
// separate normals. The large planes survive even at the cheapest level of detail.
function rubble(b,lod,variety){
 const R=random(20413+variety*922),n=[7,6,5][lod]
 const shade=[0xd8cebf,0xcdafa0,0xb7b4b0][variety]
 const slope=[-.52,.62,.39][variety],shift=[.28,-.44,-.35][variety]
 const corners=Array.from({length:n},(_,j)=>{
  const a=tau*(j+R(-.21,.2))/n,rad=R(.78,1.19)
  return [cos(a)*rad,sin(a)*rad,R(.44,1.08),R(-.82,.86)]
 })
 const ring=(z,r,angle=0)=>corners.map(([x,y,t,d])=>{
  const k=r*(z>.8?t:1)
  return v(k*x+shift*z+angle*y,k*y-angle*x,z+(x*slope+.49*y*d)*r+(t-.8)*.42)
 })
 if(lod===2){
  const row=ring(-.55,1),p=v(shift,0,1)
  for(let j=0;j<n;j++)face([row[j],row[(j+1)%n],p],R(.83,1.14))
  return
 }
 const layers=[ring(-.95,.73),ring(.06,1.04)]
 if(!lod)layers.push(ring(.69,.86,.16))
 layers.push(ring(1,.69,.057))
 function face(pts,k){
  const ids=pts.map(p=>b.pt(p,shade,k*(.64+.34*min(1,p.z+.15))))
  if(ids.length===4)b.quad(...ids);else b.tri(...ids)
 }
 for(let l=1;l<layers.length;l++)for(let j=0;j<n;j++){
  const i=(j+1)%n,lower=layers[l-1],upper=layers[l]
  face([lower[j],lower[i],upper[i],upper[j]],R(.76,1.09))
 }
 const top=layers.at(-1)
 for(let j=1;j<n-1;j++)face([top[0],top[j],top[j+1]],R(.95,1.04))
}
export function shoreline({add,scatter,pose,plant,granite,onPath}){
 const R=random(62223),piles=[[],[],[]],margin=[]
 const subsoil=[]
 const ends=[[[-5.85,106.31],[-8.2,113.29]],[[-1.83,107.18],[-4.51,115.11]]]
 for(const [side,original] of trace.banks.entries()){
  const bank=[...original,...ends[side]]
  for(let j=1;j<bank.length;j++){
   const [x,y]=bank[j-1],[X,Y]=bank[j],a=Math.atan2(Y-y,X-x),len=hypot(Y-y,X-x)
   const edge=(t,d,h)=>v(x+t*(X-x)+(side?1:-1)*sin(a)*d,y+t*(Y-y)+(side?-1:1)*cos(a)*d,h)
   const crest=t=>.76+.13*sin(2.64*(x+t*len))+.073*sin(t*12.53+y)
   function excluded(p,t){
    const u=p.x-10.74,w=p.y-69.52
    return (abs(-u*.623+w*.782)<1.296&&abs(u*.782+w*.623)<3.66)||(side&&j===3&&t>.393)||onPath(p.x,p.y,.06)
   }
   if(j<3)continue
   const N=Math.ceil(len/.146)
   for(let c=0;c<N;c++){
    const t=c/N,f=(c+1)/N
    if(!excluded(edge(t,0,0),t)&&!excluded(edge(f,0,0),f)){
     subsoil.push([t,f].map(t=>[edge(t,-.535,-.061),edge(t,-.22,.053*crest(t)),edge(t,.027,.119*crest(t)),edge(t,.33,-.06)]))
    }
    const p=edge(t,R(.251,.52),-.052)
    if(!excluded(p,t)&&R()<.81){
     const r=R(.39,.93)
     margin.push(pose(p.x,p.y,p.z,R(0,tau),r,r,r,R(.59,1.07)))
    }
   }
   for(let k=0;k<6;k++){
    for(let u=R(0,.18);u<len;){
     const t=u/len,offset=-.439+.142*k+.061*sin(2.03*u)+.056*cos(4.2*u+a)
     const p=edge(t,offset+R(-.049,.045),.001)
     const scale=k===5?R(.042,.102):R(.069,.152)
     u+=scale*R(1.29,1.72)
     if(excluded(p,t))continue
     const z=[-.021,.029,.087,.132,.089,.014][k]*crest(t)
     const i=R()<.55?0:R()<.5?1:2
     piles[i].push(pose(p.x,p.y,z+R(-.03,.028),a+R(-1.9,1.9),scale*R(.94,1.43),scale*R(.72,1.11),scale*R(.64,1.13),R(.52,1.14)))
    }
   }
  }
 }
 add(0,0,0,granite,b=>{
  for(const [a,d] of subsoil)for(let j=0;j<3;j++)b.quad(...[a[j],d[j],d[j+1],a[j+1]].map(p=>b.pt(p,0x584831,.62)))
 },1,0,149)
 for(let j=0;j<3;j++)scatter(granite,(b,l)=>rubble(b,l,j),piles[j],3,74)
 scatter(plant,tuft,margin,3,39)
 // The bank in 08_1 has three rows of concrete pockets. Share both
 // sides of each mitre on the bend and bury the tapered ends at grade.
 const edge=trace.branch[0],faces=[]
 for(let j=1;j<=3;j++){
  const [x,y]=edge[j],[X,Y]=edge[j+1],n=Math.round(hypot(X-x,Y-y)/.312)
  const end=j===3?4:n
  for(let i=0;i<end;i++)faces.push([x+(X-x)*i/n,y+(Y-y)*i/n])
  if(j===3)faces.push([x+(X-x)*end/n,y+(Y-y)*end/n])
 }
 const last=faces.length-1
 function at(i,w,h){
  const k=min(last-1,Math.floor(i)),u=i-k
  const corner=j=>{
   const [x,y]=faces[j],[a,b]=faces[max(0,j-1)],[c,d]=faces[min(last,j+1)]
   const angle=Math.atan2(d-b,c-a),fade=min(1,j/2,(last-j)/2)
   return v(x-26-w*sin(angle),y-64+w*cos(angle),-.053+(h+.053)*fade)
  }
  return corner(k).lerp(corner(k+1),u)
 }
 const course=(i,f,d=0)=>at(i,.52-.86*f-d,.278*f-.043-d)
 add(26,64,0,granite,(b,lod)=>{
  const R=random(627),face=(pts,col,k)=>b.quad(...pts.map(pt=>b.pt(pt,col,k)))
  for(let i=0;i<last;i++){
   const sheet=(a,d,c,g)=>face([a(i),a(i+1),d(i+1),d(i)],c,g)
   sheet(j=>course(j,0,.06),j=>course(j,1,.06),0x49381d,.83)
   sheet(j=>course(j,1),j=>at(j,-.44,.233),0xb9a58d,.9)
   sheet(j=>at(j,-.44,.233),j=>at(j,-.61,.161),0x75663b,.82)
   sheet(j=>at(j,-.61,.161),j=>at(j,-1.04,-.058),0x64752c,.97)
   for(let k=0;k<3;k++){
    const u=i+.5,f=(k+.5)/3
    const ring=(a,r,d)=>course(u+cos(a)*.5*r,f+sin(a)*r/6,d)
    const light=R(.72,.96)+.057*k
    for(let m=0;m<8;m++){
     const A=m*PI/4,B=(m+1)*PI/4
     const out=a=>ring(a,1/max(abs(sin(a)),abs(cos(a))),0)
     face([out(A),out(B),ring(B,.74,.004),ring(A,.74,.004)],0xab9882,light)
     face([ring(A,.74,.004),ring(B,.74,.004),ring(B,.56,.071),ring(A,.56,.071)],0x6b543a,.69)
    }
   }
  }
 },2,0,75)
 // Keep roots below the backing and away from the walk. A few open
 // pockets between clumps leave the stagger of weathered holes readable.
 add(26,64,0,plant,(b,l)=>{
  const R=random(45021)
  for(let i=1;i<last-1;i++){
   for(let k=0;k<5;k++){
    const f=(k+.5)/3
    if(k<3&&R()<.53)continue
    const p=k<3?course(i+.5,f,.052):k===3?at(i+.5,-.56,.136):at(i+.5,-.75,.061)
    for(let j=0;j<[24,12,6][l];j++){
     const a=j*2.4,h=R(.051,.152)*(k<3?.83:1.19)
     b.blade(polar(p,a,R(0,k<3?.054:.121),0),a,R(.04,.117),.009*(1+.69*l),h,h*R(.19,.73),[0x6c722d,0x7f8539,0x607528,0x495526][j%4],R(.59,1.21),true,R(-.95,.95))
    }
   }
  }
 },3,0,49)
}
function tuft(b,lod){
 const R=random(4792)
 for(let j=0;j<[21,12,5][lod];j++){
  const p=polar(v(0,0,0),j*2.4,R(.003,.097),0),a=j*2.4+R(-.57,.57)
  const h=R(.08,.198)
  b.blade(p,a,R(.063,.176),.006*(1+.6*lod),h,h*R(.08,.78),[0x777930,0x677d28,0x516425,0x8e8d4f][j%4],R(.69,1.18),lod>0,R(-.98,.98))
 }
}

// Water level is .016 m. The notch and the rolled rim break the silhouette of each pad.
function lily(b,lod){
 const R=random(799),n=[37,21,12][lod],c=0x70843c
 let last
 const center=b.pt(v(0,0,.002),0x495625)
 for(let i=0;i<=n;i++){
  let a=.083+(tau-.17)*i/n
  const r=1+.026*sin(a*6)+.032*sin(a*3)+R(-.02,.02)
  const vtx=(t,u)=>v(r*cos(a)*t,r*sin(a)*t,.002+t*t*(.011*sin(3*a)+.019+u))
  const edge=[.23,.73,.966,1].map((t,k)=>b.pt(vtx(t,k===3?.008:0),c,[.78,1,.92,1.22][k]*R(.94,1.08)))
  if(last){
   b.tri(center,last[0],edge[0])
   for(let j=0;j<3;j++)b.quad(last[j],last[j+1],edge[j+1],edge[j])
  }
  if(lod===0&&i%2===1){
   const p=vtx(.96,.001)
   const q=vtx(.69,.002)
   b.tri(b.pt(v(0,0,.004),0x677737),b.pt(q,0x899946),b.pt(v(q.x-.009*sin(a),q.y+.009*cos(a),q.z),0x90a34f))
   b.tri(b.pt(q,0x839646),b.pt(p,0x809440),b.pt(v(q.x-.009*sin(a),q.y+.009*cos(a),q.z),0x90a34f))
  }
  last=edge
 }
}
function waterGarden(scatter,pose){
 const pads=[],placed=[],R=random(21378)
 const bank=(x,path)=>{
  const j=path.findIndex(([X])=>X>x)
  const [A,B]=path[j-1],[C,D]=path[j]
  return B+(D-B)*(x-A)/(C-A)
 }
 for(const [X,Y,n] of [[42.7,68.2,18],[44.1,66.3,13],[40.6,65.1,10],[46.3,69.2,8],[48.55,67.2,16],[49.9,68.64,11]]){
  for(let i=0;i<n*5;i++){
   const x=X+R(-1.55,1.55),y=Y+R(-.94,.94),r=R(.112,.356)
   if(y-r<bank(x,trace.branch[0])+.04||y+r>bank(x,trace.branch[1])-.07)continue
   if(abs(.973*(x-46.07)-.23*(y-68.115))<1.04+r)continue
   if(placed.some(([u,w,s])=>hypot(u-x,w-y)<(r+s)*.97))continue
   pads.push(pose(x,y,.022+R(.001,.009),R(0,tau),r,r*R(.86,.98),R(.37,.86),R(.51,1.26)))
   placed.push([x,y,r])
  }
 }
 const m=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.39})
 scatter(m,lily,pads,3,63)
}
// Small silver-green rosettes among the grass along the garden path.
function rosette(b,l){
 const R=random(403)
 for(let j=0;j<[29,17,9][l];j++){
  const t=j/[29,17,9][l],a=j*2.4
  const len=R(.24,.4)*(1-.73*t),p=polar(v(0,0,-.042),a,.058,0)
  const w=R(.021,.034)*(1+l*.41),h=R(.25,.4),d=.32*(1-t)
  b.blade(p,a,len,w,h,d,j%3?0x8d9f76:0x9dac87,.64+.44*t,l===2,.14*sin(a))
  if(!l)b.blade(p.clone().add(v(0,0,.0018)),a,len,.003,h,d,0xc2c899,.97,false)
 }
}
function casing(b){
 const steel=0x969792
 // Surface pipe and the two small fittings seen low on the bend in 08_1.
 const arm=[v(.016,-.45,-.053),v(.016,-.45,.247),v(.016,-.421,.29),v(.016,-.344,.31),v(.016,.14,.31),v(.016,.254,.244),v(.016,.403,-.055)]
 b.stem(arm,arm.map(()=>.015),9,steel)
 const barrel=(origin,a,rows,col)=>{
  // Coincident axial levels are real flanges. Use a fixed orthonormal
  // basis so the tips and end caps never collapse to a zero-length tangent.
  const axis=a.clone().normalize(),h=axis.clone().cross(v(0,1,0)).normalize(),u=axis.clone().cross(h)
  let last
  for(const [z,r] of rows){
   const row=Array.from({length:24},(_,i)=>{
    const t=tau*i/24
    return b.pt(origin.clone().addScaledVector(axis,z).addScaledVector(h,r*cos(t)).addScaledVector(u,r*sin(t)),col)
   })
   if(last)for(let i=0;i<24;i++)b.quad(last[i],last[(i+1)%24],row[(i+1)%24],row[i])
   last=row
  }
 }
 const p=v(-.024,-.175,.173),axis=v(1,0,.028).normalize()
 barrel(p,axis,[[-.14,0],[-.14,.099],[-.119,.12],[.104,.12],[.124,.11],[.124,0]],0xe3dfd2)
 for(const x of [-.102,.09])barrel(p,axis,[[x,.118],[x+.005,.123],[x+.012,.123],[x+.016,.117]],0xc4c3b8)
 for(const y of [-.45,.38])b.turn(.016,y,[[-.045,.053],[.028,.053],[.034,.025],[.035,.016]],14,steel)
 b.stem([v(.016,-.175,.312),v(.016,-.175,.264)],[.032,.032],10,steel)
 const q=v(-.727,-.676,-.043),n=v(-.35,-.14,.926).normalize()
 barrel(q,n,[[0,.092],[.021,.107],[.226,.145],[.239,.145],[.239,.132],[.204,.127]],0x707473)
 barrel(q,n,[[.206,.13],[.204,0]],0x282724)
 barrel(q,n,[[.21,.116],[.211,0]],0x969e9d)
 b.stem([v(-.727,-.676,-.06),v(-.727,-.676,.035)],[.141,.099],16,0x545350)
}
function cover(b,l){
 const R=random(93671)
 b.stem([v(0,0,-.08),v(.04,.025,.485),v(-.023,.08,.881)],[.072,.045,.032],8,0x685035)
 for(let j=0;j<3;j++){
  const a=1.06+j*2.24,q=polar(v(0,0,0),a,.37,1.41+R(-.139,.25)),p=v(.04,.025,.485)
  b.stem([p,polar(p,a,.158,.157),q],[.035,.019,.009],7,0x625141)
  const n=l?12:28
  let last
  for(const [f,r] of [[0,.008],[.14,.109],[.34,.136],[.79,.073],[.88,.032],[.97,.069],[1,.012]]){
   const row=[]
   for(let i=0;i<n;i++){
    let t=i*tau/n,u=r*(1+.19*sin(t*5+.87*f)+.14*sin(t*8-f))
    row.push(b.pt(polar(polar(q,a,-f*.24,-f*(q.z-.561)),t,u,.037*sin(4*t)*f),0x323136,.72+.34*sin(5*t+f)))
   }
   if(last)for(let i=0;i<n;i++)b.quad(last[i],row[i],row[(i+1)%n],last[(i+1)%n])
   last=row
  }
  const knot=polar(q,a,-.211,-.88*(q.z-.561))
  b.turn(knot.x,knot.y,[[knot.z-.01,.049],[knot.z+.009,.049]],10,0x947b54)
 }
}
export function gardenAccents({add,scatter,pose,plant,solid,obstacle,lanternPost,onPath}){
 waterGarden(scatter,pose)
 add(-.48,80.11,0,solid,casing,1,.51,31)
 add(-6.07,64.42,0,solid,cover,2,0,42)
 const agave=[],rough=[],R=random(5712)
 for(const [x,y] of [[-10.73,75.2],[-11.32,62.1],[26.46,74.54]]){
  if(onPath(x,y,.19))continue
  add(x,y,-.032,solid,lanternPost,2,1.32,93);obstacle(x,y,.147)
 }
 for(const [x,y] of [[-6.31,83.9],[-5.53,82.81],[-4.53,81.71],[-3.62,81.54],[-9.91,78.8],[5.49,62.32],[6.91,62.41],[7.54,62.95]]){
  if(!onPath(x,y,.19))agave.push(pose(x,y,0,R(0,tau),.72,.77,.84,R(.76,1.26)))
 }
 scatter(plant,rosette,agave,3,44)
 for(let [x,y,w,d] of [[-5,66.5,5.6,7.7],[-6.8,77.4,2.2,5.5],[2.5,69.6,2.06,2.1],[6,60.6,2.6,2.76],[28,61,4.9,1.44]]){
  for(let j=0;j<w*d*6;j++){
   const X=x+R(-w,w),Y=y+R(-d,d),r=R(.24,.73)
   if(onPath(X,Y,.19)||trace.returnWalk.some(([u,w])=>hypot(X-u,Y-w)<1.68))continue
   rough.push(pose(X,Y,-.057,R(0,tau),r,r,r,R(.69,1.14)))
  }
 }
 scatter(plant,tuft,rough,3,29)
}
// The trimmed bushes use smaller leaf pairs around woody twigs, instead of scaling
// up whole leaves to fill the crown. The inner foliage is darker than the growing tips.
export function clipped(b,p,r,h,seed,lod){
 const R=random(seed),N=[222,95,41][lod]
 for(let i=0;i<N;i++){
  const a=i*2.39996+R(-.18,.18),y=2*(i+.5)/N-1,t=sqrt(1-y*y)
  const q=polar(p,a,r*t*R(.73,.95),y*h*.92)
  const spur=polar(q,a,.049*t,y*.049)
  if(!lod&&i%4===0)b.stem([p,q,spur],[.005,.002,.001],3,0x60452c)
  for(let j=0;j<[8,7,6][lod];j++){
   const l=R(.048,.092)*[1,1.47,2.16][lod],yaw=a+j*2.397
   const c=[0x2d5021,0x345727,0x426628,0x5c7528,0x4e7333,0x356438][(i+j)%6]
   const u=q.clone().lerp(spur,j/7)
   if(j<2)u.lerp(p,.29)
   const m=R(.55,1.24)*(.69+.3*y+.054*j),roll=R(-1.1,1.05)
   if(!lod)b.oval(u,yaw,l,l*.30,l*R(.12,.82),l*R(.15,.72),c,m,roll)
   else b.blade(u,yaw,l,l*.312,l*R(.21,.83),l*R(.16,.72),c,m,true,roll)
  }
 }
}
function shrub(b,l){
 const R=random(2972)
 for(let j=0;j<[23,11,5][l];j++){
  const a=j*2.4,r=R(.11,.291),h=R(.26,.45)
  const p=v(0,0,-.057),q=polar(p,a,r,h)
  if(!l)b.stem([p,q],[.006,.002],3,0x554429)
  for(let i=0;i<[10,7,5][l];i++){
   const t=.12+.88*i/[10,7,5][l],u=p.clone().lerp(q,t)
   b.blade(u,a+i*2.4,R(.062,.134)*(1+.29*l),R(.022,.038)*(1+.79*l),R(.044,.159),R(.012,.111),[0x445f20,0x5e7722,0x597525,0x627c28][j%4],(.29+.82*t)*R(.71,1.19),l!==0,R(-.9,.9))
  }
 }
}
// Small trees on the lawn inside the curved walk in 05_5. Stakes lie entirely on grass.
function stake(b,l){
 const wood=0xa29078
 for(let i=0;i<3;i++){
  const a=i*tau/3,p=polar(v(0,0,0),a,.872,-.081),tip=polar(v(0,0,0),a,.056,1.387)
  b.stem([p,tip],[.032,.022],l?5:8,wood)
 }
 for(let z of [1.279,1.31,1.337])b.turn(0,0,[[z,.125],[z+.022,.122]],12,0x574733)
}
export function farGarden({add,plant,solid,scatter,pose,obstacle,foliage,cloud}){
 const R=random(9211),shrubs=[]
 for(const [i,[x,y,h]]of [[29.77,54.32,3.76],[33.76,56.07,4.01],[36.61,56.59,3.63],[29.42,51.21,3.14],[34.42,49.1,3.64]].entries()){
  add(x,y,0,solid,stake,2,i,64)
  add(x,y,0,plant,(b,l)=>foliage(b,l,998+72*i,h,cloud,false),3,i,75)
  obstacle(x,y,.22)
  for(let k=0;k<3;k++)obstacle(x+.78*cos(i+k*tau/3),y+.78*sin(i+k*tau/3),.086)
 }
 function group(x,y,r,h){
  shrubs.push(pose(x,y,0,R(0,tau),r,r,h,R(.65,1.14)))
 }
 for(const [x,y,a]of trace.returnWalk){
  if(y<46||x>43.98)continue
  for(const t of [-.177,.01,.172]){
   const X=x+1.87*sin(a)+t*cos(a),Y=y-1.87*cos(a)+t*sin(a)
   if(hypot(X-40.28,Y-56.67)<.51||hypot(X-24.51,Y-49)<.57)continue
   group(X,Y,R(.85,1.04),R(.71,.87))
  }
 }
 // Dense bank by the far bridge, with breaks by the abutments.
 for(let [side,path] of trace.branch.entries())for(let j=1;j<path.length;j++){
  const [x,y]=path[j-1],[u,w]=path[j],L=hypot(u-x,w-y)
  for(let t=0;t<L;t+=R(.107,.248)){
   const r=(side?1:-1)*R(.13,.777)
   const X=x+(t*(u-x)-r*(w-y))/L,Y=y+(t*(w-y)+r*(u-x))/L
   if(abs((X-46.07)*.973-(Y-68.115)*.23)<1.64)continue
   if(X<30.3&&X>20.47&&!side||side&&X<29.3)continue
   if(sin(X*2.7+side)+.31*cos(X*7.4)<-.68)continue
   group(X,Y,R(.75,1.27),R(.68,1.61))
  }
 }
 // The crowns meet behind the far end of the span in 05_5. Limit the low
 // growth to the back of this turn, deliberately leaving the walkway clear.
 for(let x=32.7;x<57.8;x+=.237){
  let y=78.62+1.23*sin((x-38)*.32)+R(-.28,.28)
  if(onWalk(x,y)||x<34.4||x>46.6&&x<49.4)continue
  group(x,y,R(1.23,2.31),R(1.92,3.18))
 }
 for(let j=0;j<66;j++){
  const x=53.34+R(-.64,.74)+j*.068,y=67.94+j*.167
  if(y<69.7||onWalk(x,y))continue
  group(x,y,R(1.24,2.09),R(1.31,3.43))
 }
 // The dark clipped row below the white facade lies behind the red and
 // yellow border, leaving the irregular stepping stones on the water side.
 for(let i=0;i<68;i++){
  let y=78.84+i*.212
  const x=min(9.83,10.13-max(0,y-80.2)*.324)
  const level=2.79+.38*sin(i*.17)+.18*cos(i*1.31)
  group(x+R(-.113,.126),y,R(1.06,1.54),level)
  if(i%2===0)group(x-.286,y+.086,R(.91,1.43),level*R(.52,.81))
 }
 for(let [i,[x,y,h]]of [[9.81,81.87,1.83],[9.24,83.7,1.72],[8.05,86.95,1.49],[7.89,88.43,1.61],[9.19,90.12,1.36]].entries())
  add(x,y,0,plant,(b,l)=>foliage(b,l,186+i*313,h,cloud,false),3,0,48)
 for(let x=15.97;x<31.43;x+=.223){
  if(!onWalk(x,75.83))group(x,75.83,R(.91,1.38),2.78+R(-.22,.14))
 }
 function onWalk(x,y){return trace.road.some(([X,Y])=>hypot(X-x,Y-y)<2.31)}
 scatter(plant,shrub,shrubs,3,64)
}
