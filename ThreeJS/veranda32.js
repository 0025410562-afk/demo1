// House 30, looking from the yard, and 14, looking out past the table.
// XY floor metres in the rotated frame of the old house.
const A=-118.054*Math.PI/180,c=Math.cos(A),s=Math.sin(A)
const chairs=[[-1.78,-1.03,-1.48],[-.12,-1.03,1.48],[-.939,-.374,Math.PI]]
export function site32(x,y){return [57.86+c*x-s*y,-20.44+s*x+c*y]}
export function woodwork32({B,set,beam}){
 const wood=0x573327,edge=0x784530,grain=0x653d2c
 // Seat, apron, cross stretchers, raked stiles and shaped crest rail.
 for(const [u,v,turn] of chairs){
  set(u,v,turn)
  for(let side of [-1,1]){
   B(side*.171,0,.37,.031,.374,.06,wood)
   B(0,side*.169,.367,.345,.028,.064,wood)
   B(side*.174,.164,.194,.034,.036,.388,grain)
   beam(side*.174,-.159,.002,side*.174,-.207,.839,.036,wood)
   B(side*.174,-.005,.165,.023,.342,.028,edge)
   B(side*.174,-.207,.842,.043,.044,.038,edge,'w','knob')
  }
  B(0,-.176,.157,.352,.025,.032,wood)
  B(0,0,.414,.403,.397,.035,grain)
  B(0,.191,.398,.398,.014,.015,edge)
  for(let k=-8;k<=8;k++){
   const x=k*.019,z=.835-.024*Math.cos(k*.52)
   B(x,-.198,(.582+z)*.5,.0192,.022,z-.582,grain,'w','box',0,.061)
   B(x,-.206,z,.0194,.028,.016,edge)
  }
 }
 set()
 // Lamp directly above the entrance: porcelain shade, suspended
 // cylinder and a cage with two hoops, seen from below in 14_2.
 B(0,-1.073,3.763,.015,.015,.99,0x43312a,'b','rod')
 for(let [h,d,t,col,mat] of [[3.555,.15,.039,wood,'w'],[3.488,.055,.117,0xa87b44,'b'],[3.389,.286,.052,0xeee0b9,'p'],[3.355,.205,.025,0xd7c4a1,'p'],[3.244,.128,.196,0xf3d9a1,'p'],[3.137,.166,.036,0x473025,'b'],[3.105,.145,.031,0xe4cca6,'p']]){
  B(0,-1.073,h,d,d,t,col,mat,'rod')
 }
 for(let i=0;i<10;i++){
  const t=i*Math.PI/5
  B(.073*Math.cos(t),-1.073+.073*Math.sin(t),3.239,.007,.007,.2,0x5e4434,'b','rod')
 }
 // The covered earthenware jar sits OUTSIDE the railing on the right.
 B(6.6,-3.246,-.334,.809,.809,.845,0x954f34,'p','jar')
 for(let k=0;k<4;k++)B(6.6,-3.246,.481+k*.005,.51-.005*k,.51-.005*k,.006,k%2?0x7e452c:0xb16847,'p','rod')
 B(6.6,-3.246,.509,.486,.486,.029,0x8d7366,'b','rod')
 B(6.6,-3.246,.532,.111,.111,.03,0x956e54,'b','knob')
}
function paving(b,l){
 let state=14431
 const rnd=()=>((state=Math.imul(state,16807)>>>0)/4294967296)
 const base=.068
 const tile=(x,y,X,Y,z,col,g=1)=>{
  const a=b.pt({x,y,z},col,g*.94),d=b.pt({x:X,y,z},col,g)
  b.quad(a,d,b.pt({x:X,y:Y,z},col,g*1.024),b.pt({x,y:Y,z},col,g))
 }
 // The joint is a shallow groove with two light-catching side faces.
 b.box(0,-5.565,-.018,17.14,5.712,.158,0x887260,.003)
 for(let i=0;i<42;i++)for(let j=0;j<14;j++){
  const left=-8.57+17.14*i/42,lo=-8.421+5.712*j/14
  const h=base+(rnd()-.5)*.002
  const g=(.86+.18*rnd())*(.97+.043*Math.sin(.72*i+.392*j))*(j===13?.78:1)
  const col=[0xcc835e,0xd38c67,0xdf966f,0xd58a69,0xd88861,0xd68b68][Math.floor(rnd()*6)]
  const x=left+.004,y=lo+.004,X=left+.4041,Y=lo+.404
  tile(x,y,X,Y,h,col,g)
  if(!l){
   let last
   for(const [a,t] of [[.002,.061],[0,h]]){
    const row=[[x-a,y-a],[X+a,y-a],[X+a,Y+a],[x-a,Y+a]].map(([x,y])=>b.pt({x,y,z:t},col,g*(a?.55:.89)))
    if(last)for(let k=0;k<4;k++){const n=(k+1)%4;b.quad(last[k],last[n],row[n],row[k])}
    last=row
   }
  }
 }
}
function planter(b){
 const ivory=0xe2d2b6,ochre=0xb87b41
 for(let k=0;k<6;k++)b.box(.264*Math.cos(k*Math.PI/3),.264*Math.sin(k*Math.PI/3),.047,.134,.123,.094,0xcfc5b5)
 b.turn(0,0,[[.079,.33],[.104,.352],[.125,.344],[.155,.301],[.192,.309],[.218,.342],[.247,.33],[.474,.451],[.492,.473],[.536,.47],[.55,.429],[.459,.398]],48,ivory)
 for(let [h,r] of [[.104,.353],[.219,.346],[.473,.458],[.53,.478]])b.turn(0,0,[[h-.008,r-.005],[h,r],[h+.009,r-.003]],48,ochre)
 b.turn(0,0,[[.462,.408],[.462,0]],48,0x483220)
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4
  const pt=(u,z,d,g)=>{let r=.335+.534*(z-.247)+d;return b.pt({x:r*Math.cos(a+u),y:r*Math.sin(a+u),z},ochre,g)}
  const o=pt(0,.36,.022,1.2)
  let last
  for(let j=0;j<=32;j++){
   const t=j*Math.PI/16,r=.073+.014*Math.cos(8*t)
   const m=pt(r*Math.cos(t)*2.45,.36+r*Math.sin(t),.007,.98+.12*Math.cos(t))
   if(j)b.tri(o,last,m)
   last=m
  }
 }
}
export function yard32({add,scatter,pose,plant,stone,hedge,foliage,cloud,grid}){
 add(...site32(0,0),0,stone,paving,2,A,77)
 // A break in the hedge on the right preserves the existing village footpath.
 const stems=[]
 function strip(x,y,X,Y){
  const count=Math.ceil(Math.hypot(X-x,Y-y)/.279)
  for(let j=0;j<=count;j++){
   const f=j/count,w=1.38+.084*Math.sin(4.73*j)
   const [u,v]=site32(x+(X-x)*f,y+(Y-y)*f)
   stems.push(pose(u,v,-.02,j*2.401,w,w,w*(1+.112*Math.cos(j*4.5)),.74+.18*Math.sin(j*6.1)))
  }
 }
 strip(-8.49,-8.78,8.54,-8.78)
 strip(-8.84,-8.41,-8.84,-4.78)
 strip(8.84,-8.41,8.84,-6.67)
 scatter(plant,hedge,stems,3,65)
 for(let side of [-1,1]){
  const [x,y]=site32(2.42*side,-7.91)
  add(x,y,.068,stone,planter,1,0,56)
  add(x,y,.544,plant,(b,l)=>foliage(b,l,914+side*109,1.89+.069*side,cloud,true),3,0,57)
 }
 // Match the floor in the navigable side aisles, and block the railing,
 // chairs and jar even when the highest detail geometry is culled.
 for(let i=435;i<=650;i++)for(let j=-332;j<=-60;j++){
  const h=i*.1-57.86,d=j*.1+20.44,x=c*h+s*d,y=c*d-s*h,u=Math.abs(x)
  const k=1840+i+(1840-j)*4000
  if(y> -8.42&&y< -2.8&&u<8.57&&grid[k]!==255)grid[k]=7
  if(y> -2.66&&y<-.2&&u<7.25&&grid[k]===255){
   if(u>5.44&&u<6.57||x>-1.96&&x<2.10)grid[k]=40
  }
  if(u<6.83&&Math.abs(y+2.224)<.095||Math.hypot(x-6.6,y+3.246)<.397||
   Math.hypot(u-2.42,y+7.91)<.48||Math.hypot(x+.954,y+.882)<.54||
   chairs.some(([a,b])=>Math.hypot(x-a,y-b)<.256)||
   (Math.abs(y+8.78)<.348&&u<8.67)||
   (Math.abs(u-8.84)<.32&&y> -8.61&&y<(x>0?-6.54:-4.65)))grid[k]=255
 }
}
