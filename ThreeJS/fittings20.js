import * as T from 'three'
import {lotus20,inscription20} from './measured20.js'

// Dimensions from the front and oblique details, metres relative to the floor.
// Keep all parts in the same batches and reflection layers as the main altar.
export function fittings20({group,finish,put,box,egg,turn,line,curve,frame,ring,panel,contact,china,wood,glass,gold}){
 const sides=[-1,1],pi=Math.PI,tau=2*pi,S=Math.sin,C=Math.cos
 const teak=0xab582f,honey=0xc2713f,son=0x561f19,lim=0x351417,ink=0x1b191a,brass=0xe0b15e,shiny=0xffde98
 const plain=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.67})
 plain.name='Giấy, chân nhang và vật dụng'
 let seed=20
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 function relief(parts,x,y,z,w,h,W,H,depth,b,c,mat){
  for(const rings of parts){
   const [outline,...piercings]=rings.map(r=>r.map(([a,b])=>new T.Vector2((a/W-.5)*w,(.5-b/H)*h)))
   const shape=new T.Shape(outline)
   shape.holes=piercings.map(h=>new T.Path(h))
   const g=new T.ExtrudeGeometry(shape,{depth,bevelThickness:b,bevelSize:b*.56,bevelSegments:1})
   // Extruded side faces are stained darker inside the routed channels.
   const a=g.attributes.normal
   put(g,mat,c,x,y,z,0,pi/2)
   const color=g.attributes.color
   for(let i=0;i<a.count;i++){
    const ao=.54+.46*Math.abs(a.getY(i))
    color.setXYZ(i,color.getX(i)*ao,color.getY(i)*ao,color.getZ(i)*ao)
   }
  }
 }
 group('Giá gỗ · chân sen đục xuyên và khung bằng',20)
 const ex=3.132
 for(const k of sides){
  const u=ex+k*.232
  box(u,1.932,.538,.036,.049,1.055,teak,wood,.003)
  line([u,2.27,.039],[u,1.945,.632],.021,teak,wood,.021,4)
  box(u,2.025,.033,.041,.547,.053,teak,wood,.003)
  box(u,1.882,.924,.043,.163,.039,teak,wood,.004)
  box(u,1.817,.949,.042,.029,.022,teak,wood,.003)
  contact(u,2.011,.009,.196,.756)
 }
 for(const h of [.052,.624,.955])box(ex,1.927,h,.431,.046,.042,teak,wood,.003)
 relief(lotus20,ex,1.933,.338,.429,.533,240,324,.019,.00081,0xc46a35,wood)
 frame(ex,1.911,.338,.44,.548,.009,.011,honey,wood)
 const h=1.238
 box(ex,1.877,h,.744,.061,.588,0x653924,wood,.006)
 // The printed area uses the original photograph. Mouldings, pearls and scrolls are geometry.
 panel('rank',[205,90,1164,145,1140,806,203,810],ex,1.844,h,.649,.493,0)
 for(const [w,d,b,y,c] of [[.744,.028,.048,1.835,0x78402a],[.747,.011,.004,1.817,0xb17c54],[.706,.012,.008,1.816,0xdda668],[.69,.008,.009,1.823,0xa26542],[.677,.006,.006,1.83,0xeabc7f],[.658,.007,.007,1.833,0xb16c40]]){
  frame(ex,y,h,w,w-.156,b,d,c,gold)
 }
 for(let side of sides)for(let r=0;r<2;r++){
  const L=r?.548:.723,steps=r?13:17
  const point=(u,t,y)=>r?[ex+side*(.36+t),y,h+u]:[ex+u,y,h+side*(.282+t)]
  for(let j=0;j<steps;j++){
   let p=(j+.5)*L/steps-L*.5
   const scroll=Array.from({length:13},(_,i)=>{
    let a=i*.538-.72,d=.0097*(1-i/15)
    return point(p+.0126*C(a)*(1-i/15),S(a)*d,1.816-.002*C(a))
   })
   curve(scroll,.00135,0xbd8359,gold,12,5)
   egg(...point(p-.014,.001,1.817),r?.004:.007,.003,r?.007:.004,0xc78b5f,gold,0,0,7)
  }
  for(let j=0;j<(r?52:68);j++){
   let a=(j+.5)/(r?52:68)-.5
   egg(...point(a*(r?.496:.65),-.033,1.827),.00225,.0024,.00225,shiny,gold,0,0,6)
  }
 }
 finish()
 group('Quỹ tu bổ · tủ sơn, khe nhận và chữ nổi',20)
 const x=-2.979,y=2.055
 for(let i of sides)for(let j of sides){
  const u=x+.236*i,v=y+.182*j
  contact(u,v,.01,.216,.183)
  box(u,v,.026,.095,.085,.042,son,wood,.007)
  // Scalloped block feet with a narrow waist, square tongue at the top.
  const s=new T.Shape()
  s.moveTo(-.048,.172);s.lineTo(.045,.172)
  s.bezierCurveTo(.076,.13,.007,.101,.03,.068)
  s.lineTo(.042,.041);s.lineTo(-.04,.041)
  s.bezierCurveTo(-.019,.102,-.012,.1,-.048,.172)
  const g=new T.ExtrudeGeometry(s,{depth:.069,bevelThickness:.003,bevelSize:.003,bevelSegments:2})
  put(g,wood,son,u,v+i*.0345,0,i===1?0:pi,pi/2)
 }
 box(x,y,.536,.599,.439,.664,0x461817,wood,.008)
 for(const [z,w,d,h,c] of [[.167,.611,.462,.025,son],[.186,.645,.48,.015,lim],[.203,.667,.501,.019,son],[.856,.627,.468,.021,lim],[.878,.664,.501,.037,0x411817]])box(x,y,z,w,d,h,c,wood,.005)
 frame(x,1.832,.534,.55,.605,.023,.013,lim,wood)
 frame(x,1.826,.534,.517,.576,.009,.012,son,wood)
 frame(x,1.831,.534,.495,.557,.006,.006,0x79322a,wood)
 box(x,1.832,.746,.178,.008,.023,lim,wood,.004)
 box(x,1.827,.746,.161,.003,.011,0x10090b,plain,.001)
 relief(inscription20,x,1.835,.517,.456,.153,432,144,.0045,.00065,0xffca35,gold)
 finish()
 group('Bên tủ quỹ · khay men, nhang, đèn dầu và phong bì',13)
 // Shallow green rimmed dish. The front strip of the table stays free for the black device.
 const z=.9145,X=x+.08,Y=y+.031
 const ivory=0xfff7e0,green=0x468c39,tea=0xe4decd
 contact(x+.08,Y,.897,.659,.43)
 box(X,Y,.906,.418,.288,.016,ivory,china,.008)
 for(const k of sides){
  box(X+.205*k,Y,.918,.009,.282,.014,green,china,.004)
  box(X,Y+.14*k,.918,.405,.009,.014,green,china,.004)
  box(X+.197*k,Y,.915,.002,.274,.002,0xd8b567,china)
 }
 for(let i=0;i<5;i++){
  const u=X-.126+.063*i,v=Y+.042*S(i*1.74)
  for(let j=0;j<7;j++)egg(u+.017*C(.898*j),v+.017*S(.898*j),z+.0001,.019,.008,.00028,0xe19e90,china,.898*j,0,6)
  egg(u,v,z+.00045,.009,.009,.00048,0xe7ab44,china,0,0,7)
 }
 // Envelope on a shallow saucer, airmail border marked in alternating inks.
 const px=x-.226,py=y+.025
 contact(px,py,.898,.19,.17)
 turn(px,py,.8965,[[0,0],[.043,0],[.067,.012],[.069,.018],[.063,.018],[.039,.009],[0,.009]],ivory,china,28)
 box(px,py,.916,.18,.098,.003,0xfff9f0,plain,.0009)
 for(let k of sides){
  for(let i=0;i<21;i++)box(px+(i-10)*.00834,py+.046*k,.91761,.0044,.005,.0002,i%2?0xc23732:0x213b67,plain,0,.46)
  for(let i=0;i<11;i++)box(px+.087*k,py+(i-5)*.008,.91764,.005,.0044,.0002,i%2?0xc23732:0x213b67,plain,0,.46)
 }
 for(let i=0;i<4;i++)box(px+.026,py-.021+.011*i,.9176,.084,.0007,.0002,0xa19886,plain)
 box(px-.05,py-.022,.9176,.055,.021,.0002,0xd6813d,plain)
 box(px-.059,py+.024,.9176,.04,.003,.0002,0x6696a4,plain)
 // Turned brass holder behind the other vessels. Split each stem at the dyed end.
 const ax=x+.119,ay=y+.103
 contact(ax,ay,z+.001,.162,.132)
 turn(ax,ay,z,[[0,0],[.051,0],[.053,.012],[.047,.02],[.052,.067],[.051,.109],[.045,.131],[.042,.14],[.045,.157],[.052,.166],[.053,.177],[.045,.18],[.04,.169],[.04,.14]],brass,gold)
 for(let [h,r] of [[.013,.051],[.118,.049],[.143,.044],[.158,.046],[.174,.053]])ring(ax,ay,z+h,r,.003,shiny,gold)
 for(let i=0;i<112;i++){
  const a=i*2.39996,r=.038*Math.sqrt((i+.25)/112),u=C(a)*r,v=S(a)*r
  const end=[ax+u*1.37+.005,ay+v*1.29,z+.254+rand()*.029]
  line([ax+u*.918,ay+v*.918,z+.139],end,.00185,i%3?0xe0b474:0xfcd69a,plain,.00156,5)
  if([27,48,82,96].includes(i))line(end,[end[0]+.026,end[1]+.016,end[2]+.082+rand()*.024],.00162,0xd03129,plain,.00129,5)
 }
 // The smaller blue tin sits on the closed red one.
 const tx=x+.221,ty=y+.001
 contact(tx,ty,z+.001,.153,.152)
 for(const [h,r,height,c] of [[z,.054,.111,0xc02327],[z+.111,.048,.087,0x057894]]){
  turn(tx,ty,h,[[0,0],[r-.002,0],[r,.004],[r,height-.004],[r-.002,height],[0,height]],c,china,44)
  for(const dz of [.003,height-.003])ring(tx,ty,h+dz,r,.00165,shiny,gold)
  ring(tx,ty,h+height*.795,r,.00086,c===0xc02327?0x991d22:brass,china)
  if(h!==z)turn(tx,ty,h+height,[[.045,0],[.045,.0002],[0,.0002]],0xb48e51,gold)
  // The labels follow the cylinder. Keep their visible colour blocks only.
  for(const [w,dh,b,tint] of [[.94,.55,.00018,0xe7aa36],[.83,.46,.00046,h===z?0x882212:0x147ba0],[.66,.29,.00074,h===z?0xfbcc39:0xbb5132]]){
   put(new T.CylinderGeometry(r+b,r+b,height*dh,24,1,true,-w*.5-.194,w),china,tint,tx,ty,h+height*.449,0,pi/2)
  }
 }
 // Amber offering glass, scalloped rim and tied cord.
 const amber=x-.067,by=y+.085
 contact(amber,by,z+.001,.154,.151)
 turn(amber,by,z,[[0,0],[.028,0],[.046,.016],[.053,.038],[.052,.052],[.049,.058],[0,.058]],0x790c11,china)
 turn(amber,by,z,[[.03,0],[.048,.015],[.055,.039],[.054,.063],[.047,.082],[.043,.089],[.041,.103],[.039,.103],[.038,.093]],0xdf933c,glass,48)
 ring(amber,by,z+.087,.044,.00186,brass,gold)
 curve(Array.from({length:81},(_,i)=>[amber+.042*C(i*tau/80),by+.042*S(i*tau/80),z+.103+.0029*S(i*tau/8)]),.00162,tea,glass,80,5)
 for(let i=0;i<4;i++)line([amber-.044,by,z+.086],[amber-.068,by+.005*i-.011,z+.062+.006*i],.0023,0xf3bd31,plain,.0009,5)
 const lx=x+.051,ly=y-.013
 contact(lx,ly,z+.001,.196,.178)
 turn(lx,ly,z,[[0,0],[.056,0],[.061,.007],[.06,.016],[.055,.023],[.051,.029],[.05,.083],[.058,.093],[.058,.1],[.043,.107],[0,.11]],0x966545,gold,44)
 for(let [r,h] of [[.059,.015],[.054,.023],[.058,.096],[.041,.11]])ring(lx,ly,z+h,r,.0026,brass,gold)
 turn(lx,ly,z,[[.053,.023],[.066,.039],[.069,.058],[.063,.079],[.054,.092]],0xc0ce9f,glass)
 for(let i=0;i<8;i++){
  const a=tau*i/8
  for(let j=-2;j<=2;j++)egg(lx+.069*S(a+j*.091),ly-.069*C(a+j*.091),z+.056-.002*j*j,.006,.001,.011,0x8aba64,china,a+j*.091,.12,7)
 }
 // Open chimney, wick, and visible liquid bowl.
 turn(lx,ly,z+.106,[[.029,0],[.042,.008],[.054,.022],[.058,.04],[.057,.055],[.05,.068],[.034,.081],[.033,.09],[.045,.101],[.045,.104],[.042,.104],[.03,.09],[.031,.081]],0xece1c4,glass,48)
 turn(lx,ly,z+.108,[[.032,0],[.01,.013],[.007,.024],[0,.025]],brass,gold,24)
 line([lx,ly,z+.131],[lx,ly,z+.137],.003,ink,plain)
 const glow=new T.MeshBasicMaterial({vertexColors:true});glow.name='Ngọn đèn nhỏ'
 egg(lx,ly,z+.145,.0031,.0031,.0096,0xffc068,glow,0,.08)
 ring(lx,ly,z+.21,.044,.0017,tea,glass)
 for(let j=0;j<4;j++){
  const u=x-.049+.006*j
  line([u,y+.015,.918],[u+.032,y-.231,.935-j*.00039],.0015,0xbb8049,plain,.0011,6)
 }
 // Rounded black housing, top controls, grille and rear label.
 const dx=x+.089,dy=y-.175
 contact(dx,dy,.898,.189,.136)
 box(dx,dy,.9675,.114,.068,.142,0x1b1b1f,plain,.012)
 box(dx,dy-.0343,.969,.101,.004,.117,0x242325,plain,.0017)
 box(dx,dy-.0368,.961,.049,.0011,.029,tea,plain)
 for(let i=0;i<3;i++)box(dx,dy-.0376,.962+i*.004,.035-.006*i,.00065,.0015,0x494849,plain)
 for(let i=-2;i<=2;i++)box(dx+i*.018,dy,1.039,.014,.017,.004,0x42403d,plain,.0018)
 for(let i=0;i<9;i++)box(dx,dy-.0369,.949-.0027*i,.035-.0037*i,.0018,.0012,0x0c0c0e,plain)
 for(let k of sides)for(let j of sides)egg(dx+k*.042,dy-.0369,.966+j*.048,.0026,.001,.0026,0x090909,plain,0,0,6)
 finish()
}
