import {woodwork32} from './veranda32.js'
import {fittings11,craft11,heirlooms11} from './craft11.js'
import {fittings12,gallery12,rooms12} from './gallery12.js'
import * as T from 'three'
import {varnish10,cloth10,fittings10,historic10,bedroom10,museum10} from './details10.js'
import {relief9} from './glyph9.js'

// Architectural coordinates match the survey. X spans the front, Y goes in,
// Z is height above the finished floor. Each façade inherits its building's rotation.
const PI=Math.PI,H=PI/2,signs=[-1,1],v=(x,y,z)=>new T.Vector3(x,y,z)
const dark=0x45241e,lim=0x522c24,pan=0x643828,red=0x793a2a,light=0x915841
const brass=0xba904f,gilt=0xe0b465,ivory=0xeedfc8,plaster=0xffefd7,trim=0xb59363
function spun(profile,radial=10){
 return new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),radial).rotateX(H)
}
function shutterTile(){
 const g=new T.BufferGeometry(),xyz=[],ii=[]
 for(let i=0;i<=10;i++){
  const x=i/10-.5,z=.45*Math.cos(2*PI*x)
  xyz.push(x,0,z,x,1,z-.05,x,-.01,z-.267)
  let j=i*3
  if(i)ii.push(j-3,j,j+1,j-3,j+1,j-2,j-3,j-1,j+2,j-3,j+2,j)
 }
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setIndex(ii);g.computeVertexNormals()
 return g
}
function pleated(){
 const g=new T.CylinderGeometry(.093,.173,.201,72,1,true)
 const p=g.attributes.position
 for(let i=0;i<p.count;i++){
  const f=i%73%2?.94:1.036
  p.setXYZ(i,p.getX(i)*f,p.getY(i),p.getZ(i)*f)
 }
 g.computeVertexNormals()
 return g.rotateX(H)
}
function petal(){
 const path=new T.Shape()
 path.moveTo(0,0);path.bezierCurveTo(-.38,.36,-.36,.627,0,1)
 path.bezierCurveTo(.36,.627,.38,.36,0,0)
 const hole=new T.Path()
 hole.absellipse(0,.519,.036,.211,0,2*PI,false)
 path.holes.push(hole)
 return new T.ExtrudeGeometry(path,{depth:1,bevelEnabled:false,curveSegments:5}).rotateX(H)
}
export function architecture9(terrain,tx){
 const wood=varnish10(tx),flat=new T.MeshStandardMaterial({roughness:.723,side:T.DoubleSide})
 const metal=new T.MeshStandardMaterial({roughness:.291,metalness:.584})
 const glass=new T.MeshStandardMaterial({transparent:true,opacity:.135,color:0xdcf4fc,side:T.DoubleSide,roughness:.13,metalness:.39,depthWrite:false})
 const geo={pleats:pleated(),octagon:new T.CylinderGeometry(.5,.5,1,8).rotateX(H),box:new T.BoxGeometry(),knob:new T.SphereGeometry(.5,10,6),tile:shutterTile(),petal:petal(),
  rod:new T.CylinderGeometry(.5,.5,1,12).rotateX(H),
  bal:spun([[.34,-.5],[.34,-.42],[.49,-.39],[.49,-.353],[.297,-.307],[.213,-.165],[.332,-.1],[.444,-.069],[.444,-.037],[.29,0],[.44,.033],[.44,.084],[.33,.099],[.215,.181],[.3,.33],[.48,.363],[.48,.392],[.31,.42],[.31,.5]],8),
  jar:spun([[.295,0],[.346,.1],[.457,.49],[.474,.677],[.439,.813],[.281,.953],[.318,.972],[.316,1],[.251,.997],[.245,.925],[.237,.769],[0,.769]],32)}
 const surfaces={w:wood,p:flat,b:metal,g:glass}
 fittings10(tx,geo,surfaces,spun);fittings11(geo,surfaces,spun);fittings12(geo,surfaces,spun)
 const api=()=>({B,beam,frame,raised,set,tx,parent:building.g})
 const groups=[]
 let batches,building,near=0,fx=0,fy=0,angle=0,cs=1,sn=0
 const set=(x=0,y=0,a=0)=>{fx=x;fy=y;angle=a;cs=Math.cos(a);sn=Math.sin(a)}
 const map=(x,y,z)=>v(fx+cs*x-sn*y,fy+sn*x+cs*y,z)
 function begin(name,x,y,z,a,bounds){
  let g=new T.Group();g.position.set(x,y,z);g.rotation.z=a;g.name=name
  building={g,x,y,bounds,levels:[],count:0};groups.push(building);terrain.add(g)
  batches=new Map();near=0;set()
 }
 function add(key,m,mat,col){
  const id=key+'_'+mat+'_'+near
  if(!batches.has(id))batches.set(id,[key,mat,near,[]])
  batches.get(id)[3].push([m,col])
 }
 function end(){
  for(const [key,mat,small,all] of batches.values()){
   const obj=new T.InstancedMesh(geo[key],surfaces[mat],all.length)
   obj.name=building.g.name+' · '+key+' '+mat
   all.forEach(([m,c],i)=>{obj.setMatrixAt(i,m);obj.setColorAt(i,new T.Color(c))})
   if(mat==='ao')obj.renderOrder=3
   obj.castShadow=mat!=='g'&&!small&&key!=='tile'&&key!=='bal'&&key!=='petal'
   obj.receiveShadow=true;obj.layers.enable(7)
   obj.computeBoundingSphere();building.g.add(obj)
   building.levels.push([obj,small]);building.count+=all.length
  }
 }
 function B(x,y,z,w,d,h,c=lim,mat='w',key='box',spin=0,tilt=0){
  const M=new T.Matrix4().makeRotationFromEuler(new T.Euler(tilt,spin,angle,'ZYX')).scale(v(w,d,h)).setPosition(map(x,y,z))
  add(key,M,mat,c)
 }
 function beam(x,y,z,a,b,t,r,c=lim,mat='w',key='box',depth=r){
  const p=map(x,y,z),q=map(a,b,t),m=new T.Matrix4(),axis=q.clone().sub(p)
  const rotation=new T.Quaternion().setFromUnitVectors(v(0,0,1),axis.clone().normalize())
  if(Math.abs(y-b)<.00001)rotation.setFromEuler(new T.Euler(0,Math.atan2(a-x,t-z),angle,'ZYX'))
  m.compose(p.lerp(q,.5),rotation,v(r,depth,axis.length()))
  add(key,m,mat,c)
 }
 // Face seen from negative Y
 function frame(x,y,z,w,h,r,d,c=dark,mat='w'){
  for(const k of signs){
   B(x+k*(w-r)*.5,y,z,r,d,h,c,mat)
   B(x,y,z+k*(h-r)*.5,w-r*2,d,r,c,mat)
  }
 }
 function raised(x,y,z,w,h,c=pan){
  B(x,y,z,w,.051,h,c)
  frame(x,y-.031,z,w,h,.037,.04,lim)
  frame(x,y-.035,z,w-.097,h-.104,.011,.026,c)
 }
 function lattice(x,y,z,w,h,n,r){
  frame(x,y,z,w,h,.036,.066,lim)
  for(let j=0;j<n;j++)B(x+((j+.5)/n-.5)*(w-.067),y,z,r,r,h-.057,pan,'w','bal')
 }
 function hinge(x,y,z){
  B(x,y,z,.026,.026,.157,brass,'b','rod')
  for(const k of signs)B(x,y,z+k*.073,.035,.035,.023,gilt,'b','rod')
 }
 function oldHouse(){
  begin('Nhà Ông Cả Nhì Ngưu · 30 / 14',57.86,-20.44,.401,-118.054*PI/180,12.8)
  // Tie the moved side roof into the timber wall and bear the two free eaves
  // on the same post centres used by the walk grid (repair29.py).
  for(const y of [1.93,6.70]){
   const x=-10.52
   B(x,y,-.28,.389,.389,.252,ivory,'p')
   B(x,y,-.131,.299,.299,.054,0xbca891,'p')
   B(x,y,1.05,.192,.192,2.32,lim)
   B(x,y,2.154,.282,.259,.175,red)
   B(-8.42,y,2.236,4.57,.17,.187,lim)
   beam(x,y,1.69,x+.59,y,2.216,.104,red)
   beam(x,y,1.7,x,y+(y<4?.61:-.61),2.272,.106,red)
  }
  B(-10.52,4.315,2.257,.17,5.45,.178,lim)
  B(-6.445,4.315,2.251,.137,5.45,.187,lim)
  for(const side of signs){
   const x=side*7.649
   for(const y of [-2.886,8.612]){
    beam(x,y,3.435,x,2.869,6.39,.132,lim,'w','box',.141)
    beam(x+.029*side,y,3.369,x+.029*side,2.869,6.324,.05,red,'w','box',.066)
   }
  }
  // The centre railing has five 90 cm bays between the two 4.49 m post centres.
  for(let i=0;i<15;i++){
   let x=(i-7)*.898
   
   for(const k of signs)B(x+.416*k,-2.231,.583,.053,.085,.91,red)
   if(i%2===0){
    for(const k of signs)for(const t of signs){
     beam(x+k*.401,-2.229,.582+t*.021,x+k*.026,-2.229,.582+t*.4,.041,red)
     beam(x+k*.346,-2.244,.582+t*.074,x+k*.085,-2.244,.582+t*.344,.012,light)
     beam(x+k*.346,-2.257,.582+t*.395,x+k*.077,-2.257,.582+t*.123,.039,red)
    }
   }else{
    for(let n=-2;n<=2;n++)B(x+.154*n,-2.224,.58,.039,.048,n%2?.619:.741,red)
    for(let n=-1;n<=1;n++)B(x,-2.251,.58+n*.185,.79,.037,.035,red)
   }
   if(i%5!==4)B(x+.449,-2.218,.086,.083,.106,.159,lim)
  }
  for(const z of [.143,.987]){
   B(0,-2.22,z,13.55,.119,.067,red)
   B(0,-2.22,z+.035,13.55,.14,.018,light)
  }
  for(const i of [-3,-1,1,3]){
   const x=i*2.245
   B(x,-2.167,1.733,.254,.26,3.473,lim)
   B(x,-2.167,.06,.429,.435,.13,ivory,'p')
   B(x,-2.167,.139,.349,.377,.037,0xc7b296,'p')
   for(let k=0;k<3;k++)B(x,-2.167,3.02+k*.081,.266+k*.042,.294+k*.029,.084,lim)
   for(let k of signs)if(Math.abs(x+k)<7)beam(x,-2.164,2.825,x+k*.566,-2.164,3.309,.122,lim,'w','box',.178)
  }
  // Recessed wood panels, turned transoms and folded shutters.
  B(0,0,3.474,12.449,.172,1.359,lim)
  B(0,-.064,2.797,12.422,.202,.108,dark)
  for(const k of signs){
   B(k*3.978,.013,1.367,4.489,.133,2.758,dark)
   B(k*1.789,0,1.42,.122,.204,2.84,lim)
   for(let i=0;i<7;i++){
    const x=k*(2.136+i*.631)
    raised(x,-.076,.641,.586,1.132)
    raised(x,-.085,1.399,.586,.342)
    lattice(x,-.094,2.145,.588,1.114,5,.044)
   }
   for(let j=0;j<2;j++){
    const rot=k*(j?1.216:.994),x=k*(1.667-.321*j),y=.319+.491*j
    set(x,y,rot)
    B(0,0,1.39,.588,.054,2.719,pan)
    raised(0,-.045,.643,.574,1.189,red)
    raised(0,-.04,1.386,.574,.29)
    lattice(0,-.043,2.142,.568,1.18,4,.054)
    for(const h of [.234,1.341,2.519])hinge(k*.276,-.056,h)
   }
   set()
   for(const y of [0,7.43])B(k*6.15,y,1.724,.173,.207,3.46,lim)
   // Vertical timber lining and paired louvered vents over the end wall.
   set(k*6.163,3.711,H*k)
   for(let i=-17;i<=17;i++)B(i*.21,-.083,1.714,.205,.044,3.368,i%3===0?lim:pan)
   for(const z of [.116,3.281])B(0,-.104,z,7.531,.121,.125,dark)
   for(const x of [-3.67,-1.84,0,1.84,3.67])B(x,-.118,1.692,.122,.082,3.377,lim)
   set(k*7.624,2.875,H*k)
   for(let i=-25;i<=25;i++){
    const h=2.787-Math.abs(i)*.11
    B(i*.218,-.041,3.481+h*.5,.215,.057,h,lim)
   }
   for(const s of signs){
    const x=1.43*s
    B(x,-.078,4.136,1.064,.051,.464,0x211616)
    frame(x,-.129,4.136,1.137,.51,.065,.085,pan)
    for(let j=0;j<4;j++)B(x,-.142,3.986+j*.095,.977,.126,.038,lim,'w','box',0,.39)
   }
   set()
  }
  for(let i=-9;i<=9;i++){
   const x=i*.644
   let high=1.015+.102*((i*i+1)%3)
   lattice(x,-.125,3.626,.63,.619,6,.049)
   raised(x,-.119,3.055,.63,.466,lim)
   B(x-.316,-.11,3.522,.044,.093,high,red)
  }
  B(0,-.02,3.138,12.41,.122,.587,lim)
  B(0,-2.733,-.196,14.683,.115,.383,0xaca396,'p')
  B(0,-2.744,-.014,14.702,.137,.041,0x985f47,'p')
  B(0,-.142,4.018,12.481,.202,.157,dark)
  B(0,-2.152,3.287,13.88,.231,.232,lim)
  B(0,-2.163,3.177,13.92,.236,.049,red)
  for(let n=0;n<8;n++)B(0,-2.751+.359*n,3.303+.184*n,15.106,.081,.122,lim)
  for(let i=-17;i<=17;i++)beam(i*.426,-2.755,3.204,i*.426,.097,4.663,.095,lim)
  woodwork32(api())
  near=1
  for(let i=-36;i<=36;i++)for(let j=0;j<6;j++)B(.206*i,-2.904+.449*j,3.539+.2245*j,.207,.535,.117,[0x99402c,0xc26140,0xab5132,0xbb5a3a][(i+36+j)%4],'p','tile',0,.46)
  near=0
  // Relief mouldings and the wide stone vessel seen to the left of the centreline in 30.
  set()
  set()
  raised(0,-.236,3.055,1.186,.507,0x68372a)
  for(const k of signs)for(const t of signs)B(k*.542,-.297,3.055+t*.211,.022,.02,.022,brass,'b','knob')
  // Turned rails on the two benches and the carved offering table from view 14.
  for(const k of signs){
   B(k*1.59,3.735,.591,.082,2.194,.081,lim)
   B(k*1.59,3.736,.949,.096,2.262,.087,lim)
   for(let i=0;i<16;i++)B(k*1.591,2.752+i*.132,.756,.071,.071,.35,pan,'w','bal')
   for(const y of [2.754,4.731]){
    B(k*1.327,y,.918,.601,.087,.072,lim)
    for(let j=0;j<4;j++)B(k*(1.177+j*.097),y,.737,.074,.074,.293,pan,'w','bal')
    B(k*1.563,y,.98,.11,.11,.097,pan,'w','knob')
   }
   B(k*.859,6.05,.524,.153,.112,1.037,pan)
   B(k*.859,6.05,.121,.194,.152,.105,lim)
   // Gathered, brass-tied curtains.
   B(k*2.354,6.892,2.546,.747,.131,.169,0x84632b,'b')
   for(let n=-4;n<=4;n++){
    beam(k*2.354+n*.025,6.838,.988,k*2.354+n*.082,6.838,2.481,.096,n%2?0xd3b586:0xad8e65,'p','rod')
    beam(k*2.354+n*.025,6.838,.988,k*2.354+n*.058,6.838,.303,.084,n%2?0xcbb289:0xbb9968,'p','rod')
   }
   B(k*2.354,6.838,.988,.34,.163,.102,brass,'b','rod')
  }
  near=2;historic10(api());heirlooms11(api());near=0
  B(0,1.881,.747,2.806,.059,.129,dark)
  for(let i=-8;i<=8;i++){
   B(i*.162,7.178,2.513,.159,.032,1.574,pan)
  }
  // Exposed interior boards and paired base mouldings.
  for(let j=0;j<42;j++)B(-6.037+j*.293,7.203,1.711,.288,.028,3.363,j%2?lim:pan)
  end()
 }
 function lettering(rows,w,h,z){
  const list=new Map()
  for(const [i,p,pts] of rows){
   const path=new T.Shape(pts.map(([x,y])=>new T.Vector2(x,-y)))
   if(p<0)list.set(i,path)
  }
  for(const [,p,pts] of rows)if(p>=0&&list.has(p))list.get(p).holes.push(new T.Path(pts.map(([x,y])=>new T.Vector2(x,-y))))
  const g=new T.ExtrudeGeometry([...list.values()],{depth:9,bevelEnabled:true,bevelThickness:.85,bevelSize:.72,bevelSegments:1})
  g.center();g.computeBoundingBox()
  const dim=g.boundingBox.getSize(v())
  g.scale(w/dim.x,h/dim.y,.051/dim.z);g.rotateX(H)
  const text=new T.Mesh(g,new T.MeshStandardMaterial({color:0xb18a43,roughness:.288,metalness:.665}))
  text.position.set(0,-2.416,z);text.castShadow=text.receiveShadow=true
  building.g.add(text)
 }
 function museum(){
  begin('Nhà lưu niệm · 13 / 16',-76.15,52.06,.819,89.7*PI/180,12.5)
  // The two rows of cast lettering are actual solids, including their counters.
  B(0,-2.256,4.881,6.74,.249,.831,plaster,'p')
  for(const [z,w,d,h,c] of [[4.425,6.985,.336,.082,trim],[4.482,6.87,.291,.045,ivory],[5.292,6.984,.354,.096,trim],[5.378,7.124,.43,.087,ivory],[5.465,7.318,.493,.082,plaster]]){
   B(0,-2.234,z,w,d,h,c,'p')
  }
  lettering(relief9[0],1.996,.214,5.084)
  lettering(relief9[1],5.963,.33,4.764)
  B(0,0,4.384,5.72,.263,.414,ivory,'p')
  B(0,.007,3.489,4.226,.043,.659,0xcadfed,'g')
  B(0,-.043,4.005,5.719,.258,.355,ivory,'p')
  B(0,-.07,3.518,.708,.149,.677,red)
  for(const z of [3.163,3.864])B(0,-.063,z,4.271,.21,.113,dark)
  for(const k of signs){
   B(k*2.09,-.057,1.908,.158,.249,3.82,red)
   B(k*1.528,-.045,3.521,.077,.14,.657,red)
   B(k*1.02,-.01,3.496,1.224,.024,.538,0xffffff,'g')
   // Panelling and stepped capital on each existing jamb.
   const x=k*3.69
   for(const [z,w,h,d,c] of [[.151,.906,.277,.854,0x92563b],[.322,.844,.065,.786,trim],[3.929,.847,.084,.838,ivory],[4.003,.918,.071,.904,trim],[4.079,.972,.104,.972,ivory]]){
    B(x,.011,z,w,d,h,c,'p')
   }
   frame(x,-.355,2.107,.513,3.382,.045,.055,trim,'p')
   frame(x,-.36,2.107,.399,3.24,.014,.033,ivory,'p')
   for(let j=0;j<7;j++){
    const u=k*(4.817+j*1.111)
    B(u,-.184,2.298,.982,.026,2.611,0x6e8084,'g')
    frame(u,-.201,2.298,1.094,2.823,.051,.064,red)
    for(const s of signs)B(u+.242*s,-.192,2.3,.027,.041,2.7,pan)
    for(const z of [1.271,2.047,2.414,3.362])B(u,-.201,z,1.053,.047,.028,pan)
    if(j%2===0)B(u,-.244,.819,2.214,.356,.091,ivory,'p')
   }
   // Narrow folded leaf and wider return, with mortised square corner patterns.
   for(let j=0;j<2;j++){
    const a=k*(j?-.28:1.343),cx=k*(j?2.182:1.962),cy=j?-1.207:-.609
    set(cx,cy,a)
    const w=j?.94:1.197
    frame(0,0,1.58,w,3.144,.092,.095,red)
    B(0,.014,1.629,w-.176,.017,2.911,0xffffff,'g')
    raised(0,-.017,1.145,w-.127,.384,red)
    for(const s of signs){
     const u=s*w*.245
     B(u,-.014,1.548,.047,.055,2.861,red)
     for(const z of [.347,2.796]){
      frame(u,-.056,z,w*.219,.238,.027,.043,red)
      B(s*w*.301,-.013,z,w*.309,.027,.037,red)
     }
    }
    for(const z of [.285,.979,1.321,2.842])B(0,-.018,z,w-.111,.062,.043,red)
    for(const z of [.302,1.137,2.821])hinge(k*(w*.5-.03),-.059,z)
    const t=k*(w*.5-.06)
    B(t,-.092,1.124,.031,.032,.267,brass,'b','rod')
    for(const h of [.991,1.246])B(t,-.068,h,.041,.075,.035,brass,'b')
    B(t,-.056,.912,.062,.038,.103,brass,'b')
   }
   set()
  }
  // Recessed portico soffit and rectilinear border visible when looking up at 13.
  B(0,-1.114,4.346,6.72,2.116,.079,plaster,'p')
  for(const k of signs){
   B(0,-1.112+k*.844,4.296,4.478,.045,.024,trim,'p')
   B(2.222*k,-1.115,4.296,.055,1.734,.024,trim,'p')
   for(let i=-10;i<=10;i++){
    const x=i*.201,y=-1.112+k*.711
    B(x,y,4.296,.18,.037,.026,trim,'p')
    B(x+.073,y+k*.055,4.296,.031,.142,.026,trim,'p')
    B(x,y+k*.106,4.296,.147,.032,.026,trim,'p')
   }
  }
  B(0,-1.073,4.20,.215,.215,.096,lim,'w','rod')

  near=2;museum10(api());near=0
  end()
 }
 function stiltHouse(){
  begin('Nhà sàn · 15 / 31 / 32',-21.15,-9.56,0,-.441,8.1)
  // Interlocking strips under the deck, tie beams and the real lower-level lamps.
  for(let i=-29;i<=29;i++)B(.114*i,0,2.451,.112,9.761,.043,i%4===1?0x835132:0x79412a)
  for(let x of [-2.944,2.944,-1.26,1.26])for(const y of [-4.47,-1.48,1.48,4.47]){
   B(x,y,2.275,.281,.29,.165,lim)
   B(x,y,2.37,.318,.286,.052,red)
   B(x,y,.234,.238,.245,.133,0x85634b,'p')
  }
  for(const y of [-4.46,-1.477,1.477,4.46]){
   B(0,y,2.298,6.738,.169,.164,lim)
   B(0,y,2.381,6.728,.239,.039,red)
   if(Math.abs(y)<3){
    B(0,y-.095,2.301,1.221,.077,.087,0x876746,'p')
    B(0,y-.136,2.289,1.127,.047,.05,0xeee8d0,'p')
   }
  }
  for(let j=0;j<15;j++){
   B(-2.617+j*.282,-5.535,(j+1)*.1856-.021,.059,1.182,.042,0x91583d)
   for(const k of signs)B(-2.476+j*.282,-5.535+k*.576,(j+1)*.1856+.79,.077,.075,.071,red)
  }
  for(const k of signs){
   const y=-5.535+k*.584
   beam(-2.583,y,.017,1.628,y,2.644,.143,pan,'w','box',.092)
   beam(-2.644,y,1.075,1.643,y,3.774,.053,red,'w','box',.096)
  }
  // Upstairs floor datum, calibrated against the landing in the movement grid.
  const z0=2.784
  for(const k of signs){
   for(const j of [-1,1]){
    set(2.106*k+.062,j*1.852,H*k)
    for(const z of [.168,.832,2.162,2.541])B(0,-.091,z0+z,3.691,.075,.086,red)
    for(let n=-11;n<=11;n++)for(const [z,h] of [[.467,.809],[2.341,.391]])B(n*.157,-.074,z0+z,.153,.033,h,n%3===1?pan:0x77412c)
    for(let n=-11;n<=11;n++){
     if(Math.abs(n)>7)B(n*.157,-.073,z0+1.498,.152,.045,1.203,pan)
     for(const [z,h] of [[.447,.784],[2.356,.357]]){
      B(n*.157,.067,z0+z,.154,.029,h,red)
     }
    }
    frame(0,.069,z0+1.502,2.362,1.291,.063,.096,dark)
    B(0,0,z0+1.504,2.229,.016,1.118,0xf2ebe0,'g')
    if(j>0){
     near=1
     for(let i=0;i<4;i++)for(let t=0;t<5;t++){
      if(i===1||i===2)continue
      const x=(i-1.5)*.57025,zc=z0+.909+(t+.5)*.2362
      for(let m=0;m<2;m++){
       const cx=x+(m-.5)*.274
       for(let k=0;k<4;k++)B(cx,.043,zc,.137,.005,.125,0xa9d2c1,'p','petal',PI/4+k*H)
       B(cx,.043,zc,.061,.017,.061,0xc2d5bb,'p','knob')
      }
     }
     near=0
    }
   }
   set()
   for(const z of [.189,.543,.946])B(k*3.333,0,z0+z,.091,9.929,.026,red)
   B(k*3.334,0,5.317,.14,10.271,.183,lim)
   for(const y of [-4.77,-1.51,1.51,4.77]){
    B(k*3.337,y,4.083,.109,.116,2.575,pan)
    B(k*3.338,y,5.154,.168,.174,.119,lim)
   }
  }
  // Open glazed doors leave the circulation strip clear.
  for(const y of [-3.728,0]){
   set(1.655,y+.466,H-.077)
   frame(0,0,z0+1.1,.897,2.178,.078,.076,red)
   raised(0,.033,z0+.441,.764,.739,pan)
   B(0,.008,z0+1.439,.749,.015,1.213,0xfff7d9,'g')
   for(let i=0;i<=4;i++)B(0,0,z0+.801+i*.321,.766,.051,.038,pan)
   for(const x of [-.126,.126])B(x,0,z0+1.429,.031,.052,1.291,pan)
   for(const z of [.281,1.032,1.914])hinge(-.413,-.054,z0+z)
   B(.379,-.069,z0+1.016,.085,.12,.085,brass,'b','knob')
   set()
   for(let i=-7;i<=7;i++)for(const k of signs)B(-.813+i*.157,y+.081*k,z0+1.31,.154,.031,2.546,i%3===2?pan:red)
   for(const x of [.751,1.364])B(x,y-.081,z0+2.435,.563,.023,.281,0x83654d,'p')
  }
  for(let j=-13;j<=13;j++)B(.074+.155*j,0,5.386,.153,7.581,.026,pan)
  // Open rails at the stair landing. They replace both solid proxy panels.
  for(const z of [2.877,3.245,3.666]){
   B(2.342,-6.102,z,1.462,.092,.065,pan)
   B(3.024,-5.533,z,.084,1.207,.065,pan)
  }
  for(let j=0;j<=5;j++)B(1.672+j*.27,-6.102,3.217,.061,.061,.926,pan)
  for(let j=1;j<=4;j++)B(3.023,-6.107+j*.29,3.217,.061,.061,.926,pan)
  // Wood lining in the sleeping area, including the wall behind the bed.
  for(let j=0;j<15;j++){
   B(-1.983+j*.155,3.592,z0+1.322,.152,.047,2.557,j%4===0?0x825338:pan)
  }
  B(-.912,3.546,z0+1.001,2.296,.046,.053,lim)
  for(const [z,w] of [[.129,.045],[.861,.028],[1.882,.039],[2.204,.05]])B(.168+1.703*.5,3.618,z0+z,1.763,.113,w,lim)
  for(let j=0;j<3;j++){
   B(.225+j*.825,3.618,z0+1.359,.046,.112,1.083,pan)
  }
  for(let i=0;i<2;i++){
   const x=i===0?-.706:.159,y=i===0?-1.923:3.34,scale=i===0?1:.713,bottom=z0+(i===0?.787:.604)
   B(x,y,bottom+.377*scale,scale,scale,scale,i?0xf3d794:0xf0d0b9,'shade','pleats')
  }
  near=2;bedroom10(api(),z0);craft11(api(),z0);near=0
  // Gathered white mosquito net from 32_2. The fabric is doubled back
  // over the rail so the fold remains visible when walking around the bed.
  const cloth=new T.PlaneGeometry(1,1,100,70)
  const pos=cloth.attributes.position
  for(let i=0;i<pos.count;i++){
   const t=pos.getX(i)+.5,s=pos.getY(i)+.5,drop=Math.sin(PI*t)
   const hang=.219+.781*Math.pow(drop,.69)
   const folds=Math.sin(31*s+2.6*t+1.21*Math.cos(t*10+3*s))+.5*Math.sin(66*s+3.5*t)
   const pinch=Math.sin(47*t+1.3*s)+.526*Math.cos(81*t+s*.71)
   const reach=Math.sin(1.71*s)
   pos.setXYZ(i,-1.89+1.906*t+.028*folds*drop,
    3.322-(.153+.136*hang)*reach-.022*folds-.013*pinch,
    5.164+.047*t-.184*drop-.372*s*hang-.027*folds*reach+.015*pinch*(1.-s))
  }
  cloth.computeVertexNormals()
  const veil=new T.Mesh(cloth,cloth10(tx,0xf3faff,.46))
  veil.material.emissive.setHex(0x485464)
  veil.receiveShadow=true;veil.layers.enable(7);building.g.add(veil)
  for(let j=0;j<=17;j++)B(-1.887+1.899*j/17,3.319,5.162+.047*j/17,.023,.034,.026,0xe3dfc9,'p','knob')
  for(let j=0;j<5;j++)B(-.882,-.584,z0+.125+j*.507,2.008,.038,.045,red)
  for(const x of [-1.852,.111])B(x,-.576,z0+1.132,.061,.074,2.268,pan)
  for(let i=0;i<3;i++){
   raised(-1.699,-2.504,z0+.128+i*.195,.379,.174,pan)
   B(-1.699,-2.561,z0+.128+i*.195,.046,.041,.048,brass,'b','knob')
  }
  // Trim each lengthwise joint to prevent light leaks at grazing incidence.
  B(0,0,2.473,6.736,9.758,.016,lim)
  B(-.786,-3.821,4.067,2.445,.034,2.488,lim)
  for(let i=-6;i<=6;i++)B(-.786+i*.186,-3.847,4.067,.182,.041,2.488,i%2?red:pan)
  B(.074,0,5.405,4.188,7.566,.023,lim)
  for(const k of signs){
   for(let i=-14;i<=14;i++)B(k*3.29,i*.352,5.475,.918,.056,.076,lim,'w','box',k*.498)
   B(k*3.23,0,2.663,.35,10.155,.204,pan)
   B(k*2.941,0,2.568,.061,9.789,.052,pan)
  }
  end()
 }
 function ancillary(){
  // Measured top faces, in the same order as the surveyed footprints in LC.rooms.
  const tops=[3.504,4.967,3.11,2.83,2.83,3.37,3.36,3.41,3.39,2.823,2.71,4.2,3.89,3.52,3.61,3.38,3.34,3.28,2.7]
  for(let i=0;i<tops.length;i++){
   const [name,,x,z,w,d,a]=LC.rooms[i+19]
   const base=i===0?.298:i===1?.236:i>=5&&i<=10?.334:.265
   const h=tops[i]-base,stone=i===1||i>=11
   const gap=Math.min(2.373,w*.561),width=(w-gap)*.5,dh=Math.min(h-.219,2.385)
   const c=stone?0xb49779:lim,m=stone?'p':'w'
   begin(name,x,-z,base,a,Math.hypot(w,d)*.5)
   for(const k of signs){
    set(0,k*d/2,k>0?PI:0)
    for(const z of [.056,.151,h-.244,h-.112])B(0,-.118,z,w+.095,.128,.07,c,m)
    for(const s of signs){
     B(s*(w/2-.045),-.081,h*.5,.159,.203,h,c,m)
     const t=s*(width+gap)*.5
     if(width>1.408){
      const lo=.883,hi=Math.min(2.11,h-.241)
      frame(t,-.091,(hi+lo)*.5,width+.043,hi-lo+.163,.072,.14,lim)
      B(t,-.138,lo-.062,width+.11,.141,.062,pan)
      B(t,-.009,(hi+lo)*.5,width-.079,.009,hi-lo-.075,0xffffff,'g')
      if(!stone){
       const n=Math.max(4,Math.round(width/.237))
       for(let j=0;j<n;j++){
        let u=t+((j+.5)/n-.5)*width
        B(u,-.081,.508,width/n-.005,.039,.611,j%3===0?lim:pan)
        if(h>hi+.441)B(u,-.081,(h+hi-.133)*.5,width/n-.004,.041,h-hi-.302,j%3===1?lim:pan)
       }
      }
      for(let u=-1;u<=1;u++)B(t+u*width*.25,-.104,(hi+lo)*.5,.041,.095,hi-lo,pan)
     }
     B((gap*.5+.091)*s,-.12,dh*.5,.092,.114,dh+.059,pan)
    }
    if(h>dh+.324)frame(0,-.09,(h+dh)*.5,gap+.13,h-dh-.112,.046,.093,red)
    B(0,-.117,dh+.068,gap+.355,.119,.069,pan)
    B(0,-.138,dh+.129,gap+.417,.124,.038,lim)
    if(!stone){
     set(k*w/2,0,k*H)
     let count=Math.ceil(d/.19)
     for(let j=0;j<count;j++)B(d*((j+.5)/count-.5),-.072,h/2,d/count-.006,.031,h-.204,j%5===0?lim:pan)
     for(const z of [.104,.244,h-.135])B(0,-.103,z,d+.075,.104,.093,lim)
    }
   }
   set();near=2;rooms12(api(),i,w,d,h,stone,gap);near=0
   end()
  }
 }
 function shrine(){
  begin('Đền thờ · 11 / 06',-6.74,43.53,.941,-90.3*PI/180,8)
  for(let i=0;i<8;i++){
   let a=i*PI/4
   set(6.104*Math.sin(a),-6.104*Math.cos(a),a)
   for(let j=0;j<4;j++)B(0,-.097,5.07+j*.109,5.126,.18+j*.112,.087,j%2===1?red:dark)
   // Rafter tails and fascia are part of roof24, aligned to the individual slopes.

  }
  set()
  for(const k of signs){
   for(const z of [.116,.186,3.624,3.695])B(k*1.888,-6.171,z,.233,.231,.051,pan)
   B(k*1.881,-6.186,1.79,.069,.147,3.463,dark)
   B(k*1.749,-6.077,1.74,.181,.575,3.416,pan)
  }
  B(0,-6.071,3.42,3.662,.572,.164,pan)
  // The sanctuary is built as one assembly in shrine15.js.
  end()
 }
 function galleries(){
  const a=89.7*PI/180
  // Individual origins keep the instance bounds local to each display.
  for(const [id,u,v,yaw,w] of [
   [16,0,0,0,6.8],[17,-9.116,2.044,PI,3.4],
   [18,-13.042,11.611,H,4.299],[19,-5.33,13.048,-H,5.562],
   [20,-13.012,17.624,H,5.512],[21,-5.355,21.601,-H,3.827],
   [22,-5.663,26.578,0,5.044],[23,0,25.412,0,4.504],[24,0,9.168,PI,6.256],
   [25,6.668,26.429,0,4.862],[26,5.346,21.571,H,3.712],
   [27,13.045,17.19,-H,5.938],
   [28,5.373,12.174,H,3.711],[29,9.125,6.482,0,2.91]
  ]){
   const x=-76.15+u*Math.cos(a)-v*Math.sin(a),y=52.06+u*Math.sin(a)+v*Math.cos(a)
   begin('Nhà lưu niệm · '+id,x,y,.819,a+yaw,id===16?8:w*.56)
   building.gallery=true;near=2;gallery12(id,api(),w);end()
  }
 }
 oldHouse();museum();stiltHouse();ancillary();shrine();galleries()
 terrain.updateMatrixWorld(true)
 return (camera,q,closed=false)=>{
  for(const {g,x,y,bounds,levels,gallery} of groups){
   const f=Math.hypot(camera.position.x-x,camera.position.z+y)-bounds
   g.visible=gallery?f<[4.35,6.9,10.4][q]:(!closed||x===-76.15)&&f<[19,34,46][q]
   if(g.visible)for(const [mesh,small] of levels)mesh.visible=!small||f<(small===2?[4.7,8.2,13]:[3.3,7.8,12.2])[q]
  }
 }
}
