import * as T from 'three'
// Distances in metres. Coordinates follow the floor survey. All the display
// modules below are built in the local frame of their own cabinet or bay.
const pi=Math.PI,tau=pi*2,H=pi/2,both=[-1,1]
const black=0x2d211d,teak=0x77442b,jade=0x355741,oak=0x9c6235,brass=0xb38c48,
 gold=0xe6bd63,earth=0xac7950,paper=0xe5d4b2,white=0xeeeadb,bronze=0x8e693c
export function fittings12(geo,mat,spun){
 geo.bow12=new T.CylinderGeometry(1.187,1.187,1.86,32,1,true,-.84,1.68).rotateX(H)
 geo.twig=new T.CylinderGeometry(.32,.5,1,6).rotateX(H)
 geo.twigCrown=new T.IcosahedronGeometry(.5,0)
 geo.urn12=spun([[.23,0],[.246,.031],[.241,.077],[.192,.112],[.179,.179],[.293,.283],[.322,.384],[.324,.445],[.284,.561],[.164,.67],[.142,.77],[.152,.889],[.212,.96],[.204,.998],[.176,.997],[.129,.861],[.113,.753],[0,.689]],24)
 geo.hoop12=new T.TorusGeometry(1,.02,5,32)
 geo.roll12=spun([[0,-.5],[.482,-.5],[.5,-.465],[.5,.466],[.48,.5],[0,.5]],24)
 const glow=new T.MeshBasicMaterial()
 const sheen=new T.MeshStandardMaterial({metalness:.18,roughness:.152,transparent:true,opacity:.085,depthWrite:false,side:T.DoubleSide})
 sheen.forceSinglePass=true
 sheen.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
   float edge=1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.);
   diffuseColor.a=.043+.31*pow(edge,3.)+min(.13,length(totalSpecular)*.19);
   #include <opaque_fragment>
  `)
 }
 mat.glaze12=sheen;mat.glow12=glow
 // Repeated, alternating strips of split reed are modelled in the material
 // so distant wall panels do not cost thousands of extra triangles.
 const weave=new T.MeshStandardMaterial({roughness:.844,side:T.DoubleSide})
 weave.onBeforeCompile=s=>{
  s.vertexShader='varying vec2 reeds;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   vec3 r=position*vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
   reeds=vec2(r.x+r.y,r.z);
  `)
  s.fragmentShader='varying vec2 reeds;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 st=mat2(.707,.707,-.707,.707)*reeds*vec2(52.,57.);
   vec2 ridges=abs(fract(st)-.5);
   float phase=mod(floor(st.x)+floor(st.y),2.);
   float v=mix(ridges.x,ridges.y,phase);
   float amount=1.-smoothstep(.36,1.21,length(fwidth(st)));
   float stain=sin(reeds.x*6.41+sin(reeds.y*3.02))*.059+sin(st.x*.656)*.027;
   diffuseColor.rgb*=.91+stain+(.09-.44*smoothstep(.329,.5,v)+.064*phase)*amount;
  `)
 }
 mat.reed12=weave
}
function vitrine({B},x,y,z,w,d,h){
 for(let i of both){
  B(x+i*w*.5,y,z+h*.5,.004,d,h,0xdcebed,'glaze12')
  B(x,y+i*d*.5,z+h*.5,w,.004,h,0xecf8ff,'glaze12')
  for(const j of both)B(x+i*w*.5,y+j*d*.5,z+h*.5,.006,.006,h,0x7b8c86,'b')
  B(x,y+i*d*.5,z+h,w,.012,.009,0x606e66,'b')
  B(x+i*w*.5,y,z+h,.009,d,.009,0x788982,'b')
 }
 B(x,y,z+h,w,d,.005,0xe4f4f3,'glaze12')
}
function miniTree({B,beam},x,y,z,h,seed){
 const a=seed*2.399
 B(x,y,z+.29*h,h*.036,h*.036,h*.58,0x604523,'p','twig')
 for(let i=0;i<6;i++){
  const t=i*2.397+a,bx=x+Math.cos(t)*.158*h,by=y+Math.sin(t)*.158*h,bz=z+h*(.573+.061*i)
  beam(x,y,z+h*.397,bx,by,bz,.017*h,0x674125,'p','twig')
  B(bx,by,bz,.33*h,.318*h,h*.382,[0x365a25,0x657730,0x566f29,0x749343,0x405f2c][(seed+i)%5],'p','twigCrown',t)
 }
}
function cottage(api,x,y,z,w,d,h){
 const {B,beam}=api
 B(x,y,z+.006,w*1.067,d*1.098,.012,0xbf9466,'p')
 B(x,y,z+h*.38,w,d,h*.704,0xc99455,'reed12')
 const r=z+h*.726,dx=w*.561,dy=d*.63,top=z+h
 for(const k of both){
  const slope=Math.hypot(h*.274,dy)
  B(x,y+k*dy*.5,r+h*.137,dx*2,slope,.014,0xb98648,'reed12','box',0,-k*Math.atan2(.274*h,dy))
  const n=Math.round(w*122)
  for(let i=0;i<n;i++){
   const u=x+dx*(i*2/(n-1)-1)
   beam(u,y,top+.008,u,y+k*dy,r+.005+.003*Math.sin(i*7.241),.009,[0xb99153,0xd5ab72,0xc09458,0xa37a44][i%4],'p')
  }
  B(x+dx*.87*k,y,r-.025,.019,d+.017,.025,0x865125,'p')
 }
 B(x,y,top+.012,dx*2+.014,.025,.024,0x906239,'p')
 const n=w>.6?7:5
 for(let i=0;i<n;i++){
  const u=x+(i/(n-1)-.5)*w*.97,v=y-d*.5
  B(u,v,z+.36*h,.013,.024,h*.72,0x895529,'p')
  if(i===n-1||i%2)continue
  const step=w*.97/(n-1)
  B(u+step*.5,v-.009,z+.308*h,step*.71,.012,.533*h,0x482c1a,'p')
  for(let j=-2;j<=2;j++)B(u+step*(.5+j*.118),v-.017,z+.312*h,.006,.006,.518*h,0x895023,'p')
 }
}
function village(api){
 const {B}=api
 B(0,0,.838,3.375,1.282,.053,0x885937,'p')
 B(0,0,.867,3.374,1.282,.027,0xae8057,'p')
 for(const k of both)B(0,k*.628,.884,3.369,.017,.024,bronze,'b')
 cottage(api,-.974,.06,.881,.652,.356,.263)
 cottage(api,.805,-.126,.881,1.026,.413,.291)
 cottage(api,.521,.374,.881,.354,.189,.178)
 cottage(api,-.635,.415,.881,.309,.167,.164)
 for(const [x,y,w,d] of [[-.102,.084,.606,.619],[-.428,-.423,.951,.207],[-1.41,-.393,.293,.341],[1.486,-.188,.224,.573]]){
  B(x,y,.894,w,d,.023,0x4f6526,'p')
  for(const k of both){
   B(x+k*w*.5,y,.911,.024,d,.041,0x304c21,'p')
   B(x,y+k*d*.5,.911,w,.022,.041,0x345522,'p')
  }
  for(let j=0;j<9;j++)B(x-w*.429+w*.107*j,y,.906,.012,d*.934,.011,0x738032,'p')
 }
 for(let i=0;i<28;i++){
  const x=-1.554+i*.114
  miniTree(api,x,.514+.051*Math.sin(3.55*i),.878,.141+.053*Math.sin(i*3.613),i)
 }
 for(let j=0;j<27;j++){
  const x=.28+.044*j,y=.159+.084*Math.sin(4*j)
  B(x,y,.897,.085,.082,.059,[0x698037,0x556732,0x5b7c34][j%3],'p','twigCrown',j*.27)
 }
 for(let j=0;j<8;j++)for(const k of both)miniTree(api,k*1.586,-.411+j*.12,.879,.212+.044*Math.sin(j*6.96),j+4)
 for(let i=0;i<5;i++)miniTree(api,-.354+i*.122,.307,.878,.178+.025*Math.cos(i*5),i)
 vitrine(api,0,0,.887,3.346,1.236,.587)
}
function lights({B},w,y,h){
 B(0,y,h,w,.037,.036,black,'p')
 const n=3
 for(let j=-n;j<=n;j+=2){
  const u=j*w*.132
  B(u,y,h-.049,.024,.024,.096,black,'p')
  B(u,y,h-.149,.093,.093,.152,0x2c2722,'p','rod',0,.45)
  B(u,y+.035,h-.219,.075,.075,.01,0xffe4b2,'glow12','rod',0,.45)
 }
}
function hut(api,w,variant){
 const {B,beam}=api
 for(let k=0;k<4;k++){
  const x=(k-1.5)*w/4
  B(x,-.049,1.915,w*.25-.061,.021,2.729,k===1?0xa16832:0xa76932,'reed12')
  for(let j=0;j<5;j++)B(x,-.073,.761+j*.563,w*.25,.023,.021,0x784a29)
 }
 for(let k of both){
  const x=k*(w*.5-.078)
  B(x,-.816,1.968,.065,.061,2.901,oak,'w','rod')
  beam(x,-.836,2.731,x-k*.674,-.836,3.301,.05,0x926038,'p','twig')
  B(x,-.796,3.248,.106,1.626,.082,oak)
  if(variant!==20){
   B(x,-.435,2.045,.023,.821,2.686,0xa96730,'reed12')
   for(let j=0;j<5;j++)B(x,-.429,.672+j*.574,.058,.89,.043,oak)
  }
  for(const z of [.772,2.773,3.222])for(let i=0;i<3;i++)B(x,-.817,z+.014*i,.046,.046,.123,0xd4a060,'p','halo')
 }
 for(let j=0;j<8;j++)B(0,-.125-j*.148,3.576-j*.048,w+.22,.058,.059,0x694226)
 for(let j=0;j<Math.floor(w*43);j++){
  const x=-w*.5+j/43
  beam(x,-1.113,3.321,x+.03*Math.sin(6.22*j),-1.181,3.019+.086*Math.cos(3.75*j)+.055*Math.cos(j*1.83),.021,[0x916034,0x643c23,0x945a2b][j%3],'p')
 }
 lights(api,w*.817,-1.387,3.835)
 if(variant===18||variant===19){
  const N=variant===18?4:3
  for(let i=0;i<N;i++){
   const x=variant===18?(i-1.5)*.914:-.087+i*.969
   B(x,-1.066,.577,.755,.461,.007,0xe5d19e,'reed12')
   for(const k of both)B(x,-1.052+k*.204,.582,.728,.011,.003,0xa23a24,'p')
   for(let p=0;p<2;p++)for(let j=0;j<5;j++){
    const X=x+(p===0?-.121:.121)
    B(X,-1.197+j*.021,(variant===18?.627:.584)+j*.003,.205,.002,.002,0xb99c71,'p')
   }
  }
  if(variant===19)for(const k of both){
   B(-1.401+k*.819,-1.03,.793,.074,.093,.453,oak)
   B(-1.401,-1.04,.813+k*.143,1.662,.048,.032,oak)
  }
 }
}
function loom({B,beam}){
 for(const k of both){
  B(.378,-.687+k*.397,1.555,.031,.037,.675,0xbe915e)
  beam(.378,-.687+k*.397,1.862,.783,-.687+k*.397,2.654,.008,0xead8b9,'p')
  B(1.167,-.686+k*.36,1.403,.091,.054,.461,oak)
  B(-1.117,-.682+k*.468,1.435,.287,.287,.033,0xc39763,'p','rod',0,H)
 }
 for(let j=0;j<70;j++){
  const y=-1.043+j*.0103
  beam(.196,y,2.155,.347,y,1.485+j%2*.105,.0026,0xeed4a8,'p')
  beam(.357,y,1.485+j%2*.105,1.099,y,1.473,.0026,0xdab478,'p')
 }
 for(let i=0;i<5;i++)B(.362,-.695,1.397+i*.048,.034,.823,.019,0xb37d42)
 // Spoked winding wheel to the right of the loom.
 const x=2.114,y=-.856,z=1.076
 for(const k of both){
  B(x,y+k*.067,z,.396,.396,.412,oak,'w','rim11',0,H)
  beam(x,y+k*.067,z,x-.216,y+k*.067,.562,.032,oak)
  beam(x,y+k*.067,z,x+.216,y+k*.067,.562,.032,oak)
 }
 for(let j=0;j<12;j++){
  const a=j*pi/6,u=x+.394*Math.cos(a),v=z+.394*Math.sin(a)
  beam(x,y,z,u,y,v,.014,0x9d6d39,'p','twig')
  B(u,y,v,.021,.174,.021,0xad7546)
 }
 B(x,y,z,.099,.099,.297,0x83512b,'w','rod',0,H)
 B(x+.084,y-.155,z,.217,.027,.026,oak)
 B(x+.176,y-.183,z,.028,.108,.028,oak,'w','rod',0,H)
}
function canopy({B,beam},w){
 for(const k of both){
  B(k*(w*.5-.076),-.802,1.984,.126,.123,3.165,black)
  B(k*(w*.5-.076),-.802,.621,.239,.229,.223,0x594132)
  beam(k*(w*.5-.082),-.84,2.925,k*(w*.5-.546),-.84,3.455,.064,0x50311d)
  for(const z of [.723,3.232,3.414])B(k*(w*.5-.076),-.802,z,.21,.192,.041,0xb58341)
 }
 B(0,-.853,3.341,w+.393,.18,.183,0x46281e)
 B(0,-.963,3.345,w+.379,.045,.029,0xad7845)
 const n=Math.round(w/.146)
 for(let i=0;i<=n;i++){
  const u=w*(i/n-.5)
  for(let j=0;j<2;j++){
   const c=[0x9f4324,0xbe5b31,0xa64825][(i+j)%3]
   B(u,-.805-j*.147,3.681-j*.058,.147,.147,.389,c,'p','rod',0,H-.38)
   if(j)B(u,-1.137,3.552,.142,.142,.029,c,'p','roll12',0,H)
  }
  B(u,-.967,3.121,.067,.683,.095,oak,'w','box',0,.169)
 }
 lights({B},w*.881,-.938,3.032)
}
function stretcher({B,beam}){
 // The dark curved yoke stands in front of the painted procession in photo 23.
 const path=[[-1.708,.862],[-1.694,.931],[-1.584,.976],[-.998,.984],[-.591,.828],[-.297,.781],[0,.766],[.297,.781],[.591,.828],[.998,.984],[1.584,.976],[1.694,.931],[1.708,.862]]
 const line=new T.CatmullRomCurve3(path.map(([u,z])=>new T.Vector3(u,-.675,z))).getPoints(60)
 for(let i=1;i<line.length;i++)beam(...line[i-1].toArray(),...line[i].toArray(),.062,0x241b15,'w','rod')
 B(0,-.426,.535,4.482,.768,.016,0xb2361f,'p')
 B(0,-.795,.263,4.635,.034,.426,0xc1a380,'p')
 B(0,-.819,.447,4.62,.018,.017,0xeecc9c,'b')
 for(const k of both){
  B(k*1.062,-.676,.753,.047,.047,.438,0x291a16,'p','rod')
  B(k*1.062,-.676,.546,.138,.138,.018,black,'p','rod')
  B(k*1.708,-.675,.864,.072,.069,.076,0x36281a,'w','knob')
  B(k*1.076,-.675,.982,.067,.067,.051,bronze,'b','rod',H)
 }
}
function cabinet(api,n,w){
 const {B,beam,frame}=api
 if(n===21){
  for(const [x,z] of [[-.613,1.964],[1.517,1.831]]){
   for(let i=0;i<24;i++){
    const a=i*tau/24,u=Math.sin(a),v=Math.cos(a)
    beam(x+u*.122,-.717+v*.122,.881,x+u*.218,-.717+v*.218,1.064,.006,0xba8d52,'p','twig')
   }
   for(let j=0;j<6;j++)B(x,-.717,.898+j*.03,.145+j*.014,.145+j*.014,.112,0x966032,'p','hoop12')
   for(const k of both)for(let j=0;j<4;j++)B(x+k*.193,-.717,1.045+j*.013,.034,.036,.008,0xd7a262,'p','rod')
  }
  B(0,-.675,.547,3.88,.022,.014,0xf0dfc9,'p')
 }
 if(n===22){
  vitrine(api,-1.412,-.425,1.126,1.779,.785,.458)
  for(let j=0;j<3;j++){
   let x=-1.928+j*.478
   for(let i=-2;i<=2;i++)B(x+.036*i,-.445,1.216,.021,.016,.092,0x452e1c)
   for(let k of both)B(x+k*.105,-.447,1.225,.012,.012,.144,0xb95a31)
   for(let i=-5;i<=5;i++)B(x+.026*i,-.331,1.312,.009,.252,.009,0xcc885c)
  }
  vitrine(api,1.414,-.364,1.525,1.317,.476,.359)
  for(let i=0;i<7;i++)B(1.411,-.398,1.552+i*.014,.442,.28,.003,0xd6b17c,'p')
 }
 if(n===24){
  for(let k of both){
   vitrine(api,k*2.184,-.355,.936,1.617,.642,.46)
   for(let j=-5;j<=5;j++)B(k*2.184+j*.137,-.66,.705,.122,.033,.318,j%2?oak:teak)
   frame(k*2.289,-.086,1.955,1.428,1.098,.026,.048,0x593723)
   for(let i=0;i<3;i++)B(k*(1.594+i*.571),-.496,3.311,.059,.059,.013,0xffe4a7,'glow12','rod')
  }
  frame(0,-.362,1.726,2.181,2.205,.052,.095,0xa6a098,'p')
  frame(0,-.373,1.726,2.087,2.127,.018,.096,0x291b17)
  frame(0,-.295,3.123,2.29,.507,.028,.054,0xc39347,'b')
 }
 if(n===25){
  // Dark recessed backdrop, layered arc and three stepped display plinths.
  for(let i=0;i<36;i++){
   const u=i*pi/36,v=(i+1)*pi/36
   beam(1.58*Math.cos(u),-.114,1.924+1.451*Math.sin(u),1.58*Math.cos(v),-.114,1.924+1.451*Math.sin(v),.067,0x3f2b24)
  }
  for(let k of both)B(k*1.58,-.115,1.195,.065,.078,1.472,0x472b20)
  for(let j=0;j<3;j++)B(0,-1.032+j*.04,.594+j*.107,1.543-.11*j,.031,.019,0xbda98e,'p')
  B(0,-.611,.922,1.311,.726,1,0xffffff,'ao','foot')
  for(let j=0;j<3;j++)B(0,-1.034+.04*j,.626+j*.107,1.535-j*.11,.012,.007,0xa58c69,'p')
  B(0,-.649,.932,1.398,.793,1,0xffffff,'ao','foot')
 }
 if(n===28){
  for(const k of both){
   B(.859*k,-1.122,.937,.069,.083,.721,0x5a2919,'w','bal')
   B(k*1.22,-1.031,.856,.472,.038,.08,teak)
   B(k*1.22,-1.038,.746,.456,.035,.033,oak)
  }
  B(0,-1.225,1.26,1.842,.05,.083,0x733f24)
  for(let j=-1;j<=1;j++)B(j*.531,-1.25,1.266,.478,.037,.044,0x483123)
  for(let i=0;i<3;i++){
   const x=.249+i*.11
   B(x,-.958,1.398,.091,.091,.012,white,'china','rod')
   B(x,-.958,1.405,.076,.076,.069,0xf2e9cd,'china','urn12')
   B(x,-.958,1.446,.016,.016,.029,0x395874,'china','circle')
  }
 }
}
// Only the printed surfaces are sampled from 26_0. Books, recess, glass,
// circular instrument, pins and bent pages have their own geometry.
export async function paperAtlas12(){
 const source=window.TU12
 if(!source)return null
 const image=new Image()
 image.src=source
 await image.decode()
 delete window.TU12
 const canvas=document.createElement('canvas')
 canvas.width=1024;canvas.height=768
 const ctx=canvas.getContext('2d')
 ctx.imageSmoothingQuality='high'
 ctx.drawImage(image,224/1160*image.width,267/1160*image.height,630/1160*image.width,631/1160*image.height,0,0,1024,768)
 const tex=new T.CanvasTexture(canvas)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 return tex
}
function paperFaces12({parent,tx}){
 if(!tx.pages12)return
 const pos=[],uv=[],indices=[]
 function point(x,y,z,u,v){
  pos.push(x,y,z)
  uv.push((u-224)/630,1-(v-267)/631)
 }
 // Corners of each page in the original cube face, normalised to 1160.
 function leaf(x,y,z,w,h,corners,bend=0,tilt=0){
  const start=pos.length/3
  for(let j=0;j<=5;j++)for(let i=0;i<=12;i++){
   const s=i/12,t=j/5
   const [a,b,c,d]=corners
   const U=(1-t)*(a[0]*(1-s)+b[0]*s)+t*(d[0]*(1-s)+c[0]*s)
   const V=(1-t)*(a[1]*(1-s)+b[1]*s)+t*(d[1]*(1-s)+c[1]*s)
   point(x+(s-.5)*w,y-bend*Math.sin(pi*s)+(t-.5)*h*Math.sin(tilt),z+(t-.5)*h*Math.cos(tilt),U,V)
   if(i&&j){
    const n=start+j*13+i
    indices.push(n-14,n-13,n,n-14,n,n-1)
   }
  }
 }
 for(let i=0;i<4;i++){
  const x=-.745+(i%2-.5)*.522,z=1.773+(i<2?1:-1)*.344
  leaf(x,-.652,z,.425,.577,[
   [[373,614],[392,616],[392,551],[373,553]],
   [[405,617],[450,618],[451,526],[405,529]],
   [[374,704],[393,709],[394,637],[375,640]],
   [[406,721],[448,726],[449,638],[408,636]]
  ][i],.007)
 }
 for(let j=-1;j<=1;j++)leaf(-.746+j*.455,-.797,.918,.364,.289,[
  [[253,795],[337,782],[343,769],[264,773]],
  [[268,805],[294,822],[366,800],[337,791]],
  [[414,865],[481,872],[518,828],[466,822]]
 ][j+1],.002,pi*.5-.106)
 leaf(.718,-.877,1.175,.441,.419,[[635,765],[735,758],[737,680],[634,684]],.021,.128)
 leaf(1.167,-.877,1.175,.441,.419,[[744,758],[813,749],[813,678],[745,680]],.019,.128)
 leaf(.946,-.743,2.722,1.047,.579,[[624,455],[827,469],[829,326],[624,291]])
 // Disc printing on the front of a thin separate brass cylinder.
 let start=pos.length/3
 point(.942,-.779,1.853,731,604)
 for(let j=0;j<=64;j++){
  const a=j*tau/64,c=Math.cos(a),s=Math.sin(a)
  point(.942+.347*c,-.779,1.853+.347*s,731+47*c,604-51*s)
  if(j)indices.push(start,start+j,start+j+1)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(indices);g.computeVertexNormals()
 const mesh=new T.Mesh(g,new T.MeshStandardMaterial({map:tx.pages12,roughness:.799,side:T.DoubleSide}))
 mesh.name='Gian 26 · Bản in, la bàn và sách mở'
 mesh.receiveShadow=true;parent.add(mesh)
}
function documents(api){
 const {B,beam,frame}=api
 B(0,-.326,1.934,3.428,.446,2.763,0x523d32,'p','fillet')
 B(0,-.579,.681,3.419,.411,.324,0x47372e,'p','fillet')
 B(-.742,-.606,2.927,1.811,.287,.381,0x4a342b,'p','fillet')
 B(-.742,-.669,2.678,1.706,.191,.035,0xeab572,'glow12')
 for(const k of both)B(k*1.683,-.537,1.782,.054,.113,2.475,0x734a24,'b')
 // Four suspended sheets behind the bowed glass on the left.
 B(-.747,-.588,1.735,1.69,.039,1.745,0x635441,'p')
 for(let i=0;i<4;i++){
  const x=-.745+(i%2-.5)*.522,z=1.773+(i<2?1:-1)*.344
  B(x,-.628,z,.44,.031,.595,paper,'p','fillet')
  for(const k of both)B(x+k*.184,-.659,z+.263,.017,.018,.017,brass,'b','knob')
 }
 for(let j=0;j<16;j++){
  const a=-.84+1.68*j/16,b=a+1.68/16
  const u=-.747+1.187*Math.sin(a),v=.176-1.187*Math.cos(a)
  const u2=-.747+1.187*Math.sin(b),v2=.176-1.187*Math.cos(b)
  for(const z of [.814,2.598])beam(u,v,z,u2,v2,z,.023,0x928368,'b','rod')
  B(.5*(u+u2),.5*(v+v2)+.072,.668,.135,.176,.284,0x543c2b,'p','fillet')
 }
 B(-.747,.176,1.66,1,1,1,0xd5edea,'glaze12','bow12')
 B(-.747,-1.011,1.689,.009,.013,1.80,0xada696,'b')
 B(-.747,-.674,.821,1.741,.621,.056,0xb9a288,'p')
 for(let k of both)B(-.747+k*.862,-.589,1.715,.022,.307,1.865,bronze,'b')
 for(let j=-1;j<=1;j++){
  const u=-.746+j*.455
  B(u,-.799,.865,.389,.307,.027,0x57422f,'p','box',0,.106)
  for(let i=0;i<4;i++)B(u,-.799,.888+i*.005,.371-i*.003,.291,.004,i%2?0xc7ac7a:0xefe0ba,'p','box',0,.106)
 }
 // The second case projects from the wall. Retain the original chart markings.
 const x=.942
 B(x,-.611,1.654,1.104,.111,1.579,0x6a4e37,'p')
 B(x,-.723,1.853,.767,.047,.799,0xbda379,'p','fillet')
 B(x,-.759,1.853,.71,.71,.038,0x8b6b3b,'b','roll12',0,H)
 for(const r of [.35,.078])B(x,-.781,1.853,r,r,.23,0xb4965f,'b','rim11',0,H)
 for(let k of both){
  B(x+k*.224,-.839,1.174,.449,.026,.434,0xb09561,'p','box',0,-.128)
  B(x+k*.224,-.859,1.174,.438,.012,.418,paper,'p','box',0,-.128)
  for(let t of both)B(x+k*.355,-.755,1.853+t*.37,.024,.026,.022,0xf1d598,'b','knob')
 }
 B(x,-.879,1.172,.012,.017,.426,0x877158,'p','box',0,-.128)
 vitrine(api,x,-.831,.846,1.139,.39,1.56)
 B(x,-.689,2.722,1.083,.104,.612,0x69482a)
 paperFaces12(api)
}
function timeline({B,beam},n,w){
 // Match the existing curved image mesh. Build the return, lighting and plinth
 // around the printed artwork without embedding another copy of the panorama.
 const h=n===26?2.333:2.252
 const point=(t,z)=>[(t-.5)*w,-.039-.461*((.533-t)/.533)**2,z]
 for(let i=0;i<42;i++){
  const a=i/42,b=(i+1)/42
  for(const k of both){
   if(n===26)continue
   const z=1.993+h*.5*k
   beam(...point(a,z),...point(b,z),.024,0xffdfad,'glow12','rod')
   beam(...point(a,z+k*.035),...point(b,z+k*.035),.063,0x734931,'p')
  }
 }
 for(let i=0;i<12;i++)B((i/11-.5)*w,-.789,.261,w/12-.004,.032,.411,0x533326)
 lights({B},w,-.695,3.421)
}
function boat({B,beam}){
 for(let i=0;i<28;i++){
  const a=i/14-1,b=(i+1)/14-1
  const z=t=>.576+.126*Math.abs(t)**3
  const u=.378*(1-.932*Math.max(a*a,b*b))
  B(0,.7035*(a+b),.5*(z(a)+z(b)),u*1.998,.097,.009,[0x995530,0x8a4b26,0xaa6337][i%3],'w','box',0,Math.atan2(z(b)-z(a),.1005))
  for(const k of both)B(k*u*.909,a*1.407+.05,.5*(z(a)+z(b))+.006,.01,.01,.006,0x56311d,'b','rod')
 }
 B(0,.049,.586,.681,.441,1,0xffffff,'ao','foot')
 for(const k of both){
  for(let j=0;j<6;j++){
   const y=k*1.391-j*.466*k
   B((j%2?.652:.57)*k,y,.395,.323,.358,.037,0x436b36,'p','knob',0,.153)
  }
  for(let j=0;j<18;j++){
   const z=.537,u=j/18,v=(j+1)/18
   const edge=t=>[k*.378*(1-.932*(t*2-1)**2),-1.407+t*2.814,.577+.126*Math.abs(2*t-1)**3]
   beam(...edge(u),...edge(v),.027,0x985731,'w','rod')
  }
  for(let j=0;j<8;j++){
   const y=-1.126+.299*j,x=k*(.6+.077*Math.cos(j*4)),z=.599+.18*Math.sin(4.095*j+k)
   beam(x,y,.33,x+.037*k,y,z,.009,0x496123,'p','twig')
   for(let m=0;m<7;m++){
    const a=tau*m/7
    B(x+.037*k+.053*Math.cos(a),y+.053*Math.sin(a),z,.11,.085,.033,j%2?0x447235:0x557c3f,'p','twigCrown',0,.157)
   }
   if(j%3===1)B(x+.038*k,y,z+.039,.013,.013,.084,0x516930,'p','twig')
   if(j%3===1)for(let m=0;m<12;m++){
    const a=tau*m/12
    B(x+.038*k+.048*Math.cos(a),y+.048*Math.sin(a),z+.098,.054,.046,.114,m%2?0xf3b5b4:0xffe8de,'p','knob',.438*Math.cos(a),-.438*Math.sin(a))
   }
  }
 }
}
export function shrine12({B,beam,frame}){
 // Bronze censer on a dressed stone plinth, photo 11_2.
 B(0,1.13,.221,.753,.747,.427,0xb7926d,'p','fillet')
 B(0,1.13,.431,.763,.756,.022,0x85491f,'enamel')
 frame(0,.749,.226,.679,.359,.012,.015,0x8f603b,'p')
 for(let i=-3;i<=3;i++){
  B(i*.082,.741,.223,.036,.036,.064,0x856546,'b','circle',0,H)
  for(const k of both)B(i*.082,.741,.224+.097*k,.028,.027,.03,0xd4a67c,'b','knob')
 }
 for(const k of both){
  for(let j=0;j<13;j++){
   const t=(j+.5)/13
   B(k*(.331+.049*Math.sin(t*tau)),1.13,1.118+t*.265,.076-.023*t,.077-.032*t,.057,gold,'b','knob')
  }
  B(k*.313,1.13,1.391,.094,.081,.07,gold,'b','knob')
  B(k*.292,1.088,1.401,.015,.012,.013,black,'p','knob')
  B(k*.326,1.13,1.305,.05,.058,.088,gold,'b','circle',0,H)
  beam(k*.189,1.031,.471,k*.15,1.031,.712,.055,0xc08b3d,'b','rod')
  for(let j=0;j<7;j++)B(k*(.194-j*.006),1.031,.483+.031*j,.069,.077,.043,0xbf8834,'b','knob')
  const x=1.3*k
  B(x,3.704,2.102,.625,.625,.757,0xcdb98b,'china','urn12')
  for(let j=-4;j<5;j++){
   const a=.33*j
   B(x+.195*Math.sin(a),3.704-.194*Math.cos(a),2.437,.017,.021,.081,0x5a553c,'p','knob',j*.229)
  }
  for(const [z,r] of [[2.139,.147],[2.223,.117],[2.595,.112],[2.733,.09],[2.831,.139]])
   B(x,3.704,z,r,r,.127,0x604628,'b','circle')
  // Brass cabinet door mouldings and radial leaves at the altar.
  frame(.907*k,3.371,1.419,.391,.741,.024,.033,0xa45336)
  frame(1.382*k,3.37,1.415,.214,.736,.017,.022,0x97472c)
  for(let j=-3;j<=3;j++)B(.907*k,3.344,1.404+j*.083,.071,.027,.114,0xd48759,'w','knob',.575*(j%2?1:-1))
  for(let j=0;j<7;j++){
   let a=j*2.413
   const X=k*(.834+.17*Math.cos(a)),y=3.575+.101*Math.sin(a),z=2.544+.129*Math.sin(a*1.72)
   beam(k*.875,3.667,2.234,X,y,z,.006,0x527133,'p','twig')
   for(let l=0;l<7;l++){
    const t=tau*l/7
    B(X+.041*Math.cos(t),y+.038*Math.sin(t),z,.052,.056,.081,j%2?0xef8c81:0xf7bd49,'p','knob',.59*Math.cos(t),-.59*Math.sin(t))
   }
  }
 }
 B(0,1.13,1.159,.594,.594,.017,0x724639,'p','roll12')
 for(let i=0;i<24;i++){
  const a=tau*i/24
  B(.265*Math.cos(a),1.13+.265*Math.sin(a),.969,.041,.039,.08,0xcf9f49,'b','knob',.21)
  B(.077*Math.cos(a),1.13+.081*Math.sin(a),1.195,.007,.007,.089+.059*Math.sin(i*1.22),0x81372c,'p','twig')
 }
 // The small carved screen visible through the centre of the altar.
 for(let r of [.102,.167,.203])B(0,3.345,1.413,r,r,.165,0xc77648,'w','circle',0,H)
 for(let j=0;j<12;j++)B(0,3.333,1.413,.072,.014,.154,0xd1855d,'w','petal',tau*j/12)
}
function crockery({B},x,y,z,s){
 B(x,y,z+.001,.19*s,.19*s,1,0xffffff,'ao','foot')
 for(const [r,h] of [[.066,.012],[.036,.047],[.043,.066]])B(x,y,z+h*s,r*s,r*s,.028*s,0x325171,'china','circle')
 for(let i=0;i<7;i++){
  const a=tau*i/7
  B(x+.037*s*Math.sin(a),y+.037*s*Math.cos(a),z+.046*s,.007*s,.007*s,.021*s,0x335574,'china','knob')
 }
}
export function rooms12(api,i,w,d,h,stone,gap){
 const {B,set,beam,frame}=api
 if(i===0){
  vitrine(api,6.141,d*.5-1.229,.954,2.296,1.063,.69)
  for(let j=0;j<12;j++){
   const x=5.747+j*.084
   B(x,2.184,1.008,.015,.104,.036,0x648a39,'p')
   B(x+.22,2.665,1.011,.017,.569,.019,0x446e36,'p')
  }
  for(let i=0;i<9;i++)miniTree(api,5.238+i*.163,2.985,.984,.126+.053*Math.cos(i*2),i)
  for(const k of both){
   const x=5.718+.268*k
   frame(x,2.431,1.137,.123,.176,.008,.016,oak)
   B(x,2.424,1.128,.101,.009,.147,black,'p')
   for(let j=-2;j<3;j++)B(x+j*.022,2.416,1.131,.006,.011,.156,0xb8874b,'p')
  }
  for(const sign of both)for(let j=0;j<3;j++){
   const x=-5.23*sign+sign*(-1.268+1.571*j),y=sign*(d*.5-.711)
   vitrine(api,x,y,.952,1.44,.732,.312)
  }
  for(const k of both)B(6.14,2.647+k*.532,1.627,2.293,.014,.021,0xffe6ae,'glow12')
  return
 }
 const lim=stone?0xb69b75:0x75412a
 const top=Math.min(h-.219,2.385)
 for(let k of both){
  set(0,k*d*.5,k>0?pi:0)
  for(let j of both){
   const x=j*(gap*.5+.123)
   for(const z of [.32,top*.487,top-.272]){
    B(x,.144,z,.065,.052,.11,bronze,'b','rod')
    B(x,.145,z+.057,.049,.047,.015,brass,'b','knob')
    for(let t of both)B(x+j*.069,.148,z+t*.027,.015,.009,.014,brass,'b','knob')
   }
   B(x,.099,top*.5,.087,.074,top,lim)
   const width=(w-gap)*.5,mid=j*(w+gap)*.25
   if(width>1.408){
    const hi=Math.min(2.11,h-.241)
    B(mid,.164,.843,width,.11,.032,lim)
    frame(mid,.102,(hi+.883)*.5,width,hi-.883,.048,.048,lim)
    const n=Math.max(2,Math.ceil(width/.79))
    for(let col=1;col<n;col++)B(mid+width*(col/n-.5),.105,(hi+.883)*.5,.036,.057,hi-.883,lim)
    for(let t of both)for(const z of [1.128,1.744])B(mid+t*(width*.5-.078),.143,z,.024,.033,.088,bronze,'b','rod')
    if(!stone){
     const n=Math.round(width/.19)
     for(let col=0;col<n;col++){
      let u=mid+width*((col+.5)/n-.5)
      B(u,.127,.491,width/n-.004,.042,.631,col%3?teak:0x70402b)
      if(h-hi>.48)B(u,.117,(h+hi)*.5,width/n-.005,.04,h-hi-.21,col%2?teak:0x6b402a)
     }
    }
   }
  }
  B(0,.151,top+.036,gap+.46,.129,.096,lim)
  B(0,.141,top+.117,gap+.57,.164,.04,lim)
  B(0,.154,h-.221,w-.1,.074,.026,lim)
  for(let k of both)for(let z of [.052,.127])B(k*(w+gap)*.25,.154,z,(w-gap)*.5,.074,.026,lim)
  set(k*w*.5,0,k*H)
  for(let z of [.078,.159,h-.221])B(0,.153,z,d-.26,.059,.037,lim)
  if(stone)for(let l=-1;l<=1;l++)B(l*d*.33,.156,h*.5,.124,.061,h-.26,0xc9b69b,'p')
 }
 set()
 if(stone){
  // Keep the centre and circulation strips of the undocumented annexes empty.
  for(let k of both)for(let j of both){
   const x=k*(w*.5-.184),y=j*(d*.5-.184)
   B(x,y,.141,.27,.27,.277,0xb1a18d,'p','fillet')
   B(x,y,h-.299,.31,.31,.159,0xd2c4b1,'p','fillet')
  }
  if(w>4.35&&d>3.11){
   for(let k of both)for(let j of both){
    const x=k*(w*.5-.174),y=j*d*.228
    B(x,y,h*.5,.112,.125,h-.23,0xd9c9ad,'p')
    B(x,y,h-.209,.217,.241,.135,0xc7b391,'p','fillet')
    B(x,y,.148,.192,.186,.245,0x9e8668,'p','fillet')
    beam(x,y,h-.621,x-k*.44,y,h-.166,.07,lim,'w')
   }
  }
  return
 }
 if(i>=5&&i<=8){
  for(let k of both){
   const x=w*.298*k
   if((k>0&&(i===5||i===7))||(k<0&&i===8)){
    const y=d*.19
    B(x,y,.553,1.932,1.435,.005,0xdbb475,'reed12')
    for(let j of both){
     B(x,y+j*.71,.546,1.965,.042,.079,teak)
     B(x+j*.93,y,.43,.062,1.413,.192,teak)
     B(x+.842,y+j*.707,.814,.078,.076,.593,teak,'w','bal')
     B(x+.841,y+j*.707,1.124,.092,.087,.127,oak,'w','knob')
     B(x+.651,y+j*.381,.638,.254,.016,.177,0xb88b4b,'p','knob')
    }
    for(let j=0;j<13;j++)B(x+.849,y-.626+j*.105,.777,.037,.038,.426,teak,'w','bal')
   }else if((i===6||i===7)&&k<0){
    for(let t=0;t<5;t++)crockery(api,x+.174*Math.cos(tau*t/5),-.567+.174*Math.sin(tau*t/5),.772,.877)
    B(x,-.567,.862,.088,.088,.068,0x304c78,'china','circle')
    B(x,-.567,.733,.451,.451,.138,oak,'w','hoop12')
   }else{
    B(x,.233,.728,1.886,.996,.008,0x723822,'w','fillet')
    for(let j of both){
     const y=.233+j*1.078
     B(x,y,.765,1.796,.041,.041,teak)
     B(x,y,.569,1.796,.041,.044,teak)
     for(let m=0;m<7;m++)B(x-.7+m*.234,y,.668,.056,.057,.201,0x8c4828,'w','bal')
     for(let l of both){
      B(x+l*.844,y,.724,.061,.057,.514,teak)
      B(x+l*.844,y,.978,.068,.069,.093,oak,'w','knob')
      B(x+l*.858,.233+j*.421,.326,.105,.099,.545,0x733c21,'w','bal')
     }
     B(x,.233+j*.46,.586,1.745,.039,.12,0x713527)
     B(x,.233+j*.482,.525,1.689,.028,.024,0xa46038)
     B(x,.233+j*.449,.716,1.796,.016,.018,0xba7946)
    }
    for(let m=0;m<4;m++)crockery(api,x-.361+m*.227,.136,.738,.94)
   }
   for(const y of [-.339*d,.345*d]){
    let u=k*w*.149
    for(const [z,r] of [[.241,.135],[.287,.119],[h-.427,.147],[h-.343,.17]])B(u,y,z,r*2,r*2,.037,teak,'w','rod')
    B(u,y,h-.316,.349,.311,.112,0x8d4a28)
    for(let t of both)B(u+.113*t,y-.163,h-.314,.031,.018,.03,0xc38a55,'b','knob')
   }
  }
  const x=-1.883,y=d*.5-.531
  B(x,y,1.06,1.517,.664,.026,0x773824,'w','fillet')
  for(let k of both){
   B(x+k*.684,y-.261,.513,.099,.104,.882,teak,'w','bal')
   B(x+.486*k,y-.02,1.064,.345,.344,.433,0x9b6d38,'b','urn12')
   for(let h of [.078,.214,.417])B(x+k*.486,y-.02,1.064+h,h===.214?.107:.066,h===.214?.107:.066,.057,0xe1b865,'b','circle')
  }
  frame(x,y-.329,.894,1.292,.159,.024,.038,0x8f522b)
  B(x,y-.313,.892,1.248,.027,.124,0x4c2a1c)
  for(let i=-5;i<=5;i++)B(x+i*.102,y-.343,.891,.022,.014,.039,0xc48e58,'w','knob')
  for(let i=0;i<17;i++){
   const a=i*2.4
   B(x+.067*Math.sin(a),y+.067*Math.cos(a),1.314,.005,.006,.155+.082*Math.sin(i),0x874534,'p','twig',.183*Math.sin(a))
  }
 }
 if(i===9||i===10){
  const k=i===9?-1:1,x=k*(w*.5-.443)
  for(let j=0;j<3;j++)for(let l=0;l<20;l++)B(x,-.411+.398*j,.035+l*.017,.099+l*.004,.099+l*.004,.193,0xb18b53,'p','hoop12')
  for(let t of both)crockery(api,-x,t*.257,.689,1.18)
 }
}
export function gallery12(n,api,w){
 if(n===17)village(api)
 if(n===28)hut(api,w,n)
 if(n===22||n===23)canopy(api,w)
 if(n===23)stretcher(api)
 if([22,24,25,28].includes(n))cabinet(api,n,w)
 if(n===26||n===27)timeline(api,n,w)
 if(n===26)documents(api)
 if(n===29)boat(api)
 if(n===16){
  const {B,beam}=api
  for(let i=0;i<4;i++){
   const y=5.518+i*.506,z=.084+i*.158,w=6.744-.154*i
   B(0,y,z+.068,w,.039,.026,0xc99a6a,'b')
   for(let j=-12;j<=12;j++){
    for(let k of both)B(j*.238,y-.016,z-.046,.061,.016,.082,0x99674c,'b','petal',k*.734)
   }
  }
  for(let k of both)for(let i=0;i<5;i++){
   let x=k*(.883+.395*i),y=6.995+.059*Math.cos(i*3),z=.911+.293*Math.sin(i*4.12)+.362
   beam(x,y,.624,x+.095*k,y-.048,z,.017,bronze,'b','twig')
   for(let m=0;m<10;m++){
    const a=m*tau/10
    B(x+.095*k+.065*Math.cos(a),y-.048+.066*Math.sin(a),z,.064,.066,.169,0xc38e50,'b','knob',.71*Math.cos(a),-.71*Math.sin(a))
   }
  }
 }
}
