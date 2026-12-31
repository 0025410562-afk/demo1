// Coordinates in metres, Z up. Courtyard from survey views 05_5, 08_1, 08_2 and 12_3.
import * as T from 'three'
import {garden25} from './garden25.js'
import {facade24} from './facade24.js'
import {roof24} from './roof24.js'
import {terrace23,planters,planterRelief} from './terrace23.js'
const {cos,sin,PI,sqrt,hypot}=Math, tau=PI*2, phi=2.399963
const v=(x,y,z)=>new T.Vector3(x,y,z)
const radial=(a,r,z=0)=>v(r*cos(a),r*sin(a),z)
const move=(p,a,r,z=0)=>radial(a,r,z).add(p)
function rng(seed){return (a=0,b=1)=>a+(b-a)*(seed=seed*16807%2147483647)/2147483647}
const colors=new Map()
function tone(h){
 if(!colors.has(h))colors.set(h,new T.Color(h))
 return colors.get(h)
}
// Accumulate the botanical meshes by material and LOD, never one object per leaf.
class Batch {
 constructor(){this.p=[];this.c=[];this.e=[]}
 pt(p,col,k=1){
  const c=tone(col)
  this.c.push(c.r*k,c.g*k,c.b*k);this.p.push(p.x,p.y,p.z);return this.p.length/3-1
 }
 tri(a,b,c){this.e.push(a,b,c)}
 quad(a,b,c,d){this.e.push(a,b,c,a,c,d)}
 finish(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(this.p,3))
  g.setAttribute('color',new T.Float32BufferAttribute(this.c,3))
  g.setIndex(this.e);g.computeVertexNormals();g.computeBoundingSphere();return g
 }
 // Tapered, continuously bent twigs and rounded horizontal profiles.
 stem(points,radii,n,col,k=1){
  let u,prev
  for(let i=0;i<points.length;i++){
   const p=points[i],w=points[Math.min(points.length-1,i+1)].clone().sub(points[Math.max(0,i-1)]).normalize()
   if(!u)u=Math.abs(w.x)<.82?v(1,0,0):v(0,1,0)
   const axis=w.clone().cross(u).normalize();u=axis.clone().cross(w)
   const row=[]
   for(let j=0;j<n;j++){
    const a=tau*j/n,r=radii[i]
    row.push(this.pt(p.clone().addScaledVector(u,cos(a)*r).addScaledVector(axis,sin(a)*r),col,k*(.88+.1*cos(3*a)+.06*sin(a))))
   }
   if(prev)for(let j=0;j<n;j++){
    let t=(j+1)%n;this.quad(prev[j],prev[t],row[t],row[j])
   }
   prev=row
  }
 }
 turn(x,y,levels,n,col,fac=1){
  let last
  for(const [z,rx,ry=rx,gain=1] of levels){
   const row=[]
   for(let j=0;j<n;j++){
    const a=tau*j/n
    row.push(this.pt(v(x+rx*cos(a),y+ry*sin(a),z),col,gain*fac))
   }
   if(last)for(let j=0;j<n;j++){let t=(j+1)%n;this.quad(last[j],last[t],row[t],row[j])}
   last=row
  }
 }
 box(x,y,z,w,d,h,c,b=.008){
  b=Math.min(b,w*.24,d*.24,h*.24)
  const X=w*.5,Y=d*.5
  let last
  for(let [a,t,g] of [[b,z-h*.5,.63],[0,z-h*.5+b,.82],[0,z+h*.5-b,1],[b,z+h*.5,1.08]]){
   const row=[[-X+b,-Y+a],[X-b,-Y+a],[X-a,-Y+b],[X-a,Y-b],[X-b,Y-a],[-X+b,Y-a],[-X+a,Y-b],[-X+a,-Y+b]].map(([u,l])=>this.pt(v(x+u,y+l,t),c,g))
   if(last)for(let j=0;j<8;j++){let n=(j+1)%8;this.quad(last[j],last[n],row[n],row[j])}
   else this.quad(row[0],row[7],row[4],row[3])
   last=row
  }
  for(let j=1;j<7;j++)this.tri(last[0],last[j],last[j+1])
 }
 // Elliptical leaf outline, with a central ridge and a slight cupping at the edge.
 oval(p,a,len,w,h,d,col,k,roll){
  const up=radial(a+PI/2,w*cos(roll),w*sin(roll))
  const idx=this.pt(p,col,k*.43)
  let prev
  for(let t of [.27,.65]){
   const q=move(p,a,len*t,h*t-d*t*t),f=t<.4?.89:1
   const row=[this.pt(q.clone().addScaledVector(up,-f),col,k*.86),this.pt(q.clone().add(v(0,0,w*.32)),col,k*1.16),this.pt(q.clone().addScaledVector(up,f),col,k*.97)]
   if(prev){
    this.quad(prev[0],row[0],row[1],prev[1]);this.quad(prev[1],row[1],row[2],prev[2])
   }else{this.tri(idx,row[0],row[1]);this.tri(idx,row[1],row[2])}
   prev=row
  }
  let top=this.pt(move(p,a,len,h-d),col,k*1.04)
  this.tri(prev[0],top,prev[1]);this.tri(prev[1],top,prev[2])
 }
 // A folded blade with a raised midrib, lighter tip and drooping apex.
 blade(p,a,l,w,rise,droop,c,k,simple=false,roll=0){
  const tip=move(p,a,l,rise-droop)
  const q=move(p,a,l*.44,.44*rise-.194*droop)
  const u=radial(a+PI/2,w*cos(roll),w*sin(roll))
  const start=this.pt(p,c,k*.52),t=this.pt(tip,c,k*1.13)
  const left=this.pt(q.clone().add(u),c,k*.9),right=this.pt(q.clone().sub(u),c,k)
  if(simple){this.quad(start,right,t,left);return}
  const mid=this.pt(q.add(v(0,0,.35*w)),c,1.18*k)
  this.tri(start,right,mid);this.tri(start,mid,left);this.tri(mid,right,t);this.tri(mid,t,left)
 }
}
// A woody core with staggered botanical sprays. Leaf heights stay relative to
// the branch endpoints so changing distance can never put a crown on the ground.
function cloud(b,p,r,h,seed,lod,shrub=false){
 const R=rng(seed),n=(shrub?[122,49,17]:[48,21,9])[lod]
 const pitch=(shrub?[12,7,4]:[8,6,3])[lod]
 for(let i=0;i<n;i++){
  const a=i*phi+R(-.35,.35),f=R(-.72,1),t=sqrt(1-f*f)*R(.52,.91)
  const q=move(p,a,r*t,f*h*.74)
  const col=[0x5a8126,0x3b6b22,0x407327,0x638629,0x346522,0x719430][i%6]
  const shade=(.67+.38*f)*R(.65,1.29)
  if(!lod)b.stem([p,q],[r*.018,r*.004],3,0x695132)
  for(let j=0;j<pitch;j++){
   let angle=j*phi+a+R(-.38,.38)
   const length=R(.19,.4)*r*[1,1.31,1.95][lod]
   let base=move(q,angle,R(.0,.085)*r,h*R(-.17,.19))
   if(!lod)b.oval(base,angle,length*.76,length*R(.19,.253),h*R(.03,.46),h*R(.02,.31),col,shade*R(.58,1.41),R(-1.28,1.22))
   else b.blade(base,angle,length,length*R(.22,.36),h*R(.05,.55),h*R(0,.32),col,shade*R(.61,1.42),true,R(-1.1,1.1))
  }
 }
}
function bamboo(b,lod,seed){
 const R=rng(seed),n=22
 for(let i=0;i<n;i++){
  const a=i*phi+seed,t=sqrt((i+.6)/n),r=R(.023,.041),s=R(.37,.55)*t
  const H=R(4.8,6.27)-1.53*t*t,lean=R(.48,1.22)*t
  const sweep=R(-.28,.28),shade=i%4===0?0xa49956:i%5===1?0x6a7534:0x858245
  function point(f){
   const p=radial(a,s+lean*f*f,.076+f*H)
   p.x*=.77
   return p.add(radial(a+PI/2,sweep*sin(3.3*f),0))
  }
  let N=Math.floor(H/.324),P=[],W=[]
  for(let j=0;j<=N;j++){
   const f=j/N,thick=r*(1-.87*f**1.7)
   P.push(point(f));W.push(thick)
   if(!lod&&j>0&&f<.83){
    const base=point(f)
    b.stem([point(f-.0028),base,point(f+.0029)],[thick,thick*1.21,thick*1.04],7,0xc6b875)
    if(j<6&&i%2===0)b.blade(base,a+.88,r*1.65,r*.51,.11,.025,0xa59054,.79,false,.55)
   }
  }
  b.stem(P,W,lod?5:8,shade)
  const leaves=rng(131+seed+i*307)
  for(let j=0;j<12;j++){
   const f=.315+j*.054+leaves(-.022,.022),A=a+j*phi+leaves(-.36,.36)
   const reach=leaves(.57,1.14)*(1.16-.54*f),rise=leaves(.42,.95)
   let root=point(f),mid=move(root,A,.42*reach,.7*rise),end=move(root,A,reach,rise*.78)
   if(lod===2&&j%2)continue
   b.stem([root,mid,end],[r*.344,r*.206,.0025],lod===0?4:3,0x748136)
   for(let u=0;u<[5,4,3][lod];u++){
    const ang=A+(.71+.17*(u%3))*(u%2?1:-1)
    const joint=mid.clone().lerp(end,(u+.05)/[5,4,3][lod])
    const ext=leaves(.17,.36),alto=leaves(.06,.28)
    const tip=move(joint,ang,ext,alto)
    if(!lod)b.stem([joint,tip],[.004,.0016],3,0x759033)
    const tint=(i+j+u)%6,leaf=[0x7d9c29,0x91ac39,0x5d861b,0x85a634,0x689125,0x547c21][tint]
    const scale=(.51+.53*f)*leaves(.66,1.26),N=[10,7,5][lod]
    for(let g=0;g<N;g++){
     const base=joint.clone().lerp(tip,g/(N-1))
     const angle=ang+(g%2?1:-1)*leaves(.35,1.26)
     let L=leaves(.15,.343)*[1,1.19,1.4][lod]
     b.blade(base,angle,L,L*leaves(.062,.097)*[1,1.35,1.88][lod],leaves(.01,.191),leaves(.108,.316),leaf,scale*leaves(.68,1.32),lod>0,leaves(-1.06,1.06))
    }
   }
  }
 }
}
function cycad(b,lod,seed){
 const R=rng(seed)
 for(const [x,y,z] of [[-.38,-.64,.48],[.42,.1,.395],[-.35,.76,.59]]){
  b.turn(x,y,[[.081,.14],[z-.14,.173],[z,.092]],10,0x5f4828)
  for(let i=0;i<10;i++){
   let h=(z-.08)*i/10+.09
   b.turn(x,y,[[h,.146],[h+.015,.168],[h+.037,.134]],11,i%2?0x805f35:0x755131)
  }
  for(let j=0;j<34;j++){
   const a=j*phi,fr=j/34,len=R(.79,.94)*(1-.46*fr),alt=-.013+fr*1.24
   function rib(t){return v(x,y,z).add(radial(a,len*t,alt*t+.23*sin(t*PI)-.29*t*t))}
   b.stem(Array.from({length:8},(_,i)=>rib(i/7)),[.016,.014,.013,.011,.009,.007,.005,.003],4,0x829644)
   const c=j%3===0?0x36662a:0x28582a
   const n=[25,15,9][lod]
   for(let i=0;i<n;i++)for(let s of [-1,1]){
    const f=.06+.92*i/n,w=Math.pow(sin(f*PI),.6)
    b.blade(rib(f),a+s*(1.03-.36*f),.284*w,.018*w*[1,1.52,2.21][lod],(.105+.087*fr)*w,.094*w,c,.71+.66*fr,lod>0,.38*s)
   }
  }
 }
}
// Clipped specimen in the long stone trough at the shrine or a white pedestal at the house.
function bonsai(b,lod,seed,atHall){
 const R=rng(seed),height=atHall?2.29:2.82,base=.68,twist=seed%9
 const trunk=f=>radial(twist+4.92*f,.135*sin(f*7.67),base+height*f)
 const bark=0x634632
 for(let i=0;i<10;i++){
  const a=i*phi
  b.stem([trunk(.09),radial(a,.16,.701),radial(a+.19,.37,.667)],[.067,.043,.011],6,bark)
 }
 const P=Array.from({length:14},(_,j)=>trunk(j/13))
 b.stem(P,P.map((p,j)=>.115*(1-j/14)**1.2+.005),lod?8:14,bark)
 for(let j=0;j<(atHall?7:9);j++){
  let f=.135+j*(atHall?.117:.088),a=twist+j*phi
  let L=(atHall?.65:.86)*(1-.72*f),p=trunk(f)
  let knot=move(p,a-.29,L*.47,.18),top=move(knot,a+.26,L*.55,.09)
  b.stem([p,knot,top],[.054*(1-.63*f),.033,.013],6,bark)
  for(let k=-1;k<2;k++){
   const u=a+k*1.29,tip=move(top,u,L*R(.28,.54),R(.07,.21))
   b.stem([top,tip],[.018,.005],4,bark)
   cloud(b,tip,(atHall?.342:.435)*R(.84,1.09)*(1-.31*f),R(.152,.231),seed+41*j+331*(k+1),lod)
  }
 }
 cloud(b,trunk(.988),atHall?.335:.429,.292,seed+513,lod)
}
function boxPot(b,atHall){
 const w=atHall?1.29:1.39,d=atHall?1.29:1.98,c=atHall?0xd6d6c9:0xbabdbc
 const foot=atHall?.229:.17
 for(const i of [-1,1])for(const j of [-1,1]){
  const X=i*(w/2-.196),Y=j*(d/2-.196)
  b.box(X,Y,.073,foot+.049,foot+.049,.103,c,.017)
  b.box(X,Y,.168,foot-.041,foot-.041,.149,c,.014)
  b.box(X,Y,.25,foot+.026,foot+.026,.048,c)
 }
 b.box(0,0,.293,w-.133,d-.133,.075,c,.014)
 b.box(0,0,.441,w-.085,d-.085,.248,c,.02)
 b.box(0,0,.579,w-.05,d-.05,.056,c,.01)
 for(const side of [-1,1]){
  b.box(side*(w-.076)/2,0,.629,.076,d,.086,c)
  b.box(0,side*(d-.076)/2,.629,w-.152,.076,.086,c)
  for(let dir of [0,1]){
   // Raised frames and small enamel cartouches on all four faces.
   const span=(dir?w:d)-.25,offset=(dir?d:w)*.5-.042
   const piece=(a,z,l,r,h,depth,color)=>dir?b.box(a,side*(offset+depth),z,l,r,h,color):b.box(side*(offset+depth),a,z,r,l,h,color)
   piece(0,.45,span,.014,.198,.003,atHall?0x808575:0x919b9e)
   for(let k of [-1,1]){
    piece(0,.45+k*.101,span+.041,.028,.025,.01,c)
    piece(k*span*.5,.45,.025,.028,.18,.01,c)
   }
   planterRelief(b,side,dir,span,offset,atHall)
  }
 }
 b.box(0,0,.62,w-.15,d-.15,.074,0x54402d)
 const R=rng(82)
 for(let i=0;i<560;i++){
  const x=R(-.5,.5)*(w-.19),y=R(-.5,.5)*(d-.19),h=R(.025,.06)
  b.blade(v(x,y,.656),i*phi,.056,.018,h,.005,atHall?0x6c9029:0x435923,R(.44,1.14),true)
 }
}
function bed(b,center,seed,lod){
 const R=rng(seed)
 const w=2.76,d=3.76
 b.box(0,0,.047,w-.1,d-.1,.067,0x655337)
 for(let i of [-1,1]){
  b.box(i*(w-.078)/2,0,.063,.078,d,.089,center?0xac7051:0xd4d2bf)
  b.box(0,i*(d-.078)/2,.063,w-.156,.078,.089,center?0xac7051:0xd4d2bf)
 }
 // Fine turf with drier mulch below the culms.
 if(center){
  for(let s of [-1,1]){
   for(let j=-6;j<=6;j++)cloud(b,v(s*1.103,j*.26,.188),.231,.209,seed+27*(j+12)+s,lod)
   for(let j=-3;j<=3;j++)cloud(b,v(j*.26,s*1.584,.181),.233,.215,seed+34*(j+10)+s,lod)
  }
 }
 if(lod>0){b.box(0,0,.081,w-.15,d-.15,.01,0x647b27,.002);return}
 for(let j=0;j<42;j++)for(let i=0;i<32;i++){
  const x=(i-15.5)*.081,y=(j-20.5)*.085
  let inside=hypot(x,y)<R(.36,.68),k=R(.56,1.21)
  const c=inside?0x796138:(j+i)%3?0x71882d:0x839b36
  b.quad(...[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,w])=>b.pt(v(x+.04051*u,y+.04251*w,.085),c,.74+.15*k)))
  for(let n=0;n<4;n++)b.blade(v(x+R(-.039,.039),y+R(-.04,.04),.086),n*phi+i,.042,.008,inside?.018:R(.035,.088),.008,c,k,true)
 }
}
function gravel(b,r,seed){
 const R=rng(seed)
 for(let j=0;j<460;j++){
  const a=j*phi,len=sqrt(R(.009,(r-.135)**2))
  let t=radial(a,len,.347)
  if(j%4===0)b.blade(t,R(0,tau),.068,.021,.007,.004,0x9d8546,R(.47,.91),false)
  else b.blade(t,a,R(.024,.057),.013,R(.01,.038),.008,j%3?0x5b6629:0x967145,R(.48,.94),true)
 }
}
// Soft contact at the foot of each planted bed, including on the low graphics preset.
function occlusion(parent){
 const pos=[],colors=[],indices=[]
 function spot(x,y,z,w,d,amount){
  let center=pos.length/3
  pos.push(x,y,z);colors.push(.028,.018,.009,amount)
  for(let k=0;k<3;k++){
   let factor=[.54,.82,1][k]
   for(let j=0;j<32;j++){
    let a=tau*j/32,t=(j+1)%32,b=center+1+k*32
    let c=cos(a),s=sin(a)
    pos.push(x+w*factor*Math.sign(c)*sqrt(Math.abs(c)),y+d*factor*Math.sign(s)*sqrt(Math.abs(s)),z)
    colors.push(.028,.018,.009,amount*[.88,.36,0][k])
    if(!k)indices.push(center,b+j,b+t)
    else indices.push(b+j-32,b+j,b+t,b+j-32,b+t,b+t-32)
   }
  }
 }
 for(const [x,y]of [[-44.895,52.925],[-44.895,37.23],...planters]){
  const d=x<-25?.645:.99
  spot(x-.09,y+.05,.038,.91,d+.29,.74)
  for(const i of [-1,1])for(const j of [-1,1])spot(x+i*(x<-25?.449:.499),y+j*(d-.196),.039,.23,.23,.89)
 }
 for(const [x,y] of [[6.45,67.96],[8.35,65.48]])spot(x-.051,y,.042,.64,.53,.72)
 spot(6.62,63.18,.04,.282,.252,.58)
 for(const [x,y] of [[-10.21,59.62],[-11.96,64.61],[-9.72,68.35],[-7.31,74.72],[-2.5,59.38],[.28,62.37],[-1.36,70.53],[.28,67.75],[-6.07,64.42]])spot(x,y,-.046,.47,.46,.65)
 spot(-52.61,60.79,.027,1.58,1.44,.67)
 spot(-43.98,59.37,.036,.561,.573,.63)
 spot(-49.78,57.036,.073,.48,.358,.61)
 for(const y of [36.22,44.42,53.31]){
  const x=y===44.42?-45.9:-47.19
  spot(x-.09,y,.039,1.7,2.09,.43)
  spot(x,y,.088,.93,1.18,.57)
 }
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));geom.setAttribute('color',new T.Float32BufferAttribute(colors,4));geom.setIndex(indices)
 const o=new T.Mesh(geom,new T.MeshBasicMaterial({vertexColors:true,depthWrite:false,transparent:true,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}))
 parent.add(o)
}
// Details at the two garden corners seen from over the pond (08_2).
// Dimensions are estimates from 05_5. All coordinates use the surveyed XY plane.
const blueGreen=0x195449,cast=0x113e37,patina=0x367461
function lanternPost(b,level){
 const n=level===0?16:10
 b.turn(0,0,[[-.13,.159],[.036,.159],[.046,.143],[.084,.154],[.106,.152],[.127,.125],[.242,.101],[.262,.113],[.297,.109],[.352,.073],[.49,.064],[.536,.076],[.568,.074],[.604,.047],[2.142,.035],[2.191,.055],[2.224,.05],[2.265,.036],[2.478,.031]],n,blueGreen)
 for(const z of [.117,.315,.54,2.217])b.turn(0,0,[[z,.065],[z+.011,z>.4?.082:.115],[z+.022,.066]],n,patina)
 if(!level)for(let i=0;i<10;i++){
  const u=i*tau/10
  b.stem([radial(u,.061,.344),radial(u,.052,.511)],[.009,.007],4,cast)
 }
 for(const side of [-1,1]){
  const seg=[]
  for(let i=0;i<=8;i++){
   let t=i/8
   seg.push(v(side*(.031+.345*sin(t*1.56)),0,2.153+.126*t-.093*sin(t*PI)))
  }
  b.stem(seg,seg.map((_,i)=>.021-.0004*i),7,blueGreen)
  let knot=[]
  for(let i=0;i<=12;i++){
   const a=tau*i/12
   knot.push(v(side*(.155+.094*cos(a)),0,2.175+.072*sin(a)))
  }
  b.stem(knot,knot.map(()=>.009),4,cast)
 }
 for(const side of [-1,1,0]){
  const x=side*.374,z=side?2.253:2.492
  b.turn(x,0,[[z,.034],[z+.05,.054],[z+.08,.103],[z+.104,.104],[z+.117,.09]],8,blueGreen)
  b.turn(x,0,[[z+.109,.086],[z+.343,.146]],6,0xc4d8cc)
  for(let j=0;j<6;j++){
   const a=j*tau/6
   b.stem([v(x+.09*cos(a),.09*sin(a),z+.102),v(x+.151*cos(a),.151*sin(a),z+.35)],[.009,.011],5,cast)
  }
  b.turn(x,0,[[z+.333,.151],[z+.349,.174],[z+.372,.184],[z+.396,.116],[z+.461,.047],[z+.482,.026],[z+.492,.036],[z+.511,.02],[z+.557,.004]],6,blueGreen)
  b.turn(x,0,[[z+.362,.184],[z+.373,.187],[z+.381,.16]],6,patina)
 }
}
function bin(b){
 const steel=0x4d3932,red=0x92332b
 for(const s of [-1,1]){
  b.box(s*.273,0,.532,.035,.044,.948,steel)
  b.box(s*.273,0,.089,.091,.42,.052,steel)
  b.box(s*.131,0,.399,.245,.414,.576,s<0?red:0x842820)
  b.box(s*.131,0,.691,.25,.425,.031,steel)
  b.box(s*.131,0,.709,.217,.34,.016,0x201e16)
  for(let k=0;k<2;k++){
   let shift=.236*s
   let P=[v(-.331,k?.0:shift,k?.994:.914),v(.331,k?.0:shift,k?.994:.914)]
   b.stem(P,[.018,.018],5,steel)
  }
  let row
  for(const t of [0,.25,.5,.75,1]){
   let y=t*s*.263,z=1.008-.079*t*t
   const ids=[-.338,.338].map(x=>b.pt(v(x,y,z),0xad3c30))
   if(row)b.quad(row[0],row[1],ids[1],ids[0])
   row=ids
  }
 }
 b.box(0,0,.12,.561,.44,.042,steel)
}
function cornerPot(b){
 const ivory=0xe5d6b5,gilt=0xb2975d
 b.turn(0,0,[[.024,.349],[.063,.382],[.087,.373],[.116,.32],[.154,.285],[.226,.261],[.273,.299],[.301,.37],[.358,.407],[.569,.512],[.59,.546],[.633,.54],[.655,.482],[.594,.459]],36,ivory)
 b.turn(0,0,[[.326,.404],[.346,.417],[.37,.407]],32,gilt)
 b.turn(0,0,[[.59,.457],[.593,0]],30,0x49331d)
 for(let j=0;j<6;j++){
  const a=j*tau/6
  let row
  for(let k=0;k<=16;k++){
   const t=(k/16-.5)*.782,h=.086*sqrt(1-(k/8-1)**2)
   const pts=[-1,1].map(s=>b.pt(radial(a+t,.466+s*h*.495,.463+s*h),gilt))
   if(row)b.quad(row[0],row[1],pts[1],pts[0])
   row=pts
  }
 }
 b.stem([v(0,0,.59),v(0,0,1.331)],[.067,.029],8,0x654c2f)
}
function myrtle(b,lod){
 for(let j=0;j<17;j++){
  const t=j/17,a=phi*j,r=.362-.22*t
  cloud(b,radial(a,.281*(1-t),.85+t*.801),r*1.126,r*1.172,281+j*73,lod)
 }
}
function spotlight(b){
 b.turn(0,0,[[.02,.036],[.211,.023]],8,0x333632)
 b.turn(0,0,[[.139,.066],[.213,.12],[.236,.126],[.238,.11],[.227,0]],14,0x393a35)
 b.turn(0,0,[[.238,.099],[.239,0]],14,0xa0aba8)
}
// The band is yellow-green with reddish tips in the two opposite panorama faces.
function iris(b,lod,seed,len){
 const n=Math.floor(len*[24,17,10][lod])
 for(let i=0;i<n;i++){
  // Consecutive small seeds give almost identical first Park-Miller samples.
  // Distribute roots across the bed and retain the same plants at lower LOD.
  const R=rng(seed+i*71+900)
  R();R()
  const offset=.36*((i*.41421356+.031*seed)%1-.5)+R(-.028,.028)
  const p=v(offset,((i*.6180339)%1-.5)*(len-.157),.097)
  const h=R(.31,.58),a=R(0,tau)
  for(let j=0;j<(lod===2?6:9);j++){
   const angle=j*phi+a,wide=R(.034,.062)*(1+lod*.29)
   const l=Math.min(R(.088,.186),(.259-Math.sign(cos(angle))*offset)/Math.max(.1,Math.abs(cos(angle))))
   const H=h*R(.92,1.45),d=R(.13,.37)*H
   const roll=R(-.96,.96),col=[0x92a826,0x8d9e2d,0x9fb630,0x758323,0x6f941e,0xb1ac34,0x729427,0x9ea72e,0x986529][j]
   const k=R(.76,1.24)
   if(lod===2){b.blade(p,angle,l,wide,H,d,col,k,true,roll);continue}
   let prev
   const u=radial(angle+PI*.5,wide*cos(roll),wide*sin(roll))
   for(let f of (lod?[0,.52,1]:[0,.26,.49,.74,.91,1])){
    const mid=move(p,angle,l*f*f,H*f-d*f*f)
    const thick=.005+Math.pow(Math.max(0,sin(f*PI)),.72)
    const color=f>.86&&j%4===3?0xaf6e25:col
    const gain=k*(.37+.83*f)
    const row=[b.pt(mid.clone().addScaledVector(u,thick),color,gain*.83),
     b.pt(move(mid,angle+.05,.015*thick),color,gain*1.32),b.pt(mid.clone().addScaledVector(u,-thick),color,gain)]
    if(prev)for(let m=0;m<2;m++)b.quad(prev[m],row[m],row[m+1],prev[m+1])
    prev=row
   }
  }
  if(i%5===2){
   const tip=move(p,a,.05,h*1.09)
   b.stem([p,tip],[.004,.0025],4,0x696628)
   for(let m=0;m<6;m++)b.oval(move(tip,m*phi,.007,-m*.012),m*phi,.026,.015,.069,.022,m%2?0xdb6318:0xac4020,1.09,.54)
  }
 }
}
// Ribs, paired folds and occasional splits are built along arched leaf axes.
// The basal fan is visible in the overhead to the west of the lotus pond.
function broadFan(b,lod){
 const R=rng(3792),N=[27,18,12][lod]
 for(let j=0;j<38;j++){
  const a=j*phi+.16*R(),t=j/38,L=R(1.57,2.39)*(1-.68*t),rise=.38+3.86*t+R(-.16,.24)
  const foot=radial(a,.17+R(0,.19),-.038)
  const rib=u=>move(foot,a,L*(.56*u+.44*u*u),rise*u+(.66+.47*(1-t))*sin(PI*u*.88))
  const path=Array.from({length:9},(_,n)=>rib(n/8))
  b.stem(path,path.map((p,i)=>.053-.0063*i),lod===0?6:4,0x819239)
  const c=[0x477125,0x688c32,0x335c1d,0x51772a,0x6f9130][j%5]
  for(let side of [-1,1]){
   let last,wide=R(.227,.36)*[1,1.08,1.16][lod]
   for(let i=0;i<=N;i++){
    let u=i/N,f=.34+.656*u,base=rib(f)
    const w=wide*Math.pow(Math.max(.002,sin(u*PI)),.49)
    const mid=move(rib(f+.032*w),a+side*PI/2,w*.62,w*.111)
    const end=move(rib(f+.113*w),a+side*PI/2,w*R(.942,1),w*(.09*cos(u*16)-.19))
    const row=[b.pt(base,0x8eac45,.76),b.pt(mid,c,.81+.29*u),b.pt(end,c,.65+.49*u)]
    if(last){
     b.quad(last[0],row[0],row[1],last[1])
     if(R()>.105||lod===2)b.quad(last[1],row[1],row[2],last[2])
     else b.tri(last[1],row[1],last[2])
    }
    last=row
   }
  }
 }
}
function nearLawn(b,lod,x0,y0,w,d,seed){
 const R=rng(seed),N=Math.ceil(w*6),M=Math.ceil(d*6)
 const dx=w/N,dy=d/M
 let prev
 for(let j=0;j<=M;j++){
  const row=[]
  for(let i=0;i<=N;i++){
   const x=x0+i*dx,y=y0+j*dy
   const tone=.84+.07*cos(3*x+2*y)+.096*cos(7*y-x)+.088*R()
   const q=b.pt(v(x,y,.066+R(-.003,.003)),R()>.1?0x769238:0x9c883b,tone)
   row.push(q)
   if(prev&&i)b.quad(prev[i-1],prev[i],q,row[i-1])
   if(i&&j&&lod<2)for(let n=0;n<(lod===0?6:2);n++){
    b.blade(v(x-R(0,dx),y-R(0,dy),.062),R(0,tau),R(.025,.056),.007,R(.047,.109),R(.016,.033),R()>.26?0x748f2a:0x979335,R(.58,1.32),true)
   }
  }
  prev=row
 }
}
function sparseBorder(b,lod,start,end,seed){
 const R=rng(seed),length=hypot(end[0]-start[0],end[1]-start[1])
 const n=Math.ceil(length*[8,5,3][lod])
 for(let i=0;i<n;i++){
  let t=(i+R(.05,.95))/n
  let x=start[0]*(1-t)+end[0]*t+R(-.071,.071),y=start[1]*(1-t)+end[1]*t+R(-.071,.071)
  const h=R(.092,.216)
  let root=v(x,y,.039),p=move(root,i,.056,h)
  b.stem([root,p],[.006,.002],3,0x516022)
  for(let j=0;j<[14,9,6][lod];j++){
   const a=phi*j+i,l=R(.042,.101)*(1+lod*.28)
   const c=R()>.32?0x728f27:0x94a446
   b.blade(root.clone().lerp(p,R(.25,1)),a,l,l*.263,l*.54,.013,c,R(.52,1.11),true,.6)
  }
  if(i%4===1)for(let j=0;j<5;j++)b.blade(p,1.256*j,.024,.012,.021,.017,0xf5f3d9,1,true)
 }
}
function surveyGarden(add,plant,solid,grid){
 function block(x,y,w,d){
  if(!grid)return
  for(let i=Math.round(10*(184+x-w/2));i<=Math.round(10*(184+x+w/2));i++)
   for(let j=Math.round(10*(184-y-d/2));j<=Math.round(10*(184-y+d/2));j++)grid[4000*j+i]=255
 }
 for(let [x,y]of [[-46.27,55.91],[-56.95,57.09],[-13.02,57.19]]){
  add(x,y,0,solid,lanternPost,2);block(x,y,.24,.24)
 }
 for(let [x,y] of [[-55.95,57.06],[-13.8,57.12]])add(x,y,0,solid,spotlight,1)
 // The kerb and the two fixtures are on the grass, outside of the ramp approach.
 add(-13.33,56.68,0,solid,b=>b.box(0,0,.048,2.52,.082,.073,0xd6d6cb),1)
 add(-13.33,56.68,0,plant,(b,lod)=>sparseBorder(b,lod,[-1.20,.18],[1.21,.18],582))
 add(-49.78,57.036,0,solid,bin,1);block(-49.78,57.036,.606,.432)
 add(-43.98,59.37,0,solid,cornerPot,1)
 add(-43.98,59.37,0,plant,myrtle);block(-43.98,59.37,.79,.79)
 add(-52.61,60.79,0,plant,broadFan);block(-52.61,60.79,1.08,1.08)
 // Raised kerb runs from the bamboo bed to the return along the north wall.
 add(-47,56,0,solid,(b,lod)=>{
  nearLawn(b,lod,-1.57,-.811,2.76,1.54,5308)
  nearLawn(b,lod,-10.46,.73,13.22,2.64,5422)
  b.box(1.15,-.012,.061,.079,1.66,.085,0xdedfd7)
  b.box(-1.53,-.012,.061,.079,1.66,.085,0xdedfd7)
  b.box(1.95,.743,.06,1.6,.079,.09,0xdedfd7)
  b.box(-6.001,.746,.06,8.962,.077,.086,0xdedfd7)
  b.box(-10.445,1.146,.061,.077,.85,.086,0xdedfd7)
  b.box(2.712,3.021,.06,.076,.539,.084,0xdedfd7)
  b.box(2.733,1.746,.06,.076,2.02,.084,0xdedfd7)
 })
 add(-47,56,0,plant,(b,lod)=>{
  sparseBorder(b,lod,[.97,-.71],[.97,.878],5)
  sparseBorder(b,lod,[1.01,.919],[2.52,.923],137)
  sparseBorder(b,lod,[2.54,.94],[2.54,2.49],812)
  sparseBorder(b,lod,[-1.43,.953],[-2.22,.953],752)
  sparseBorder(b,lod,[-3.25,.95],[-9.49,.95],782)
 })

}
export function courtyard21(terrain,LC,lawn,grid){
 const g=new T.Group();g.name='Sân trước Nhà Kiếng và đền thờ';terrain.add(g)
 occlusion(g)
 const wind={value:0}
 const plant=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.84})
 plant.onBeforeCompile=s=>{
  s.uniforms.time21=wind
  s.vertexShader='uniform float time21;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   float leafy=smoothstep(.006,.094,color.g-color.r);
   vec3 garden28=position;
   #ifdef USE_INSTANCING
    garden28=(instanceMatrix*vec4(garden28,1.)).xyz;
   #endif
   float phase28=dot(garden28.xy+modelMatrix[3].xz*vec2(1.,-1.),vec2(.412,.176));
   float gust28=sin(time21+phase28)+.24*sin(2.1*time21-.83*phase28);
   float sway=leafy*smoothstep(.08,2.63,garden28.z)*.029;
   transformed.x+=sway*gust28+.006*leafy*smoothstep(.08,.48,garden28.z)*sin(2.2*time21+4.3*phase28);
   transformed.y+=sway*.44*sin(.76*time21+.81*phase28);
   `)
  s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',`
   #include <emissivemap_fragment>
   float leaves28=smoothstep(.002,.07,vColor.g-vColor.r);
   vec3 sun28=normalize(mat3(viewMatrix)*vec3(24.,44.,19.));
   float through28=pow(max(0.,dot(normalize(-vViewPosition),sun28)),3.);
   float thin28=1.-abs(dot(normal,sun28));
   totalEmissiveRadiance+=vColor.rgb*vec3(.94,1.04,.73)*(.073+.228*thin28+.42*through28)*leaves28;
   `)
 }
 const solid=new T.MeshStandardMaterial({vertexColors:true,roughness:.75,side:T.DoubleSide})
 solid.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 yardP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nyardP=position;')
  s.fragmentShader='varying vec3 yardP;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec3 cell=fract(floor(yardP*173.0)*vec3(.103,.193,.127));
   cell+=dot(cell,cell.zyx+31.71);
   float sand=fract((cell.x+cell.y)*cell.z)-.5;
   diffuseColor.rgb*=.96+.2*sand+.053*sin(yardP.z*44.+1.9*sin(yardP.y*6.));
  `)
 }
 const items=[],groups=[]
 function add(x,y,z,kind,builder,count=3,angle=0,maxRange=73,extents=null){
  const levels=[]
  for(let i=0;i<count;i++){
   const b=new Batch();builder(b,i)
   const o=new T.Mesh(b.finish(),kind);o.position.set(x,y,z);o.rotation.z=angle;o.receiveShadow=true
   o.castShadow=i===0;o.layers.enable(7);o.updateMatrix();o.matrixAutoUpdate=false;g.add(o);levels.push(o)
  }
  items.push({x,y,levels,maxRange,extents})
 }
 // Leave a continuous aisle just outside the step at x=-49.114.
 for(const [j,y] of [36.22,44.42,53.31].entries()){
  const x=j===1?-45.9:-47.19
  add(x,y,0,solid,(b,lod)=>bed(b,j===1,71+j,lod))
  add(x,y,0,plant,(b,lod)=>j===1?cycad(b,lod,137):bamboo(b,lod,192+j*301))
 }
 for(const [j,[x,y]] of [[-44.895,52.925],[-44.895,37.23],...planters].entries()){
  add(x,y,0,solid,b=>boxPot(b,j<2),1)
  add(x,y,0,plant,(b,lod)=>bonsai(b,lod,135+j*772,j<2))
 }
 for(const [i,[x,y,h,w,l,base]] of LC.trees.entries()){
  if(base>.33&&base<.35)add(x,y,0,solid,b=>gravel(b,[1.455,1.106,1.164,1.103,1.163,1.451,1.083,1.52,1.50,1.519][l],i*7),1)
 }
 terrace23(add,plant,solid,grid,iris)
 roof24(add)
 facade24(add,grid)
 surveyGarden(add,plant,solid,grid)
 // Spatial bins keep nearby foliage detailed without drawing every plant in the garden.
 function scatter(material,build,rows,n,range){
  const bins=new Map(),size=7
  for(const [m,k] of rows){
   const x=size*Math.round(m.elements[12]/size),y=size*Math.round(m.elements[13]/size),key=x+':'+y
   if(!bins.has(key))bins.set(key,{x,y,poses:[]})
   bins.get(key).poses.push([m,k])
  }
  const geometries=Array.from({length:n},(_,i)=>{const b=new Batch();build(b,i);return b.finish()})
  for(const {x,y,poses} of bins.values()){
   const levels=geometries.map((geo,l)=>{
    const mesh=new T.InstancedMesh(geo,material,poses.length)
    poses.forEach(([m,k],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(k,k,k))})
    mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;mesh.computeBoundingSphere()
    mesh.receiveShadow=true;mesh.castShadow=l===0
    if(l===n-1)mesh.layers.enable(7)
    mesh.matrixAutoUpdate=false;g.add(mesh)
    return mesh
   })
   items.push({x,y,levels,maxRange:range,scatter:true})
  }
 }
 const firstGarden=items.length
 garden25(add,scatter,plant,solid,grid,cloud,lanternPost)
 for(let i=firstGarden;i<items.length;i++){
  const item=items[i],first=item.levels[0]
  item.garden=true
  // A distant proxy for the water pass shares the low detail geometry. In the main
  // pass the draw remains the normal distance-selected mesh, including all veins.
  if(item.levels.length>1){
   for(let o of item.levels)o.layers.disable(7)
   const proxy=item.levels.at(-1).clone()
   proxy.layers.set(7);proxy.castShadow=false;proxy.receiveShadow=false
   g.add(proxy);item.proxy=proxy
  }
  if(!item.scatter&&first.geometry.boundingSphere.radius<5)item.small=true
 }
 // Use the original placement matrices for the shrubs. Each LOD shares its mesh.
 // The small shrubs are centred on the transform, tall shrubs are rooted at its base.
 const pools=Array.from({length:5},()=>[])
 for(const [,,kind,,uv,poses,id]of LC.meta){
  if(kind!=='Lòng tán'&&!(kind==='tree'&&id>=13))continue
  for(const m of poses){
   // Keep the two turns of the paved path behind the grave open.
   if(m[13]>130&&lawn&&[-.42,0,.42].some(dx=>lawn[Math.round((184-m[13])*10)*4000+Math.round((184+m[12]+dx)*10)]<50))continue
   let slot=kind==='tree'?id-13:3+(pools[3].length>pools[4].length?1:0)
   const mat=new T.Matrix4().fromArray(m)
   pools[slot].push({mat,x:m[12],y:m[13]})
  }
 }
 for(const [i,rows] of pools.entries()){
  if(!rows.length)continue
  const levels=[]
  for(let l=0;l<3;l++){
   const b=new Batch(),seed=67+i*117,R=rng(seed)
   if(i<3){
    for(let j=0;j<8;j++){
     const a=j*phi+i,tip=radial(a,.262*sqrt(j/8),.813-.057*j)
     b.stem([v(0,0,0),radial(a,.095,.252),tip],[.028,.012,.005],5,0x634832)
     cloud(b,tip,R(.235,.293),R(.199,.31),seed+91*j,l)
    }
   }else{
    b.stem([v(0,0,-.68),v(0,0,0)],[.047,.019],4,0x563722)
    cloud(b,v(0,0,-.078),.647,.717,seed,l,true)
   }
   const o=new T.InstancedMesh(b.finish(),plant,rows.length)
   o.receiveShadow=true;o.castShadow=l===0;o.layers.enable(7);o.frustumCulled=false;o.count=0
   o.instanceMatrix.setUsage(T.DynamicDrawUsage)
   g.add(o);levels.push(o)
  }
  groups.push({rows,levels})
 }
 const forward=new T.Vector3()
 return (camera,q,enclosed)=>{
  g.visible=!enclosed
  if(enclosed)return
  wind.value=(camera.userData?.gardenTime??performance.now()*.001)*1.56
  const X=camera.position.x,Y=-camera.position.z,S=[.54,.82,1][q]
  for(const {x,y,levels,maxRange,scatter,small,garden,proxy,extents} of items){
   const d=extents?hypot(Math.max(0,Math.abs(X-x)-extents[0]),Math.max(0,Math.abs(Y-y)-extents[1])):hypot(X-x,Y-y)
   const falloff=garden&&scatter?.78:1
   let level=d<(scatter?5.1:small?5.8:8)*S?0:d<(scatter?16.6:small?20:24)*S*falloff?1:2
   if(garden&&proxy)proxy.visible=d<Math.min(maxRange,42)
   level=Math.min(level,levels.length-1)
   for(let j=0;j<levels.length;j++)levels[j].visible=level===j&&d<maxRange
  }
  if(camera.getWorldDirection)camera.getWorldDirection(forward)
  const spread=Math.max(.73,Math.tan((camera.fov||62)*PI/360)*(camera.aspect||1.7)+Math.abs(forward.y)*1.3)
  for(const {rows,levels} of groups){
   for(const o of levels)o.count=0
   for(const {mat,x,y} of rows){
    const d=hypot(X-x,Y-y)
    const along=forward.x*(x-X)-forward.z*(y-Y)
    if(d>73||along< -5||Math.abs(forward.z*(x-X)+forward.x*(y-Y))>(along+4)*spread+4)continue
    const o=levels[d<6.6*S?0:d<19*S?1:2]
    o.setMatrixAt(o.count++,mat)
   }
   for(const o of levels){
    o.visible=o.count>0
    if(o.visible){o.instanceMatrix.clearUpdateRanges();o.instanceMatrix.addUpdateRange(0,o.count*16);o.instanceMatrix.needsUpdate=true}
   }
  }
 }
}
