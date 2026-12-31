import * as T from 'three'

// Local measurements in metres. Sightlines from 11_2 and the visitor photographs.
// The tea service and lamps occupy the front shelf, below the brass set.
const pi=Math.PI,tau=2*pi,S=Math.sin,C=Math.cos,sides=[-1,1]
const low=1.6375,upper=1.8755
function glaze(){
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.187,metalness:.04,side:T.DoubleSide})
 mat.name='Men trắng vẽ lam · hoa và lá'
 if(typeof document==='undefined')return mat
 const cn=document.createElement('canvas')
 cn.width=1536;cn.height=512
 const q=cn.getContext('2d')
 q.fillStyle='#fffcf5';q.fillRect(0,0,1536,512)
 q.strokeStyle='#1c4381';q.lineCap='round';q.lineJoin='round'
 function line(x,y,X,Y,w=3){
  q.lineWidth=w;q.beginPath();q.moveTo(x,y);q.lineTo(X,Y);q.stroke()
 }
 const leaf=(x,y,a,w,h,col)=>{
  q.save();q.translate(x,y);q.rotate(a)
  q.fillStyle=col;q.beginPath();q.moveTo(0,0)
  q.bezierCurveTo(-w,-.45*h,-w*.38,-.68*h,0,-h)
  q.bezierCurveTo(.16*w,-.72*h,w,-.26*h,0,0)
  q.fill();q.lineWidth=1.9;q.stroke()
  q.strokeStyle='#f7fdffc4';line(0,-h*.14,-.055*w,-h*.84,1.6)
  q.restore()
 }
 for(const y of [9,21,69,82,421,433,487,503])line(0,y,1536,y,y%2?5:2)
 for(let i=0;i<48;i++){
  const x=i*32
  for(let y of [45,461]){
   q.lineWidth=3;q.beginPath();q.arc(x,y+8,16,pi,2*pi);q.stroke()
   q.beginPath();q.arc(x,y+8,10,pi,2*pi);q.stroke()
   q.fillStyle='#184284';q.beginPath();q.arc(x,y+6,4,0,tau);q.fill()
   leaf(x+16,y+14,0,7,16,'#16447e')
  }
 }
 for(let i=0;i<6;i++){
  const x=128+256*i
  q.lineWidth=6;q.beginPath();q.moveTo(x-128,380);q.bezierCurveTo(x-44,292,x+53,454,x+128,380);q.stroke()
  for(let k of sides){
   q.beginPath();q.moveTo(x-22*k,376);q.bezierCurveTo(x+k*105,323,x+123*k,184,x+97*k,124);q.stroke()
   for(let j=0;j<6;j++){
    const v=j/5
    leaf(x+k*(92-55*v*v),183+j*35,k*(j%2?.64:-.78),24,66-j*3,j%2?'#386493':'#1b3e74')
   }
  }
  q.beginPath();q.moveTo(x,374);q.quadraticCurveTo(x-24,305,x,238);q.stroke()
  for(let j=-3;j<=3;j++)leaf(x,260,j*.392,35,145-Math.abs(j)*22,'#98b3d1')
  for(let j=-2;j<=2;j++)leaf(x,268,j*.661,40,98-Math.abs(j)*12,'#285288')
  for(let j=0;j<15;j++)leaf(x-111+j*15,395+S(j)*5,.7*C(j*2),9,19,'#33568f')
 }
 const tex=new T.CanvasTexture(cn)
 tex.colorSpace=T.SRGBColorSpace;tex.wrapS=T.RepeatWrapping;tex.anisotropy=8
 mat.map=tex
 mat.customProgramCacheKey=()=> 'glaze19'
 mat.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 n19=inverseTransformDirection(normal,viewMatrix);
   vec3 r19=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
   float flash19=pow(max(0.,1.-abs(r19.x+.4)),33.)*.19+pow(max(0.,1.-abs(r19.z-.57)),23.)*.132;
   float spec19=pow(max(0.,dot(r19,normalize(vec3(.31,.64,.684)))),77.);
   outgoingLight=outgoingLight*.52+diffuseColor.rgb*(.355+.214*n19.y+.09*n19.z)+vec3(.92,.964,1.)*(flash19+.68*spec19);
   #include <opaque_fragment>`)}
 return mat
}

export function offerings19({begin,end,surface,oval,band,revolve,sweep,cast,wood,china,leaf,glass,contact,box}){
 let seed=1923
 const rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)
 const ivory=0xf7f4e8,blue=0x204a86,gold=0xe3b861,shine=0xfce3a7,dark=0x9f6930
 // From 11_2, the riser between shelves has square keys, a circular longevity
 // motif and a thin double surround. The rail is clear of the oil lamps.
 begin('Án thờ · ô chữ Thọ trên tầng giữa',15,wood)
 const raised=0x8c432e,ink=0x4a211b,redwood=0x753020
 const relief=(x,z,pts,r=.0033,col=ink,y=3.682)=>sweep(pts.map(([a,h])=>[a+x,y,h+z]),col,r,6,pts.length-1)
 for(let s of sides){
  for(let k=0;k<2;k++)relief(0,1.736,[[-1.12,s*(.078-k*.011)],[1.12,s*(.078-k*.011)]],.0037,k?raised:ink)
  for(let j=0;j<3;j++){
   const x=s*(.214+.355*j)
   const circle=Array.from({length:37},(_,i)=>[.055*S(tau*i/36),.055*C(tau*i/36)])
   relief(x,1.736,circle,.0031)
   for(let k of sides){
    const p=[[0,.054],[0,.03],[.029,.03],[.029,.042]]
    for(let t of sides)relief(x,1.736,p.map(([a,b])=>[a*t,b*k]),.0026)
    relief(x,1.736,[[-.05,.019*k],[.05,.019*k]],.0031)
    relief(x,1.736,[[-.054,.006*k],[.054,.006*k]],.0026)
    const key=[[.075,.055],[.075,0],[.109,0],[.109,.033],[.097,.033],[.097,.014],[.086,.014],[.086,.048],[.134,.048],[.134,.028],[.118,.028],[.118,.007],[.157,.007],[.157,.048],[.146,.048],[.146,.021]]
    for(let t of sides)relief(x,1.736,key.map(([a,b])=>[a*t,b*k]),.003)
   }
  }
 }
 for(const k of sides){
  for(let j=0;j<3;j++){
   const x=k*(.082+j*.16)
   for(let s of sides){
    const a=[[.001,.031],[.061,.031],[.061,-.023],[.019,-.023],[.019,.012],[.042,.012],[.042,-.004]]
    relief(x,1.93,a.map(([x,y])=>[x*s,y]),.0034,raised,3.932)
   }
  }
 }
 end()
 const porcelain=glaze()
 begin('Án · men lam trên kỷ trà và bình hoa',16,porcelain)
 // UV coordinates follow physical height, not the unevenly spaced lathe rows.
 const vessel=(x,y,z,rows,n=56,repeats=1)=>{
  const max=Math.max(...rows.map(r=>r[0]))
  surface(n,rows.length-1,(u,v,j)=>{
   const [h,r,lum=1]=rows[j],t=u*tau
   return [x+r*S(t),y-r*C(t),z+h,lum,u*repeats+.084,h/max]
  },0xffffff,false)
 }
 const Y=3.39,H=low+.051
 for(let x of [-.096,0,.096]){
  vessel(x,Y,H,[[0,.021,.67],[.003,.025],[.01,.026],[.014,.033],[.026,.038],[.05,.04],[.057,.0385],[.059,.041],[.062,.041],[.062,.036]],40)
  vessel(x,Y,H+.062,[[0,.041],[.005,.041],[.009,.038],[.014,.03],[.018,.02],[.02,.011],[.021,0]],40)
 }
 const px=.31,py=3.378
 vessel(px,py,low+.007,[[0,.04,.65],[.005,.047],[.011,.044],[.024,.061],[.043,.069],[.064,.071],[.081,.066],[.094,.051],[.099,.039],[.106,.038],[.11,.042]])
 vessel(px,py,low+.117,[[0,.044],[.005,.045],[.009,.04],[.02,.022],[.023,.009],[.023,0]],40)
 // Open vase necks. The two bouquets are at different elevations.
 for(const [x,y,z,s] of [[.812,3.984,upper+.043,.88]]){
  vessel(x,y,z,[[0,.061,.7],[.011,.072],[.031,.071],[.065,.085],[.111,.099],[.159,.103],[.193,.094],[.218,.077],[.237,.054],[.257,.045],[.288,.043],[.32,.052],[.349,.068],[.353,.075],[.36,.074],[.36,.065],[.33,.052,.72],[.282,.035,.44],[.25,.034,.24]].map(([h,r,k])=>[h*s,r*s,k]))
 }
 const fx=-.835,fy=3.987
 vessel(fx,fy,upper+.175,[[0,.064],[.008,.068],[.016,.066],[.023,.106],[.032,.148],[.049,.177],[.069,.192],[.074,.192],[.076,.185],[.055,.162],[.034,.105],[.023,.001]],64,2)
 end()
 begin('Án · đôn sứ, tay cầm và vòi ấm',16,china)
 for(let x of [-.096,0,.096]){
  revolve(x,Y,[[H+.081,.011],[H+.086,.007],[H+.092,.014],[H+.098,.012],[H+.1,.003]],blue,18)
  band(x,Y,H+.061,.041,.041,.0018,blue,32)
 }
 // The tea tray is a low-footed scalloped stand with three distinct recesses.
 box(0,Y,low+.039,.374,.134,.023,ivory,china,.008)
 for(let j of sides){
  for(let k of sides)oval(.142*j,Y+.042*k,low+.017,.026,.019,.017,blue,0,0,16)
  for(let i=-5;i<=5;i++){
   const x=i*.031,y=Y+.066*j
   sweep([[x-.016,y,low+.034],[x,y+.002*j,low+.02],[x+.016,y,low+.034]],blue,.003,6,6)
   oval(x,y,low+.039,.007,.002,.005,blue)
  }
  sweep([[-.178,Y+j*.057,low+.049],[-.112,Y+j*.067,low+.051],[.113,Y+j*.067,low+.051],[.18,Y+j*.057,low+.049]],blue,.002)
 }
 revolve(px,py,[[low,.053],[low+.002,.064],[low+.007,.068],[low+.008,.038]],ivory,40)
 revolve(px,py,[[low+.14,.012],[low+.144,.008],[low+.151,.016],[low+.158,.012],[low+.16,.001]],blue,24)
 // Handle and spout point along the tray, clear of the neighbouring lamp.
 sweep([[px+.048,py,low+.096,.011],[px+.096,py,low+.121,.008],[px+.111,py,low+.104,.008],[px+.099,py,low+.064,.007],[px+.059,py,low+.038,.009]],ivory,.007,10,24)
 sweep([[px-.048,py,low+.05,.021],[px-.077,py,low+.076,.014],[px-.083,py,low+.101,.01],[px-.101,py,low+.127,.011]],ivory,.01,14,18)
 oval(px-.102,py,low+.128,.008,.008,.002,0x193359,0,.62)
 for(let k of sides){
  sweep([[px+.059,py+k*.008,low+.095],[px+.097,py+k*.007,low+.12],[px+.11,py+k*.007,low+.102],[px+.096,py+k*.006,low+.066]],blue,.0015)
  sweep([[px-.057,py+k*.015,low+.05],[px-.078,py+k*.014,low+.079],[px-.083,py+k*.01,low+.101],[px-.1,py+k*.01,low+.126]],blue,.0016)
 }
 for(const [x,y,z,s] of [[.812,3.984,upper+.043,.88]]){
  for(const [h,r] of [[.011,.072],[.225,.069],[.244,.052],[.354,.075]])band(x,y,z+s*h,r*s,r*s,.0021,blue)
 }
 end()
 // The 11_2 candlesticks and censer share the same raised shelf. There is
 // clearance between the large wax trays and the two handles of the censer.
 begin('Án · đôi chân nến và chân đèn dầu',18,cast)
 const lampY=3.549
 for(const k of sides){
  const x=.483*k,y=3.775
  const profile=[[0,.002],[.001,.096],[.009,.098],[.018,.093],[.022,.093],[.025,.083],[.036,.08],[.049,.068],[.055,.072],[.061,.072],[.065,.066],[.081,.064],[.091,.058],[.104,.057],[.112,.059],[.118,.058],[.129,.039],[.147,.035],[.152,.042],[.164,.042],[.169,.03],[.205,.029],[.218,.036],[.223,.037],[.226,.029],[.25,.028],[.257,.037],[.263,.052],[.27,.105],[.273,.138],[.279,.15],[.284,.148],[.281,.131],[.28,.081],[.284,.049],[.291,.032],[.296,.034],[.304,.026],[.317,.028],[.33,.033],[.348,.048],[.367,.053],[.374,.052],[.383,.038],[.397,.031],[.412,.03],[.417,.046],[.425,.046],[.432,.035],[.454,.037],[.461,.042],[.47,.042],[.48,.037],[.5,.044],[.519,.045],[.527,.057],[.537,.059],[.542,.053],[.54,.028],[.533,.003]]
  revolve(x,y,profile.map(([h,r])=>[h+upper,r]),gold,64,1,([X,Y,z,l],t)=>{
   const f=z-upper
   const d=.0014*S(t*(f<.14?22:15))*(f>.036&&f<.129||f>.428?.9:.16)
   return [X+S(t)*d,Y-C(t)*d,z,.96+.08*S(31*t)]
  })
  for(const j of [3,5,9,14,19,23,26,31,36,41,46,49,51,56]){
   const [h,r]=profile[j]
   band(x,y,upper+h,r,r,j===31?.0022:.0016,j%3?shine:dark,48)
  }
  for(let i=0;i<18;i++){
   const a=tau*i/18
   sweep([[.054,.072],[.078,.067],[.1,.059],[.121,.055]].map(([h,r],i)=>[x+S(a)*r,y-C(a)*r,upper+h,i===0||i===3?.001:.005]),i%2?shine:gold,.005,5,6)
  }
  const b=.266*k
  revolve(b,lampY,[[0,.037],[.006,.044],[.013,.042],[.017,.03],[.027,.028],[.036,.05],[.044,.051],[.05,.044],[.053,.03]].map(([h,r])=>[h+low,r]),dark,36)
  band(b,lampY,low+.04,.05,.05,.003,shine)
  revolve(b,lampY,[[.046,.03],[.057,.041],[.076,.05],[.091,.048],[.098,.043],[.101,.021]].map(([h,r])=>[h+low,r]),0xc4893f,36)
  band(b,lampY,low+.117,.031,.031,.003,gold)
  sweep([[b,lampY,low+.092],[b,lampY,low+.149]],0x39291b,.003)
 }
 end()
 begin('Án · bấc, nến đỏ và đôn gỗ',16,wood)
 for(const k of sides){
  const x=.483*k,y=3.775
  revolve(x,y,[[.534,.025],[.552,.026],[.834,.024],[.856,.023],[.868,.017],[.869,.014],[.864,.004],[.864,0]].map(([h,r])=>[h+upper,r]),0xbe1422,38,2,([a,b,h],t,v)=>[a+.002*v,b,h+.0013*S(t*2)*v,1-.107*C(t*5)])
  sweep([[x+.002,y,upper+.864],[x+.001,y,upper+.871],[x+.005,y+.004,upper+.878]],0x452a20,.0018)
  contact(x,y,upper+.001,.33,.29)
  contact(.266*k,lampY,low+.001,.16,.16)
 }
 contact(0,3.79,upper+.001,.41,.29)
 contact(0,Y,low+.001,.49,.25)
 contact(px,py,low+.001,.217,.205)
 // Turned timber rings, splayed feet and open aprons, fitted to the individual bases.
 for(const [x,y,z,r,h] of [[fx,fy,upper,.104,.175],[.812,3.984,upper,.087,.043]]){
  contact(x,y,z+.001,r*3.2,r*3.2)
  revolve(x,y,[[z,.67*r],[z+.006,r],[z+.013,r],[z+.019,.88*r],[z+.019,.001]],0x622719,40)
  revolve(x,y,[[z+h-.018,.81*r],[z+h-.014,1.04*r],[z+h-.004,1.08*r],[z+h,r],[z+h,.001]],0x803524,40)
  for(let i=0;i<6;i++){
   const a=i*pi/3
   const P=(v,d,w,t=0)=>[x+S(a+t)*d*r,y-C(a+t)*d*r,z+v*h,w]
   sweep([P(.1,.87,Math.min(.013,h*.09)),P(.3,.67,Math.min(.011,h*.23)),P(.613,.54,.012),P(.88,.85,.019),P(.95,.99,.01)],0x76301e,.01,8,9)
   if(h>.1)for(let j of sides){
    sweep([P(.5,.56,.006),P(.63,.72,.007,j*.155),P(.81,.82,.009,j*.476),P(.82,.85,.009,j*.276),P(.733,.805,.003,j*.313)],0x974c33,.006,6,12)
    for(let k=0;k<5;k++)oval(...P(.68+k*.04,.77+k*.029,.003,j*(.12+k*.06)).slice(0,3),.004,.004,.005,0xd9c5a3,0,0,7)
   }
  }
 }
 end()
 begin('Ảnh cận · lục bình hoa huệ',16,porcelain)
 for(const [x,y,z,s] of [[1.222,3.47,low+.052,1]]){
  vessel(x,y,z,[[0,.061,.7],[.011,.072],[.031,.071],[.065,.085],[.111,.099],[.159,.103],[.193,.094],[.218,.077],[.237,.054],[.257,.045],[.288,.043],[.32,.052],[.349,.068],[.353,.075],[.36,.074],[.36,.065],[.33,.052,.72],[.282,.035,.44],[.25,.034,.24]].map(([h,r,k])=>[h*s,r*s,k]))
 }
 end()
 begin('Ảnh cận · chỉ men hoa huệ',16,china)
 for(const [x,y,z,s] of [[1.222,3.47,low+.052,1]]){
  for(const [h,r] of [[.011,.072],[.225,.069],[.244,.052],[.354,.075]])band(x,y,z+s*h,r*s,r*s,.0021,blue)
 }
 end()
 begin('Ảnh cận · kệ hoa huệ',16,wood)
 for(const [x,y,z,r,h] of [[1.222,3.47,low,.103,.052]]){
  contact(x,y,z+.001,r*3.2,r*3.2)
  revolve(x,y,[[z,.67*r],[z+.006,r],[z+.013,r],[z+.019,.88*r],[z+.019,.001]],0x622719,40)
  revolve(x,y,[[z+h-.018,.81*r],[z+h-.014,1.04*r],[z+h-.004,1.08*r],[z+h,r],[z+h,.001]],0x803524,40)
  for(let i=0;i<6;i++){
   const a=i*pi/3
   const P=(v,d,w,t=0)=>[x+S(a+t)*d*r,y-C(a+t)*d*r,z+v*h,w]
   sweep([P(.1,.87,Math.min(.013,h*.09)),P(.3,.67,Math.min(.011,h*.23)),P(.613,.54,.012),P(.88,.85,.019),P(.95,.99,.01)],0x76301e,.01,8,9)
   if(h>.1)for(let j of sides){
    sweep([P(.5,.56,.006),P(.63,.72,.007,j*.155),P(.81,.82,.009,j*.476),P(.82,.85,.009,j*.276),P(.733,.805,.003,j*.313)],0x974c33,.006,6,12)
    for(let k=0;k<5;k++)oval(...P(.68+k*.04,.77+k*.029,.003,j*(.12+k*.06)).slice(0,3),.004,.004,.005,0xd9c5a3,0,0,7)
   }
  }
 }
 end()
 begin('Án · bầu đèn và chụp thủy tinh',12,glass)
 for(const k of sides){
  const x=.266*k
  revolve(x,lampY,[[.047,.034],[.067,.052],[.089,.054],[.106,.045],[.114,.031],[.118,.028],[.127,.034],[.15,.038],[.177,.026],[.192,.03],[.193,.027],[.177,.024]].map(([h,r])=>[low+h,r]),0xffecd7,32,2)
 }
 end()
 // Two kinds of flowers visible in the close-ups. Heads, leaves and spike bracts
 // grow directly from their stems. White ray florets form nested, concave rings.
 const botanical=leaf.clone()
 botanical.name='Hoa tươi, lá và quả'
 botanical.customProgramCacheKey=()=> 'natural19'
 botanical.onBeforeCompile=sh=>{
  sh.vertexShader='varying vec3 bot19;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n bot19=position;')
  sh.fragmentShader='varying vec3 bot19;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
  vec3 n19=inverseTransformDirection(normal,viewMatrix);
  float spot19=fract(52.982*fract(dot(floor(bot19*691.),vec3(.06711,.00584,.129))));
  float mix19=.86+.28*spot19;
  outgoingLight=(.49*outgoingLight+diffuseColor.rgb*(.305+.13*n19.y+.147*n19.z))*mix(1.,mix19,.62);
  #include <opaque_fragment>`)
 }
 begin('Án · quả và cánh thanh long',14,botanical)
 const X=fx,Yf=fy
 // The base level supports the central pomelo, the pink fruit faces the aisle.
 for(let i=0;i<5;i++){
  const x=X+[0,-.107,.098,.002,0][i],y=Yf+[.103,.005,.006,-.103,.002][i],z=upper+.288+(i===4?.117:0)
  const pink=i===3,r=pink?.058:.073
  surface(32,19,(u,v)=>{
   const a=(v-.5)*3.139,b=u*tau,t=r*C(a)*(1-.087*S(a)+.013*C(8*b))
   return [x+t*S(b),y-t*C(b),z+r*S(a)*(pink?1.34:1.05),.81+.19*S(a)+.082*C(6*b+v)]
  },[0x819739,0x819a42,0x75953a,0xce376d,0x78a142][i])
  if(!pink)sweep([[x,y,z+.07,.004],[x-.008,y+.006,z+.084,.003],[x+.003,y+.009,z+.095,.0018]],0x5e4826)
  if(pink)for(let j=0;j<19;j++){
   const t=j*2.4,a=-.8+j*.106
   const tip=(D,H,W)=>[x+S(t)*D,y-C(t)*D,z+H,W,W*.27]
   const b=r*C(a),h=r*1.34*S(a)
   sweep([tip(b-.007,h-.009,.004),tip(b+.003,h+.003,.011),tip(b+.009,h+.021,.007),tip(b+.009,h+.037,.0006)],j%3?0x8baf4c:0xb0bc48,.005,6,6,[S(t),-C(t),0])
  }
 }
 end()
 begin('Ảnh cận · cúc trắng và cành huệ',15,botanical)
 const blade=(x,y,z,t,w,l,h,c)=>{
  surface(4,6,(u,v)=>{
   const a=(2*u-1),b=w*a*Math.pow(Math.sin(v*3.1415),.76)*(1+.13*C(v*19)),r=l*v
   return [x+S(t)*r+C(t)*b,y-C(t)*r+S(t)*b,z+v*h+.24*l*S(pi*v)+.35*Math.abs(b),.76+.21*v+.12*S(u*6)]
  },c,false)
 }
 for(let j=0;j<9;j++){
  const a=j*2.4,r=.178*Math.sqrt(j/9),x=.812+r*S(a),y=3.984-r*C(a),z=2.548-.389*r+rand()*.034
  const stem=v=>[.812+(x-.812)*v,3.984+(y-3.984)*v,2.15+v*(z-2.15)]
  sweep([stem(0),stem(.49),stem(1)],0x406031,.0034,6,5)
  for(let i=0;i<6;i++)blade(...stem(.29+i*.094),a+i*2.4,.016,.069,.032+.022*C(i),i%2?0x375830:0x496a3d)
  oval(x,y,z,.018,.018,.014,0x9eac61)
  for(let k=0;k<3;k++)for(let i=0;i<15-k*2;i++){
   const t=tau*i/(15-k*2)+k*.219,rad=(.053-k*.014)*(.93+rand()*.17)
   surface(3,4,(u,v)=>{
    const b=(2*u-1)*.009*Math.pow(S(pi*.949*v),.59),l=.004+rad*S(v*1.52)
    return [x+S(t)*l+C(t)*b,y-C(t)*l+S(t)*b,z+.008*k+.024*S(v*2.76)+v*(.008*k-.018)+.19*Math.abs(b)-l*C(t)*.43,.67+.4*v]
   },k===2?0xece7cf:i%2?0xfaf8f1:0xfffffa,false)
  }
 }
 for(let j=0;j<10;j++){
  const a=j*2.4,r=.178*Math.sqrt(j/10),h=.54+.18*rand()-.46*r
  const stalk=v=>[1.222+S(a)*r*v**1.38,3.47-C(a)*r*v**1.38,1.986+h*v]
  sweep(Array.from({length:8},(_,i)=>[...stalk(i/7),.006-.003*i/7]),0x587e3a,.005,7,11)
  for(let k=0;k<4;k++)blade(...stalk(.18+.117*k),a+k*2.243,.01,.062,.13,0x739051)
  for(let k=0;k<12;k++){
   const v=.555+k*.037,t=a+2.4*k
   const [x,y,z]=stalk(v),l=.046-.0014*k,w=.022-.00136*k
   const p=(d,r)=>[x+w*S(t)*d,y-w*C(t)*d,z+l*d,r]
   sweep([p(0,.0034),p(.26,.0085),p(.67,.0091),p(1,.002)],k<7?0xfff8df:0xd4d99f,.007,7,8)
   blade(x,y,z,t,.005,w+.001,.021,0x97ad64)
   if(k<3)for(let i=0;i<4;i++)blade(x+w*.78*S(t),y-w*.78*C(t),z+l*.76,t+i*pi/2,.005,.013,.018,0xfffae9)
  }
 }
 end()
}
