import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const pi=Math.PI,H=pi/2,tau=2*pi,signs=[-1,1],warm=0x713926,dark=0x47241b,brass=0xb38b50,cream=0xe5d4a7
function profile(shape,depth,bevel){
 const g=new T.ExtrudeGeometry(shape,{depth,curveSegments:10,bevelEnabled:true,bevelSize:bevel,bevelThickness:bevel,bevelSegments:2})
 return g.translate(0,0,-depth*.5).rotateX(H)
}
function blade(){
 const s=new T.Shape()
 s.moveTo(.012,.009)
 s.bezierCurveTo(.031,.086,.076,.176,.139,.109)
 s.bezierCurveTo(.167,.083,.194,.012,.175,-.039)
 s.bezierCurveTo(.162,-.093,.084,-.062,.012,-.009)
 s.closePath()
 const g=profile(s,.002,.0013),p=g.attributes.position
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i)
  p.setY(i,p.getY(i)+z*(.44-1.26*x)-.005*Math.sin(x*21))
 }
 g.computeVertexNormals()
 return g
}
function carvedLeg(){
 const s=new T.Shape()
 s.moveTo(.07,.323)
 s.bezierCurveTo(.23,.33,.13,.175,.328,.221)
 s.bezierCurveTo(.438,.254,.478,.147,.457,.099)
 s.bezierCurveTo(.442,.066,.479,.044,.463,.011)
 s.lineTo(.39,.011)
 s.bezierCurveTo(.369,.036,.385,.082,.418,.096)
 s.bezierCurveTo(.414,.18,.256,.115,.21,.143)
 s.bezierCurveTo(.11,.169,.162,.219,.07,.212)
 s.closePath()
 return profile(s,.073,.009)
}
export function fittings11(geo,mat,spun){
 geo.soft=new RoundedBoxGeometry(1,1,1,3,.081)
 geo.fillet=new RoundedBoxGeometry(1,1,1,2,.026)
 geo.rim11=new T.TorusGeometry(1,.009,5,64)
 geo.rotor=blade()
 geo.pedestal11=spun([[0,0],[.091,0],[.101,.009],[.102,.016],[.095,.02],[.095,.028],[.087,.036],[.069,.044],[.046,.047],[.041,.054],[.043,.063],[.031,.068],[.023,.077],[.02,.112],[.015,.183],[.02,.248],[.025,.267],[.023,.332],[0,.332]],36)
 geo.vase11=spun([[0,0],[.123,0],[.128,.008],[.11,.019],[.082,.036],[.066,.056],[.062,.072],[.045,.082],[.042,.149],[.031,.164],[.032,.28],[0,.26]],32)
 geo.foot11=carvedLeg()
 geo.spool11=spun([[.09,.182],[.141,.196],[.153,.224],[.146,.258],[.098,.27],[.098,.292],[.132,.302],[.145,.33],[.141,.361],[.117,.39],[.086,.396],[.093,.407],[.061,.427],[.053,.474],[.061,.492],[.072,.498],[.066,.512],[.035,.54],[.036,.571],[.064,.59],[.091,.614],[.09,.686]],32)
 // Porous Bakelite, painted metal and the polished nickel edge all receive the room light.
 mat.enamel=new T.MeshStandardMaterial({roughness:.319,metalness:.237,side:T.DoubleSide})
 mat.wire=new T.MeshStandardMaterial({roughness:.38,metalness:.421})
 mat.shade=new T.MeshStandardMaterial({roughness:.78,side:T.DoubleSide,emissive:0x3f311f,emissiveIntensity:.74})
}
function fan({B,beam,set},floor){
 set(-1.779,1.125,1.92)
 const z=floor+.852,paint=0x5e9289,wire=0xacc7b7,trim=0x346c71
 // Low round wooden stand underneath the appliance, visible in panorama 32.
 B(0,0,floor+.329,.439,.439,.054,dark,'w','rod')
 B(0,0,floor+.348,.222,.222,.157,0x633226,'w','circle')
 B(0,0,floor+.357,.318,.308,1,0xffffff,'ao','foot')
 B(0,0,floor+.152,.144,.144,.325,dark,'w','bal')
 B(0,0,floor+.031,.31,.31,.045,dark,'w','rod')
 B(0,0,floor+.38,.259,.217,.045,trim,'enamel','soft')
 B(0,0,floor+.412,.254,.205,.044,paint,'enamel','soft',0,.109)
 B(0,-.066,floor+.43,.242,.071,.009,trim,'enamel','soft',0,.109)
 for(let j=0;j<4;j++)B(-.011+j*.025,-.074,floor+.445,.024,.037,.011,j?cream:0xccb587,'china','soft',0,.196)
 for(let j=0;j<3;j++)B(-.077,-.081+j*.009,floor+.435+j*.001,.035,.002,.003,cream,'p')
 B(0,.052,floor+.569,.052,.049,.303,paint,'enamel','soft')
 B(0,.052,floor+.463,.073,.068,.038,trim,'enamel','soft')
 B(0,.05,z-.113,.071,.074,.154,paint,'enamel','soft')
 const axle=(y,r,d,c)=>B(0,y,z,r,r,d,c,'enamel','rod',0,H)
 axle(.09,.133,.129,paint);axle(.152,.11,.023,trim)
 axle(.032,.148,.023,trim)
 B(0,.131,z+.077,.022,.022,.031,wire,'enamel','rod')
 for(const k of signs)B(k*.043,.059,z-.091,.035,.035,.02,0xb9b093,'b','rod',H)
 for(let j=0;j<3;j++)B(0,-.013,z,1,1,1,[0x388397,0x368091,0x427f91][j],'enamel','rotor',j*tau/3+.325)
 axle(-.041,.073,.071,trim)
 for(const [r,y] of [[.212,.037],[.215,.018],[.215,-.015],[.21,-.048],[.2,-.072],[.16,-.085],[.104,-.095]]){
  B(0,y,z,r,r,r,wire,'wire','rim11',0,H)
 }
 // Curved wire guard with a separate retaining hoop, clips, motor and spindle cap.
 for(let i=0;i<40;i++){
  const a=tau*i/40
  const point=(r,d,t=0)=>[r*Math.cos(a+t),d,z+r*Math.sin(a+t)]
  let last=point(.041,-.099)
  for(const pt of [point(.156,-.085,.048),point(.201,-.071,.061),point(.215,-.021,.064),point(.212,.037,.065),point(.067,.069,.065)]){
   beam(...last,...pt,i%5?.0025:.0034,i%5?0x93aea3:wire,'wire','rod')
   last=pt
  }
  if(i%10===0)B(...point(.214,.001,.064),.012,.054,.018,trim,'enamel','box',-a-.064)
 }
 axle(-.098,.084,.013,paint);axle(-.107,.066,.006,0xb4ac8e);axle(-.112,.045,.006,0x567472)
 for(let j=0;j<12;j++){
  const a=j*pi/6
  B(.026*Math.sin(a),-.112,z+.026*Math.cos(a),.002,.003,.008,0x326362,'p','box',a)
 }
 B(0,-.115,z,.022,.009,.022,wire,'wire','knob')
 // The cord follows the column and disappears behind the stand.
 const cord=[[.017,.139,z-.056],[.078,.128,z-.167],[.076,.1,z-.304],[.066,.121,z-.443],[.056,.197,z-.481],[.034,.224,z-.535],[.025,.219,floor+.053]]
 for(let j=1;j<cord.length;j++)beam(...cord[j-1],...cord[j],.006,0x6f654d,'p','rod')
 set()
}
function lights({B,beam},floor){
 for(const [x,y,h,s,day] of [[.159,3.34,.604,.713,false],[-.706,-1.923,.78,1,true]]){
  const z=floor+h
  B(x,y,z,s,s,s,day?0x6b3d29:0x66817d,'enamel',day?'pedestal11':'vase11')
  B(x,y,z+.018*s,.098*s,.098*s,.093*s,day?0x9f7852:0x60625e,'b','circle')
  for(let i=0;i<3;i++){
   const a=i*tau/3
   beam(x,y,z+s*.35,x+s*.091*Math.cos(a),y+s*.091*Math.sin(a),z+s*.471,.003*s,brass,'b','rod')
  }
  B(x,y,z+.356*s,.081*s,.081*s,.124*s,0xffefd8,'china','knob')
  B(x,y,z+.312*s,.047*s,.047*s,.121*s,0x625638,'b','rod')
  for(const [d,r] of [[.277,.173],[.477,.094]]){
   B(x,y,z+d*s,r*s,r*s,.082*s,0xd5b784,'p','circle')
   for(let i=0;i<72;i++){
    const a=tau*i/72,p=r*(i%2?.968:1.005)
    B(x+p*s*Math.cos(a),y+p*s*Math.sin(a),z+s*(d+(i%2?.002:-.002)),.015*s,.015*s,.009*s,day?0xf3dec0:0xe3c893,'shade','knob')
   }
  }
 }
 // Edge of the headboard, woven mat binding and power line beside the nightstand.
 for(const k of signs){
  B(-.951+k*.775,2.52,floor+.505,.038,2.066,.049,0x864633,'w','soft')
  B(-.951+k*.748,2.516,floor+.515,.014,1.987,.005,0xb3995d,'p')
 }
 B(-.951,1.49,floor+.505,1.55,.041,.047,warm,'w','soft')
 B(.12,3.511,floor+1.618,.012,.012,1.953,0xcdac78,'p','rod')
 for(let j=0;j<6;j++)B(.12,3.508,floor+.739+j*.337,.017,.022,.012,brass,'b','rod')
}
function dial({B,beam},floor){
 const x=-.009,y=3.205,z=floor+.696,ink=0x322b2a
 const cyl=(v,d,h,c,m='b')=>B(x,y-v,z,d,d,h,c,m,'rod',0,H)
 cyl(.015,.149,.035,0xa4a395);cyl(.032,.142,.012,0x686761)
 cyl(.039,.132,.004,0xffefcc,'china')
 for(const r of [.066,.071])B(x,y-.038,z,r,r,.056,0xbfb8a9,'wire','circle',0,H)
 for(let i=0;i<60;i++){
  const a=i*pi/30
  B(x+.058*Math.sin(a),y-.042,z+.058*Math.cos(a),i%5?.0008:.002,.001,i%5?.003:.007,ink,'p','box',a)
 }
 // Small raised numbers along the same circular path as the minute track.
 const nodes=[[-1,1],[1,1],[1,0],[1,-1],[-1,-1],[-1,0],[-1,0]]
 for(let i=1;i<=12;i++){
  const a=i*pi/6,s=String(i)
  for(let j=0;j<s.length;j++){
   const u=x+.046*Math.sin(a)+.007*(j-(s.length-1)*.5),v=z+.046*Math.cos(a)
   const path=[[0,1,2,3,4,5,0],[0,1,2,3],[0,1,2,5,4,3],[0,1,2,5,2,3,4],[0,5,2,1,2,3],[1,0,5,2,3,4],[1,0,5,2,3,4,5],[0,1,2,3],[5,0,1,2,3,4,5,2],[2,5,0,1,2,3,4]][+s[j]]
   const node=n=>[u+.00235*nodes[n][0],y-.042,v+.00475*nodes[n][1]]
   for(let k=1;k<path.length;k++)beam(...node(path[k-1]),...node(path[k]),.0011,ink,'p')
  }
 }
 for(const [angle,len] of [[.673,.044],[-1.183,.031]]){
  const xy=t=>[x+t*Math.sin(angle),y-.044,z+t*Math.cos(angle)]
  beam(...xy(-.006),...xy(len*.66),.004,ink,'p')
  beam(...xy(len*.66),...xy(len),.0019,ink,'p')
 }
 cyl(.046,.008,.005,brass)
 B(x,y-.05,z,.136,.136,.003,0xd5e6df,'g','rod',0,H)
 for(const k of signs)B(x+k*.047,y,z-.09,.016,.016,.008,0xb9aea1,'wire','knob')
}

// Split bamboo strands and fine warp threads. Fade to the local average
// at grazing angles to keep distant fibres from shimmering during a walk.
function bedding({B,parent,tx},floor){
 const mat=new T.MeshStandardMaterial({roughness:.76,color:0xceb675})
 mat.onBeforeCompile=s=>{
  s.vertexShader='varying vec2 vMat;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vMat=uv;')
  s.fragmentShader='varying vec2 vMat;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 t=vMat*vec2(177.,353.);
   vec2 fade=1.-smoothstep(vec2(.29),vec2(.94),fwidth(t));
   vec2 ridge=smoothstep(vec2(.21),vec2(.5),abs(fract(t)-.5))*fade;
   float k=mod(floor(t.x)+floor(t.y),2.);
   float warp=mix(.0,k,fade.x*fade.y);
   float grain=fract(sin(floor(t.y)*13.773)*457.413);
   diffuseColor.rgb*=(.93+.123*(grain-.5)*fade.y-.21*ridge.y-.127*ridge.x+.165*warp*ridge.x+.031*sin(vMat.x*58.));
   diffuseColor.rgb*=.73+.27*smoothstep(.0,.04,min(min(vMat.x,1.-vMat.x),min(vMat.y,1.-vMat.y)));
  `)
 }
 const rush=new T.Mesh(new T.PlaneGeometry(1.511,2.033),mat)
 rush.name='Chiếu đan';rush.position.set(-.953,2.523,floor+.513)
 rush.receiveShadow=true;parent.add(rush)
 // Two faces joined at the stitched hem. A few gathers run inward from each edge.
 const g=new T.PlaneGeometry(1,1,52,36),p=g.attributes.position,edge=[]
 for(let j=0;j<p.count;j++){
  const u=.5+p.getX(j),v=.5+p.getY(j)
  const dx=Math.sin(u*pi),dy=Math.sin(v*pi),e=dx*dy
  const gathers=.011*Math.sin(u*59+4*v)*Math.exp(-dy*5)+.013*Math.cos(v*37+5*u)*Math.exp(-dx*5)
  const x=(u-.5)*(.735-.044*dy)+.014*Math.sin(v*4.1),y=(v-.5)*(.478-.049*dx)+.004*Math.cos(u*21)
  const z=.019+Math.pow(e,.47)*(.141+.01*Math.sin(u*14+v*7))+.014*Math.pow(1.-e,4)+gathers
  p.setXYZ(j,x,y,z)
 }
 for(let n=0;n<53;n++)edge.push(n)
 for(let n=1;n<37;n++)edge.push(n*53+52)
 for(let n=51;n>=0;n--)edge.push(36*53+n)
 for(let n=35;n>=1;n--)edge.push(n*53)
 const hem=new T.CatmullRomCurve3(edge.map(i=>new T.Vector3().fromBufferAttribute(p,i)),true)
 const low=g.clone(),lp=low.attributes.position
 for(let j=0;j<lp.count;j++)lp.setZ(j,Math.max(.001,.043-p.getZ(j)*.3))
 for(const i of edge)lp.setZ(i,p.getZ(i))
 g.computeVertexNormals();low.computeVertexNormals()
 const linen=tx.f.clone()
 linen.repeat.set(1.64,1);linen.needsUpdate=true
 const textile=new T.MeshStandardMaterial({map:linen,side:T.DoubleSide,roughness:.813,color:0xf1fcff})
 for(const mesh of [new T.Mesh(g,textile),new T.Mesh(low,textile),new T.Mesh(new T.TubeGeometry(hem,180,.0033,5,true),new T.MeshStandardMaterial({color:0xb6caca}))]){
  mesh.position.set(-.978,3.178,floor+.514)
  mesh.rotation.z=-.071;mesh.name='Gối và đường viền';mesh.receiveShadow=true;parent.add(mesh)
 }
 B(-.978,3.178,floor+.514,1.006,.704,1,0xffffff,'ao','foot')
 // Woven hand fan on the low stand at the far corner of the headboard.
 const x=-1.86,y=3.28
 B(x,y,floor+.599,.282,.282,.032,dark,'w','rod')
 B(x,y,floor+.294,.124,.124,.596,warm,'w','bal')
 B(x,y,floor+.037,.217,.217,.045,dark,'w','rod')
 B(x,y,floor+.619,.204,.228,.006,0xbba76d,'p','rod')
 B(x,y,floor+.623,.105,.115,.086,0xf0cf8c,'p','circle')
 for(let r=.021;r<.103;r+=.005)B(x,y,floor+.623,r,r*1.08,.048,0xa38b53,'p','circle')
 B(x,y-.107,floor+.629,.012,.181,.007,0xb99258,'p','soft')
}

function radio({B,frame,set},floor){
 set(-1.059,.474,pi)
 const z=floor+.891
 B(0,0,floor+.775,.461,.272,1,0xffffff,'ao','foot')
 B(0,0,z,.341,.154,.23,0xd6cca5,'china','soft')
 B(0,-.074,z,.314,.014,.209,0xf1e6bd,'p','soft')
 B(0,-.082,z+.034,.286,.011,.116,0x635f4e,'p','soft')
 for(let n=-21;n<=21;n++)B(n*.0066,-.089,z+.036,.0039,.011,.12,0xffedc5,'p')
 for(let j=0;j<5;j++)B(0,-.088,z+.002+j*.019,.279,.002,.001,0xbeb38b,'p')
 B(0,-.097,z+.044,.014,.006,.026,0x829084,'wire','soft')
 B(0,-.099,z+.042,.005,.003,.013,0xbdac7c,'b')
 frame(0,-.087,z-.058,.154,.058,.005,.016,0xbda77e,'p')
 B(0,-.088,z-.058,.145,.013,.046,0x5e716d,'china')
 for(let i=0;i<=32;i++)B(-.065+i*.0041,-.096,z-.053,.0009,.002,i%4?.006:.014,0xf4e8c9,'p')
 for(let i=0;i<3;i++)B(0,-.096,z-.077+i*.007,.139,.002,.001,0xc6c8ad,'p')
 B(-.019,-.097,z-.057,.002,.002,.039,0xae4335,'p')
 for(const k of signs){
  B(k*.107,-.089,z-.059,.052,.052,.014,0x948467,'b','rod',0,H)
  B(k*.107,-.102,z-.059,.042,.042,.021,0xf0e4bc,'p','rod',0,H)
  B(k*.107,-.114,z-.059,.015,.015,.027,brass,'b','circle',0,H)
  B(k*.107,-.116,z-.047,.002,.004,.012,0x8c7d66,'p','box',.1)
  B(k*.118,0,floor+.781,.046,.095,.011,0x644e3c,'p')
 }
 set()
}
function paper({B,set,beam},floor){
 const hues=[0x815443,0xc29e68,0x718163,0xbdb082,0x45564b,0x44535c,0xcaba94,0x807956,0xbe8666]
 function pile(x,y,z,w,d,n,spin,index){
  set(x,y,spin)
  B(0,0,floor+z+.001,w*1.45,d*1.48,1,0xffffff,'ao','foot')
  let top=z
  for(let i=0;i<n;i++){
   const h=.013+.009*(i%2),dx=Math.sin(i*4)*.006,c=hues[(index+i)%hues.length],sz=floor+top
   B(dx,0,sz+h*.5+.002,w,d,h,0xe2d1ad,'p')
   for(const t of [0,h+.003])B(dx,0,sz+t+.001,w+.006,d+.004,.002,c,'p','fillet')
   B(dx-w*.5,0,sz+h*.5+.002,.009,d+.004,h+.004,c,'p','soft')
   for(let j=0;j<3;j++)B(dx,0,sz+h*(.26+j*.24)+.002,w+.001,d+.001,.0007,0xb7a481,'p')
   top+=h+.005
  }
  const h=floor+top+.0002
  for(let k of signs){
   B(0,k*d*.414,h,w*.86,.0018,.001,cream,'p')
   B(k*w*.43,0,h,.0018,d*.83,.001,cream,'p')
  }
  set()
 }
 pile(-1.411,.378,.775,.195,.155,3,-.065,2)
 pile(-1.667,.379,.775,.163,.154,2,.052,5)
 pile(-1.485,.612,.775,.212,.205,2,.045,0)
 pile(-1.733,.609,.775,.146,.131,1,-.111,6)
 pile(-1.612,-1.871,.78,.162,.243,2,.012,0)
 pile(-1.411,-1.865,.78,.167,.238,1,-.031,6)
 // The shelves have separated groups and a small round medallion on a square support.
 for(let j=0;j<4;j++){
  const z=floor+.148+j*.507
  B(-.877,-.409,z+.226,1.901,.023,.455,0x773720)
  if(j===3)continue
  for(let k of signs){
   let x=k<0?-1.762:.006
   const n=[[8,6],[6,9],[10,8]][j][k<0?0:1]
   for(let i=0;i<n;i++){
    const w=.029+.019*(.5+.5*Math.cos(1.82*i+2.1*j+k)),d=.15+.022*Math.sin(1.59*i),h=.202+.02*Math.sin(i*.92+j*2.14)
    const c=hues[(i*2+j+(k<0?0:4))%hues.length],a=i===n-1?-k*.115:0
    const X=x-k*w*.5+.5*h*Math.sin(a),Y=-.551+.009*Math.cos(i)
    B(X,Y+d*.5,z+h*.5,w-.003,d,h-.007,0xe2d4ad,'p','box',a)
    for(let t of signs)B(X+t*w*.48,Y+d*.5,z+h*.5-t*w*.48*Math.sin(a),.002,d+.002,h,c,'p','box',a)
    B(X,Y,z+h*.5,w,.013,h,c,'p','soft',a)
    for(let t of [-.38,.32])B(X+h*t*Math.sin(a),Y-.0066,z+h*(.5+t),w*.89,.002,.003,0xc8b377,'p','box',a)
    x-=k*(w+.003)
   }
  }
 }
 B(-.866,-.509,floor+1.273,.193,.048,.222,0xa77b4d,'w','fillet')
 B(-.866,-.541,floor+1.273,.14,.14,.021,0x866538,'b','rod',0,H)
 B(-.866,-.556,floor+1.273,.059,.059,.089,brass,'b','circle',0,H)
 // V-shaped envelope flaps, thin deckled edges and a rolled paperweight.
 for(let j=0;j<4;j++){
  const z=floor+.954-j*.033,y=-1.807-j*.052
  B(-1.123,y,z,.255,.027,.091,0xc09c6d,'p','box',0,-.253)
  for(const k of signs)beam(-1.123+.124*k,y-.027,z+.037,-1.123,y-.015,z-.008,.003,0x765538,'p')
 }
 for(const x of [-1.359,-1.037]){
  for(let k of signs)B(x-.011,-2.276+k*.141,floor+.801,.163,.0012,.0009,0xbcb29d,'p')
  for(let j=0;j<4;j++)B(x+j*.0006,-2.276,floor+.786+j*.0013,.223,.343-j*.0007,.001,[0x927a59,0xd9cfb8][j%2],'p')
  B(x,-2.324,floor+.801,.104,.033,1,0xffffff,'ao','foot')
 }
 for(const q of [-.047,.047])B(-1.359+q,-2.322,floor+.823,.017,.017,.005,0x866747,'p','rod',H)
 beam(-1.095,-2.282,floor+.812,-1.022,-2.31,floor+.812,.019,0xd8d2be,'china','rod')
 beam(-1.023,-2.31,floor+.812,-1.009,-2.316,floor+.812,.012,0x716858,'wire','rod')
}
function hall({B,beam,set}){
 for(const k of signs)for(let j=0;j<5;j++){
  set(k*1.041,-2.736+j*.887,H*k)
  for(const i of signs){
   B(i*.184,0,.854,.031,.045,.519,dark,'w','soft',0,-.058)
   B(i*.16,.083,.497,.034,.188,.03,dark)
   B(i*.178,-.025,1.014,.007,.008,.007,brass,'b','knob')
  }
  B(0,.011,1.026,.397,.048,.184,0x582f21,'w','soft',0,-.073)
  B(0,0,.731,.374,.024,.039,dark)
  B(0,.166,.601,.401,.401,.024,0x603326,'w','soft')
 }
 set()
 for(let k of signs){
  B(k*.559,-.961,.945,.014,4.29,.012,0xb0724b)
  for(let j=0;j<5;j++)B(k*.51,-2.71+j*.894,.961,.008,.008,.001,0x753627,'p','rod')
 }
}
export function craft11(api,floor){
 const {tx,parent}=api
 bedding(api,floor);fan(api,floor);lights(api,floor);dial(api,floor);radio(api,floor);paper(api,floor);hall(api)
 tx.lacquer.slab(parent,0,-.961,.9609,1.138,4.297,0x854326,.365)
 tx.lacquer.slab(parent,-1.163,-2.129,floor+.779,1.543,.824,0x8d472a,.413)
 tx.lacquer.slab(parent,-.92,.505,floor+.7746,1.946,.614,0x794027,.452)
 tx.lacquer.slab(parent,.149,3.315,floor+.6038,.49,.441,0x874029,.317)
}
export function heirlooms11({tx,parent,B,set,beam}){
 tx.lacquer.slab(parent,0,2.412,.83185,2.81,1.021,0x49271d,.142,.43)
 tx.lacquer.slab(parent,0,6.454,1.1322,2.026,.862,0x5b3425,.171)
 const slate=0x554942
 // Four curled, freestanding feet and separate turned spindles, panorama 30.
 const x=-.954,y=-.882
 for(const [z,d,h,c] of [[.749,1.213,.093,slate],[.694,1.226,.017,0x736059],[.806,1.257,.024,0x816d5e],[.826,1.238,.016,0x65564c]]){
  B(x,y,z,d,d,h,c,'enamel','octagon')
 }
 B(x,y,.009,1.196,1.138,1,0xffffff,'ao','foot')
 B(x,y,0,1,1,1,0x483b31,'enamel','spool11')
 for(let k=0;k<4;k++){
  set(x,y,pi*.25+H*k)
  B(0,0,0,1,1,1,slate,'enamel','foot11')
  B(.33,0,.457,.131,.131,.467,0x58473a,'enamel','bal')
  for(const t of signs){
   const pts=[[.108,.276],[.145,.256],[.173,.217],[.204,.19],[.246,.182],[.303,.189],[.349,.197],[.396,.184],[.428,.154],[.434,.127]]
   for(let i=1;i<pts.length;i++){
    const [a,b]=pts[i-1],[c,d]=pts[i]
    beam(a,t*.045,b,c,t*.045,d,.012,0x817789,'enamel','rod')
   }
   B(.348,t*.046,.193,.022,.023,.04,0x514853,'enamel','circle',0,H)
   B(.432,t*.044,.05,.026,.026,.037,0x817787,'enamel','circle',0,H)
  }
 }
 set()
 // Dark inner seams across the planking behind the incense burner.
 B(0,7.153,1.746,12.05,.021,3.432,0x361d14)
 for(let i=-24;i<=24;i++)B(i*.251,7.126,1.746,.245,.024,3.432,i%3===0?0x542e1c:0x4a2c22)
 for(const k of signs){
  set(k*6.163,3.711,k*H)
  for(let i=-17;i<=17;i++)B(i*.21,.091,1.702,.207,.023,3.338,i%3===0?0x4e2e22:0x5d3325)
  for(const z of [.145,3.257])B(0,.115,z,7.34,.045,.087,dark)
  set()
  for(let j=0;j<10;j++){
   const a=j*tau/10
   B(k*.714+.068*Math.cos(a),6.437+.068*Math.sin(a),1.764,.036,.034,.054,0xb68a4b,'b','knob')
  }
  B(.714*k,6.437,1.8,.134,.134,.006,0x503324,'b','rod')
  for(let i=0;i<5;i++)B(k*.714,6.437,1.514+i*.039,.041,.041,.083,0xa4793c,'b','circle')
  B(k*.116,6.459,1.823,.016,.016,.027,0xbc8b45,'b','knob')
 }
}
