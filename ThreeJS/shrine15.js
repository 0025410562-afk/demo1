import {lintels24} from './lintels24.js'
import {sculptures17} from './art17.js'
import {lightHall20,fret20} from './materials20.js'
import {fittings20} from './fittings20.js'
import {arrange11} from './arrangement20.js'
import {gateParts,gateLetters} from './gatewood16.js'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

// Axes in the drawing are right, back, up. All elevations refer to the polished floor.
// Assembly dimensions are estimates from cube faces 11_2 and 11_4, not survey results.
export function createSanctuaryModel(terrain,pbr){
 const halves=[-1,1],pi=Math.PI,tau=pi*2,C=Math.cos,S=Math.sin,V=(...a)=>new T.Vector3(...a)
 const groups=[],cache=new Map()
 let root,bins,seed=43781
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 function group(name,range,site=0){
  root=new T.Group;root.name=name
  if(name.startsWith('Ảnh cận ·'))root.userData.setting='photo'
  if(name.startsWith('360VR ·'))root.userData.setting='tour'
  root.position.set(...(site===0?[-6.74,43.53,.941]:site===1?[-31.39,32.485,0]:[0,0,0]))
  if(!site)root.rotation.z=-90.3*pi/180
  terrain.add(root);groups.push([root,range]);bins=new Map()
 }
 function finish(){
  for(let [mat,list] of bins){
   const geo=list.length===1?list[0]:mergeGeometries(list,false)
   const obj=new T.Mesh(geo,mat)
   obj.name=root.name+' · '+mat.name
   obj.receiveShadow=true;obj.castShadow=!mat.transparent
   root.add(obj)
  }
  if(root.position.x===-6.74)root.traverse(o=>{if(o.isMesh&&!o.material.transparent)o.layers.enable(9)})
  if(root.name.startsWith('Dưới vòm'))root.traverse(o=>{if(o.isMesh&&!o.material.transparent)o.layers.enable(10)})
  bins.clear()
 }
 function paint(name,metal=.0,shine=.51){
  const mat=new T.MeshStandardMaterial({metalness:metal,roughness:shine,vertexColors:true,side:T.DoubleSide})
  mat.name=name
  // Warm wall bounce and narrow, cool daylight openings reflected in turned bronze.
  mat.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 n15=inverseTransformDirection(normal,viewMatrix);
    vec3 d15=reflect(-inverseTransformDirection(normalize(vViewPosition), viewMatrix), n15);
    float h15=abs(d15.y-.095);
    float stripe15=pow(1.-min(1.,abs(d15.z+.16)),19.)+pow(1.-min(1.,abs(d15.x+.44)),23.);
    float open15=(1.-smoothstep(.18,.33,h15))*(.26+stripe15*2.);
    float rim15=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
    float light15=.12+.68*max(.0,d15.y)+open15+1.7*pow(1.-min(1.,abs(d15.y+.44)),16.);
    outgoingLight+=diffuseColor.rgb*(vec3(.41,.36,.34)+metalness*(.39+.88*light15));
    outgoingLight+=vec3(1.,.976,.89)*(.21*metalness+.036)*(rim15+light15*.79);
    if(metalness>.65){
      float strip15 = pow(max(.0,1.-abs(d15.y-.233)),18.);
      float lamp15 = pow(max(.0,1.-abs(d15.x-.37)),20.);
      float gloss15 = .074 + .42*max(.0,n15.y)+.17*rim15+
        .35*max(.0,d15.y)+1.2*strip15 + .57*lamp15+.74*open15;
      outgoingLight=.075*outgoingLight+diffuseColor.rgb*(.088+.742*gloss15)+vec3(1.,.85,.68)*.079*pow(open15,1.7);
    }else{
      outgoingLight*=.77+.185*n15.y;
      outgoingLight+=vec3(.132,.112,.102)*pow(max(0.,1.-abs(d15.x+.69)),39.)*.48;
    }
    if (metalness<.65){
      vec2 w15=gl_FragCoord.xy;
      float speck15=fract(52.982*fract(dot(w15,vec2(.06711,.00584))));
      outgoingLight*=1.+(speck15-.5)*.061;
    }
    #include <opaque_fragment>`)
  }
  mat.customProgramCacheKey=()=> 'brass15'
  return mat
 }
 const wood=paint('Gỗ sơn',.02,.364),gold=paint('Đồng đánh bóng',.82,.219),china=paint('Men sứ',.11,.192),stone=paint('Đá',.02,.62)
 const leaf=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.85})
 leaf.name='Lá và hoa'
 const glass=new T.MeshPhongMaterial({vertexColors:true,transparent:true,opacity:.24,depthWrite:false,shininess:83,side:T.DoubleSide})
 glass.name='Thủy tinh'
 const colors={brass:0xe5b953,aged:0xab732f,light:0xfde4a8,lim:0x301c1c,net:0x21161a,son:0x64251d,edge:0x853825,tea:0xefece1,blue:0x224177,red:0xb5101b}
 const {brass,aged,light,lim,net,son,edge,tea,blue,red}=colors
 function put(g,m,c,x,y,z,rz=0,rx=0,ry=0){
  if(g.index)g=g.toNonIndexed()
  if(ry)g.rotateY(ry)
  if(rx)g.rotateX(rx)
  if(rz)g.rotateZ(rz)
  g.translate(x,y,z)
  const n=g.attributes.position.count,a=new Float32Array(3*n),cc=new T.Color(c)
  for(let i=0;i<n;i++)cc.toArray(a,3*i)
  g.setAttribute('color',new T.BufferAttribute(a,3))
  if(!bins.has(m))bins.set(m,[])
  bins.get(m).push(g)
 }
 function box(x,y,z,w,d,h,c,m=wood,b=0,rz=0,rx=0){
  put(b?new RoundedBoxGeometry(w,d,h,1,b):new T.BoxGeometry(w,d,h),m,c,x,y,z,rz,rx)
 }
 function egg(x,y,z,w,d,h,c,m=wood,rz=0,rx=0,n=10){
  put(new T.SphereGeometry(1,n,Math.max(4,n/2|0)).scale(w,d,h),m,c,x,y,z,rz,rx)
 }
 function line(a,b,r,c,m=wood,t=r,n=8){
  const A=V(...a),B=V(...b),axis=B.clone().sub(A)
  const g=new T.CylinderGeometry(t,r,axis.length(),n)
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),axis.normalize()))
  put(g,m,c,...A.lerp(B,.5).toArray())
 }
 function curve(points,r,c,m=gold,n=14,k=6){
  const spline=new T.CatmullRomCurve3(points.map(a=>V(...a)))
  put(new T.TubeGeometry(spline,n,r,k,false),m,c,0,0,0)
 }
 function ring(x,y,z,R,r,c=brass,m=gold,vertical=0,n=36){
  put(new T.TorusGeometry(R,r,6,n),m,c,x,y,z,0,vertical*pi/2)
 }
 function turn(x,y,z,path,c,m=gold,n=40,modify=null){
  let g=new T.LatheGeometry(path.map(([r,h])=>new T.Vector2(r,h)),n).rotateX(pi/2)
  if(modify){modify(g);g.computeVertexNormals();const normal=g.attributes.normal;for(let j=0;j<path.length;j++){const v=V().fromBufferAttribute(normal,j).add(V().fromBufferAttribute(normal,n*path.length+j)).normalize();normal.setXYZ(j,v.x,v.y,v.z);normal.setXYZ(n*path.length+j,v.x,v.y,v.z)}}
  put(g,m,c,x,y,z)
 }
 function frame(x,y,z,w,h,r,d,c,m=wood){
  for(const k of halves){
   box(x+k*(w-r)/2,y,z,r,d,h,c,m)
   box(x,y,z+k*(h-r)/2,w-2*r,d,r,c,m)
  }
 }
 function map(name){
  if(!cache.has(name)){
   const t=new T.Texture();t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;cache.set(name,t)
  }
  return cache.get(name)
 }
 function mapped(t,title,depth=0,relief=.025){
  const m=new T.MeshStandardMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.57,roughness:.416,metalness:.168,side:T.DoubleSide})
  if(depth){
   m.displacementMap=t;m.displacementScale=depth;m.bumpMap=t;m.bumpScale=relief
  }
  m.name=title;return m
 }
 function panel(name,uv,x,y,z,w,h,depth=.012,flat=0,angle=0){
  // Coordinates measured on the original unmodified artwork. Quad UVs follow foreshortening.
  const t=map(name),[W,H]=['top','front'].includes(name)?[675,675]:name==='urn'||name==='stand'||name==='feet'?[963,1280]:[1280,963]
  const p=uv.length===4?[uv[0],uv[1],uv[2],uv[1],uv[2],uv[3],uv[0],uv[3]]:uv
  const nx=depth?Math.max(6,Math.ceil(35*w)):1,ny=depth?Math.max(6,Math.ceil(35*h)):1
  const g=new T.PlaneGeometry(w,h,nx,ny),a=g.attributes.uv
  for(let i=0;i<a.count;i++){
   let u=a.getX(i),v=a.getY(i)
   let point=j=>(p[j]*(1-u)+p[j+2]*u)*v+(p[j+6]*(1-u)+p[j+4]*u)*(1-v)
   a.setXY(i,point(0)/W,1-point(1)/H)
  }
  if(flat)g.rotateX(pi).rotateZ(pi)
  else g.rotateX(pi/2)
  g.rotateZ(angle)
  const mat=mapped(t,name,depth)
  if(name==='carve'){mat.emissiveIntensity=.045;mat.color.setRGB(.14,.14,.19)}
  if(name==='front')mat.emissiveIntensity=.68
  // Close-up reliefs on the pedestal are now built in art17.
  if(name==='lotus'){mat.emissiveIntensity=.337;mat.bumpScale=.087}
  if(name==='wing'||name==='scroll'){mat.emissiveIntensity=.384;mat.bumpScale=.101}
  const o=new T.Mesh(g,mat)
  o.receiveShadow=true;o.name=name;o.position.set(x,y,z);root.add(o);return o
 }
 function sign(lines,x,y,z,w,h,gilt=false){
  const cn=document.createElement('canvas')
  cn.width=1536;cn.height=Math.ceil(cn.width*h/w)
  const q=cn.getContext('2d')
  q.fillStyle=gilt?'#482420':'#c99b50';q.fillRect(0,0,cn.width,cn.height)
  for(let i=0;i<15000;i++){
   q.fillStyle=random()<.5?'#fffcdf1c':'#341e171e'
   q.fillRect(random()*cn.width,random()*cn.height,1+random()*7,1+random()*3)
  }
  const lintel=lines[0][0]==='ĐỀN THỜ'
  if(lintel){
   // Embossed scallops and a double line along the inside of the gilded frame.
   const W=cn.width,H=cn.height
   q.save()
   for(let j=-1;j<=H/18+1;j++)for(let x=(j%2)*26-52;x<W+26;x+=52){
    for(const [offset,color] of [[2,'#88442461'],[-1,'#fff0ae85']]){
     q.beginPath()
     const y=j*18+offset
     q.moveTo(x-26,y);q.bezierCurveTo(x-12,y,x-4,y+9,x,y+9)
     q.bezierCurveTo(x+4,y+9,x+12,y,x+26,y)
     q.lineWidth=2.6;q.strokeStyle=color;q.stroke()
    }
   }
   const light=q.createLinearGradient(0,H,W,0)
   for(const [u,c] of [[0,'#62371430'],[.23,'#ffdf763a'],[.5,'#fff8c838'],[.83,'#7c431322'],[1,'#ffcf6715']])light.addColorStop(u,c)
   q.fillStyle=light;q.fillRect(0,0,W,H)
   for(const [p,c] of [[4,'#8b4a23'],[8,'#ffe89a'],[12,'#a57637']]){
    q.strokeStyle=c;q.lineWidth=3;q.strokeRect(p,p,W-p*2,H-p*2)
   }
   q.restore()
  }
  q.textAlign='center';q.textBaseline='middle'
  for(let [label,ty,scale] of lines){
   q.font='bold '+cn.height*scale+'px '+(gilt?'Arial':'Times New Roman')
   q.fillStyle=gilt?'#1b100a':'#fce296';q.fillText(label,771,cn.height*ty+4,1440)
   q.fillStyle=gilt?'#ffca55':'#862114';q.fillText(label,768,cn.height*ty,1440)
  }
  const t=new T.CanvasTexture(cn);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8
  const o=new T.Mesh(new T.PlaneGeometry(w,h).rotateX(pi/2),new T.MeshBasicMaterial({map:t,toneMapped:false}))
  o.position.set(x,y,z);o.name=lines[0][0];root.add(o)
 }
 function volute(x,y,z,s,r,c=brass,m=gold){
  curve(Array.from({length:21},(_,i)=>{
   const a=i*.416,t=(1-i/23)*r
   return [x+s*t*C(a),y,z+t*S(a)]
  }),.133*r,c,m,26)
 }

 group('Chính điện · vách gỗ, án thờ và bình phong',38)
 lintels24(root)
 // Exterior plaque is above the lintel, on the front side of the octagon.
 const fret=fret20()
 function lattice(x,y,z,w,h,angle=0){
  const g=new T.PlaneGeometry(w,h),a=g.attributes.position,b=g.attributes.uv
  for(let i=0;i<a.count;i++){
   const u=a.getX(i),v=a.getY(i)
   b.setXY(i,(u+v)/.385,(v-u)/.385)
  }
  put(g,fret,0x432321,x,y,z,angle,pi/2)
 }
 box(0,-6.397,4.146,3.786,.047,.753,net)
 frame(0,-6.435,4.146,3.357,.751,.07,.048,aged,gold)
 frame(0,-6.46,4.146,3.246,.64,.016,.017,light,gold)
 frame(0,-6.458,4.146,3.37,.763,.013,.016,brass,gold)
 for(const k of halves){
  lattice(k*1.843,-6.432,4.146,.294,.742)
  // Repeated floral relief on the four strips with darker recessed ends.
  for(const vert of [false,true]){
   const n=vert?3:15
   for(let j=-n;j<=n;j++){
    const x=vert?k*1.653:j*.106,z=vert?4.146+.104*j:4.146+k*.347
    egg(x,-6.462,z,.048,.007,.026,0x77512a,wood,vert?pi*.5:0,0,6)
    for(let i=0;i<6;i++){
     const a=i*pi/3,ax=vert?.017:.028,az=vert?.029:.016
     egg(x+ax*C(a),-6.469,z+az*S(a),.013,.008,.007,brass,gold,0,0,6)
    }
    egg(x,-6.473,z,.012,.01,.011,light,gold,0,0,6)
   }
  }
 }
 sign([['ĐỀN THỜ',.271,.257],['CỤ PHÓ BẢNG NGUYỄN SINH SẮC',.681,.306]],0,-6.455,4.146,3.214,.609)
 for(let k of halves){
  for(let y of [-1.681,2.472]){
   turn(k*2.237,y,.006,[[.001,0],[.253,0],[.26,.06],[.255,.097],[.22,.134],[.001,.134]],0x858577,stone)
   turn(k*2.237,y,.14,[[.193,0],[.192,4.986]],0x251819,wood)
   for(let z of [.156,4.955,5.013])ring(k*2.237,y,z,.191,.013,lim,wood)
   line([k*2.236,y+.208,4.73],[k*3.53,y+.216,4.73],.091,lim,wood)
  }
  const x=k*3.99
  box(x,2.485,2.487,3.148,.182,4.966,net)
  frame(x,2.357,2.577,3.05,2.616,.082,.12,lim)
  frame(x,2.292,2.577,2.91,2.461,.037,.049,aged,gold)
  panel('wing',[211,155,1080,181,1184,879,128,868],x,2.325,2.577,2.843,2.39,.052)
  lattice(x,2.375,.654,2.946,.942)
  frame(x,2.361,.657,2.992,.965,.028,.054,lim,wood)
  for(let z of [.117,1.204,3.957,4.68])box(x,2.325,z,3.18,.14,.153,son)
  panel('scroll',[269,197,1034,197,1088,301,245,302],x,2.343,4.345,3.11,.484,.026)
  box(k*1.962,3.449,2.565,.098,1.98,3.934,net)
  for(let z of [.818,1.531,3.911,4.496])box(k*1.959,3.462,z,.129,2.009,.082,lim)
  for(let z of [1.17,2.717,4.221])lattice(k*1.903,3.461,z,1.89,z===2.717?2.274:.526,-k*pi/2)
  for(let j=0;j<2;j++){
   let y=j===0?2.472:-1.681
   panel('front',k<0?[63,101,94,101,94,348,63,348]:[565,101,593,101,593,352,565,352],k*2.237,y-.214,2.804,.277,2.507,.009)
   box(k*2.237,y-.191,2.804,.286,.037,2.53,lim)
   for(let side of halves)box(k*2.237+side*.139,y-.214,2.804,.009,.008,2.441,brass,gold)
  }
 }
 // The pierced spandrels taper to the shoulders. The space above the bust is open.
 box(0,2.452,4.711,4.106,.31,.409,lim)
 panel('front',[105,1,551,56],0,2.272,4.736,4.092,.516,.047)
 for(let k of halves){
  const outline=[[0,0],[.89,0],[.68,.087],[.426,.24],[.223,.482],[.181,.916],[.062,1.9],[0,2.097]]
  const g=new T.BufferGeometry(),uv=[],pts=[]
  for(let [u,v] of outline){
   pts.push(k*(2.046-u),2.273,4.52-v)
   uv.push(((k===1?551:105)-k*u*109)/675,1-(51+v*112)/675)
  }
  g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex([0,1,2,0,2,3,0,3,4,0,4,5,0,5,6,0,6,7]);g.computeVertexNormals()
  root.add(new T.Mesh(g,mapped(map('front'),'Nách hoa trúc')))
  for(let i=0;i<8;i++){
   const f=i/7
   line([k*2.016,2.266,2.653+f*1.886],[k*(1.936-.685*f**4),2.25,2.86+f*1.702],.025,aged,gold,.01)
   for(let j=0;j<4;j++)egg(k*(1.986-(.63*f**4+.025)*j/3),2.227,2.74+f*1.676+j*.046,.037,.016,.103,brass,gold,0,0,8)
  }
 }
 // Leaf carving, five medallions, rails and the secondary ceiling of the sanctuary.
 panel('top',[151,60,529,60,528,446,152,446],0,.61,5.012,4.575,4.565,.011,1)
 for(let [x,y,r] of [[0,.61,.859],...halves.flatMap(k=>halves.map(i=>[k*1.486,.61+i*1.491,.443]))]){
  ring(x,y,4.998,r,.013,brass)
  ring(x,y,4.997,r+.035,.009,aged)
 }
 for(let k of halves){
  box(0,.61+2.324*k,5.034,4.764,.092,.147,lim)
  box(k*2.327,.61,5.034,.095,4.566,.147,lim)
 }
 for(let j=-11;j<=11;j++)box(j*.194,-2.026,5.161,.031,.563,.049,net)
 for(let i=0;i<13;i++)box(0,2.68+i*.15,4.531,3.82,.057,.068,lim)
 panel('front',[276,62,394,62,378,136,294,136],0,3.512,4.48,1.221,1.94,.018,1)
 box(0,4.518,2.633,3.874,.121,3.953,net)
 // Only bare repoussé from above the head and the two sides is sampled.
 panel('lotus',[81,18,527,665],0,4.441,3.128,3.332,2.724,.047)
 frame(0,4.423,3.128,3.443,2.846,.061,.091,0x211319,wood)
 // Mahogany surfaces under the altar. Grain is continuous in object space.
 const altarWood=paint('Gỗ án · thớ ngang',.04,.294)
 // Share the room probe and the hardwood texture with the carved elements.
 for(let i=0;i<4;i++){
  let f=2.195+i*.244
  box(0,(4.5+f)/2,.006+.16*(i+.5),3.813-.025*i,4.5-f,.16,0x802e1e,altarWood,.009)
  box(0,f-.007,.148+i*.16,3.826-.025*i,.04,.03,0x9e4b30,altarWood,.006)
 }
 box(0,3.796,1.103,2.662,.981,.914,son,altarWood,.012)
 for(let z of [.68,.713,1.357,1.448,1.553,1.609])box(0,3.792,z,z>1.5?2.802:2.737,z>1.5?1.081:1.02,.057,edge,altarWood,.009)
 for(let i=-2;i<=2;i++){
  const x=i*.516
  box(x,3.283,1.031,.446,.046,.526,0x64281c,altarWood,.005)
  frame(x,3.271,1.031,.478,.557,.028,.043,edge)
  frame(x,3.26,1.031,.414,.493,.011,.021,edge)
  if(!i){
   ring(x,3.244,1.031,.148,.011,lim,altarWood,1)
   for(let j=-3;j<=3;j++)box(x,3.244,1.031+j*.031,.263-.012*j*j,.016,.014,lim)
  }
 }
 for(const h of [1.401,1.495,.757])box(0,3.284,h,2.624,.056,.082,son,altarWood,.006)
 box(0,3.994,1.742,2.316,.619,.211,son,altarWood,.012)
 box(0,3.975,1.854,2.401,.667,.043,edge,altarWood,.008)
 for(let [z,w,d,h] of [[1.928,1.278,.43,.104],[2.115,1.141,.42,.27],[2.289,1.214,.43,.078]])
  box(0,4.149,z,w,d,h,lim,altarWood,.009)
 sign([['NGUYỄN SINH SẮC',.56,.69]],0,3.937,2.125,.711,.099)
 finish()

 group('Lư hương · bệ, chân và quai mây',25)
 box(0,1.13,.294,.783,.737,.576,0x967e6b,gold,.026)
 box(0,.754,.289,.68,.003,.47,0x93745b,gold)
 frame(0,.75,.289,.716,.507,.022,.014,0xb79b7d,gold)
 box(0,1.13,.584,.743,.708,.012,0x574232,gold)
 finish()
 group('Lộc bình và lễ vật trên án',18)
 for(let k of halves){
  const x=k*1.627,y=3.906
  for(let j=0;j<4;j++){
   const a=j*pi/2
   const leg=[[.193,.646],[.189,.659],[.175,.675],[.17,.708],[.194,.76],[.202,.8],[.187,.824],[.171,.841]]
   curve(leg.map(([r,z])=>[x+r*S(a),y-r*C(a),z]),.025,son,wood)
   const pt=(t,r,z)=>[x+S(t)*r,y-r*C(t),z]
   box(...pt(a,.19,.66),.054,.063,.025,son,wood,.004,a)
   box(...pt(a,.173,.69),.056,.048,.019,0x783123,wood,.004,a)
   curve([pt(a,.18,.713),pt(a+pi/4,.155,.708),pt(a+pi/2,.18,.713)],.011,son,wood,12,7)
  }
  turn(x,y,.827,[[0,0],[.216,0],[.227,.009],[.231,.018],[.229,.03],[.216,.043],[.202,.05],[.197,.064],[.202,.069],[.202,.077],[0,.078]],son,wood)
  ring(x,y,.876,.202,.0045,0x7c301e,wood)
  ring(x,y,.896,.201,.0037,0x772b20,wood)
  // A decal follows the curvature of the fired vessel, with an open flared lip.
  const path=[[.001,0],[.161,0],[.167,.034],[.186,.226],[.226,.753],[.213,.914],[.201,.985],[.181,1.045],[.116,1.108],[.086,1.144],[.082,1.306],[.108,1.385],[.153,1.427],[.157,1.442],[.144,1.446],[.138,1.415],[.071,1.305],[.068,1.201]]
  const g=new T.LatheGeometry(path.map(([r,h])=>new T.Vector2(r,h)),80).rotateX(pi/2)
  const v=g.attributes.position,uv=g.attributes.uv
  for(let i=0;i<v.count;i++){
   let u=v.getX(i),h=v.getZ(i),r=path[i%path.length][0]
   uv.setXY(i,(558+u/Math.max(.002,r)*Math.min(151,720*r))/963,1-(1112-h*701)/1280)
  }
  const o=new T.Mesh(g,mapped(map('urn'),'Men lam · chợ Bến Thành'))
  o.position.set(x,y,.905);root.add(o)
  for(let [r,h] of [[.166,.027],[.184,.221],[.19,1.02],[.154,1.44]])ring(x,y,.905+h,r,.004,blue,china)
 }
 finish()
 group('Ảnh cận · hai phần lễ và nơ lụa',18)
 // The dated offerings vary between the tour and the visitor photographs.
 // Low wooden stool in the detail photograph, just to the left of the right vase.
 {
  const x=1.499,y=3.389,z=.646
  box(x,y,z+.294,.219,.195,.033,0x702b24,wood,.006)
  for(let k of halves){
   box(x+k*.093,y,z+.12,.021,.16,.018,0x662019,wood,.002)
   box(x,y+.081*k,z+.259,.189,.021,.046,0x561919,wood,.003)
   for(let i of halves)box(x+k*.093,y+i*.081,z+.14,.026,.026,.28,0x68231f,wood,.003)
  }
 }
 const makeLabel=(name,w,h,paintLabel)=>{
  const c=document.createElement('canvas');c.width=w;c.height=h
  paintLabel(c.getContext('2d'),w,h)
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  const m=paint(name,.053,.35);m.map=tex;m.alphaTest=.44
  return m
 }
 const card=makeLabel('Thiệp kính dâng',768,230,(q,w,h)=>{
  for(const [margin,color] of [[0,'#dbaa56'],[10,'#b13933'],[18,'#f7cf84'],[22,'#b9423b']]){
   q.beginPath();q.ellipse(w/2,h/2,w/2-margin,h/2-margin,0,0,tau);q.fillStyle=color;q.fill()
  }
  q.font='italic bold 104px Georgia';q.fillStyle='#ffe196';q.textAlign='center';q.fillText('Kính Dâng',384,148)
 })
 const wrapper=makeLabel('Hộp lễ vật',512,512,(q,w,h)=>{
  const foil=q.createLinearGradient(0,0,w,h)
  for(let [p,c] of [[0,'#f9feff'],[.3,'#939e98'],[.63,'#fbfffe'],[.87,'#f8f4d3'],[1,'#9f866c']])foil.addColorStop(p,c)
  q.fillStyle=foil;q.fillRect(0,0,w,h)
  q.strokeStyle='#ffe9b6';q.lineWidth=3
  for(let d of [8,14,27])q.strokeRect(d,d,w-2*d,h-2*d)
  for(let i of [34,52,72,417,430,455,473]){
   q.fillStyle=i%3?'#af936b':'#ded7ab';q.fillRect(0,i,w,4)
  }
  for(let j=0;j<10;j++){
   q.save();q.translate(37+j*49,0);q.fillStyle='#ffeab6';q.beginPath();q.arc(0,445,6,0,tau);q.fill();q.restore()
  }
  // Dark oval seal and the small leaves round it, without invented writing.
  q.fillStyle='#522d24';q.beginPath();q.ellipse(256,242,132,90,-.12,0,tau);q.fill();q.stroke()
  for(let j=0;j<2;j++){
   q.save();q.translate(256,238);q.scale(j?1:-1,1)
   q.strokeStyle='#f3debb';q.lineWidth=5;q.beginPath();q.moveTo(0,153);q.bezierCurveTo(156,120,128,-42,201,-88);q.stroke()
   for(let i=0;i<14;i++){
    const t=i/14
    q.fillStyle=i%2?'#958953':'#f5efbc';q.beginPath()
    q.ellipse(62+125*t+24*S(4*t),125-t*187,9,26,(i%2?.86:-.75)+t*.82,0,tau);q.fill();q.stroke()
   }
   q.restore()
  }
  for(let a=0;a<3;a++){
   q.save();q.translate(205+a*52,232+26*C(a*3));q.rotate((a-1)*.6)
   q.fillStyle='#e3b47d';q.beginPath();q.ellipse(0,0,19,31,0,0,tau);q.fill()
   q.strokeStyle='#6c4430';q.lineWidth=4;q.beginPath();q.moveTo(3,-29);q.bezierCurveTo(17,0,-20,-2,-4,30);q.stroke();q.restore()
  }
 })
 const film=glass.clone();film.opacity=.11;film.shininess=162;film.specular.setHex(0xf7fff3);film.name='Nếp giấy gói'
 film.onBeforeCompile=sh=>{
  sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 r19=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
    float g19=.67*pow(max(0.,1.-abs(r19.x-.49)),23.)+.51*pow(max(0.,1.-abs(r19.z-.22)),17.);
    outgoingLight=.46*outgoingLight+.43+g19;
    diffuseColor.a=clamp(.046+g19*.54+.16*pow(1.-abs(dot(normal,normalize(vViewPosition))),2.),.04,.62);
    #include <opaque_fragment>`)
 }
 film.customProgramCacheKey=()=> 'film19'
 for(const k of halves){
  const gx=.849*k,gy=3.466,z0=1.6375
  {const x=gx
   // Travelling along the edge of the tray the lip is visible around the packages.
   box(x,gy,z0+.026,.355,.236,.052,0xcfa675,wood,.009)
   for(let s of halves){
    box(x,gy+s*.112,z0+.058,.35,.011,.035,0xd9ba86,wood,.004)
    box(x+s*.17,gy,z0+.058,.011,.22,.035,0xe0be8b,wood,.004)
   }
  }
  for(let [i,h,w,d,H,c] of [[-.105,.055,.095,.123,.157,0xdfc994],[.004,.055,.112,.146,.155,0x923c30],[.115,.055,.091,.137,.165,0x397449],[-.074,.214,.136,.114,.114,0x68894b],[.064,.22,.126,.128,.102,0xe4bb55],[.002,.329,.134,.109,.1,0xbd6861]]){
   box(gx+i*k,gy,z0+h+H/2,w,d,H,c,wrapper,.003)
   box(gx+i*k,gy,z0+h+H-.007,w+.002,d+.001,.005,0xc9aa59,wood,.002)
  }
  turn(gx,gy,z0,[[.157,.012],[.187,.064],[.195,.131],[.188,.235],[.162,.324],[.128,.415],[.038,.472],[.026,.496],[.059,.526]],0xf0f5ec,film,80,(g)=>{
   const p=g.attributes.position
   for(let i=0;i<p.count;i++){
    const a=tau*Math.floor(i/9)/80,s=1+.059*C(a*17+p.getZ(i)*2)+.025*C(a*30)
    p.setXYZ(i,p.getX(i)*s,.712*p.getY(i)*s,p.getZ(i))
   }
  })
  // Satin loops and gold edge threads on the two ribbons.
  for(let side of halves){
   const path=[[0,0,0],[.026,.008,.031],[.055,.013,.045],[.068,-.006,.018],[.052,-.011,-.011],[.009,-.01,-.003]]
   for(let a of [0,.013,-.013]){
    curve(path.map(([x,y,h])=>[gx+x*side,gy-.038+y,z0+.48+h+a*.74]),a?.0011:.011,a?0xf4b353:0xbc1828,china,24,9)
   }
   curve([[gx,gy-.05,z0+.48],[gx+.039*side,gy-.087,z0+.436],[gx+.057*side,gy-.114,z0+.386],[gx+.097*side,gy-.111,z0+.37]],.009,red,china,17,7)
   for(let i=0;i<3;i++)curve([[gx+.019*side,gy-.034,z0+.48],[gx+(.062+.02*i)*side,gy-.078,z0+.417],[gx+(.151+.012*i)*side,gy-.064,z0+.254]],.0007,0xe1dbc9,film,9,4)
   // Small packets fan out from the common tray, in front of the taller boxes.
   const ax=gx+.106*side,ay=gy-.087,h=z0+.175
   box(ax,ay,h,.086,.024,.189,side>0?0x618e65:0xd4bb7a,wrapper,.003,side*.045)
   if(side===1)for(let j=0;j<3;j++){
    const u=gx+(j-1)*.034
    turn(u,gy-.09,z0+.052,[[0,0],[.013,0],[.014,.067],[.007,.077],[.007,.086]],0x76452d,wood,16)
    turn(u,gy-.09,z0+.134,[[.008,0],[.009,.009],[0,.009]],0xdfb453,gold,16)
   }
  }
  egg(gx,gy-.059,z0+.478,.023,.015,.021,0xca1822,china)
  curve([[gx,gy-.052,z0+.47],[gx+.006,gy-.123,z0+.349],[gx,gy-.147,z0+.279]],.004,0xb32227,china)
  put(new T.PlaneGeometry(.217,.065),card,0xffffff,gx,gy-.147,z0+.258,0,pi/2)
 }
 finish()



 // Soft contact under the silhouettes, including for the fast render setting with no shadow maps.
 const texture=document.createElement('canvas');texture.width=texture.height=128
 const c2=texture.getContext('2d'),fade=c2.createRadialGradient(64,64,0,64,64,64)
 fade.addColorStop(0,'#24100dd9');fade.addColorStop(.52,'#25161285');fade.addColorStop(1,'#2f201400')
 c2.fillStyle=fade;c2.fillRect(0,0,128,128)
 const shade=new T.MeshBasicMaterial({map:new T.CanvasTexture(texture),opacity:.74,transparent:true,depthWrite:false,vertexColors:true})
 shade.name='Tiếp xúc nền'
 function contact(x,y,z,w,d){put(new T.PlaneGeometry(w,d),shade,0xffffff,x,y,z)}
 fittings20({group,finish,put,box,egg,turn,line,curve,frame,ring,panel,contact,china,wood,glass,gold})
 arrange11({group,finish,put,turn,ring,curve,egg,box,line,contact,china,wood,gold,leaf,film,card})
 group('Đền · chạm chân cột, mây và hoa trên án',19)
 contact(0,1.13,.009,1.448,1.266)
 contact(0,2.285,.009,6.64,.83)
 contact(-2.978,2.031,.009,1.218,.99)
 contact(3.132,1.952,.009,1.223,.898)
 for(const k of halves){
  contact(k*2.013,1.797,.009,1.055,.729)
  for(let y of [2.472,-1.681])contact(k*2.237,y,.01,1.03,1.011)
  contact(1.628*k,3.906,.647,.581,.548)
  for(let j=0;j<4;j++)contact(k*(.5+j*.34),3.302,.647,.843,.317)
  // Individual gilded lotus leaves on the pierced top transom.
  for(let j=0;j<12;j++){
   let x=k*(j+.5)*.168
   for(let t=-2;t<=2;t++)egg(x+.023*t,2.206,4.786+.012*(2-Math.abs(t)),.017,.011,.043,0xd6a54f,gold,0,0,7)
   curve([[x-.084,2.216,4.752],[x,2.208,4.725],[x+.084,2.216,4.752]],.006,aged,gold,6,5)
  }
 }
 finish()

 // Preserve the independent object-space transforms used in KhuMo_Vom02.
 function tomb(name,sx,sy,sz,pivot,origin){
  group('Khu mộ · '+name,28,2)
  root.position.set(-30.4775,117.165+origin-1.373-sy*pivot,.046+.9*(1-sz))
  root.scale.set(sx,sy,sz)
 }
 tomb('Viền đá mài và chân mộ',.74,.895,.812,-2.738,.071)
 for(let k of halves){
  box(k*.628,-.29,1.681,.005,2.846,.009,0x575859,stone)
  contact(k*.718,-.93,.906,.637,4.733)
 }
 finish()
 tomb('Chân lư',.769,.769,.773,-3.678,-.715)
 contact(0,-3.678,.907,.897,.746)
 finish()
 tomb('Miệng lục bình và chân kệ hoa',.75,.937,.786,2.133,3.43)
 for(let k of halves){
  contact(k*3.737,2.39,.907,1.24,1.102)
  contact(k*1.747,2.598,1.993,.659,.592)
  for(let j=0;j<9;j++){
   const t=j*.665
   egg(1.747*k+.138*C(t),2.597+.138*S(t),2.551,.043,.021,.127,0x33602e,leaf,t,.242)
  }
 }
 for(let [x,y] of [[-4.67,1.88],[4.51,1.85],[5.412,1.58]])contact(x,y,.908,1.47,.961)
 finish()
 tomb('Gờ bàn thờ, chân nến và quai đỉnh',.736,.831,.813,2.133,3.43)
 contact(0,2.22,.906,9.18,1.649)
 for(let [z,h] of [[1.756,.017],[1.839,.011],[1.91,.021]])box(0,2.65-(z>1.9?.522:z>1.8?.475:.396),z,z>1.9?6.872:z>1.8?6.56:6.291,.005,h,0xb4b4ac,stone)
 finish()
 sculptures17({group,finish,getRoot:()=>root,sign,box,contact,wood,gold,china,leaf,glass})
 lightHall20(groups)
 group('Nghi môn · cổng gỗ nâu nguyên bản',107,1)
 const white=0xe0ded1
 // Grain follows each post around its axis. Use the existing wood albedo/normal
 // pair and a grazing highlight for the sealed finish on the wooden leaves.
 const gateFinish=pbr.tune(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}),'beam8')
 const baseShader=gateFinish.onBeforeCompile
 gateFinish.customProgramCacheKey=()=> 'nghimon16'
 gateFinish.roughness=.358
 gateFinish.onBeforeCompile=(s,renderer)=>{
  baseShader.call(gateFinish,s,renderer)
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 local16=place8-vec3(-31.39,0.,-32.485);
   vec2 centre16=vec2(abs(local16.x)<2.753?2.184:3.331,.874);
   vec2 offset16=abs(local16.xz)-centre16;
   float radius16=length(offset16);
   float post16=1.-smoothstep(.225,.239,radius16);
   float along16=mix(face8.x,atan(offset16.y,offset16.x)*.23,post16);
   float phase16=along16+.012*siteNoise(vec2(along16*11.,place8.y*1.53))+.008*siteNoise(vec2(along16*27.,place8.y*2.88));
   float fine16=siteNoise(vec2(phase16*175.,place8.y*4.419));
   float coarse16=siteNoise(vec2(phase16*26.,place8.y*.855));
   float coat16=.849+.19*coarse16+.166*(fine16-.5)*(1.-smoothstep(.002,.012,fwidth(phase16)));
   vec3 vn16=normalize(inverseTransformDirection(normal,viewMatrix));
   vec3 ray16=reflect(normalize(place8-cameraPosition),vn16);
   float sky16=smoothstep(-.245,.633,ray16.y);
   float sheen16=pow(max(0.,1.-abs(dot(normal,normalize(vViewPosition)))),3.);
   float sheenStrip16=pow(max(0.,1.-abs(abs(ray16.x)-.62)),14.);
   outgoingLight=outgoingLight*coat16+diffuseColor.rgb*vec3(.296,.236,.179)*coat16;
   outgoingLight+=vec3(1.,.89,.756)*(.008+.055*sheen16+.032*sheenStrip16)*(.33+sky16);
   outgoingLight*=.716+.284*smoothstep(.56,.631,place8.y);
   #include <opaque_fragment>`)
 }
 // Original Cong_Lang_Cu mesh. Keep both folding leaves, hardware and roof ridges.
 for(const [title,material,color,xyz,indices] of gateParts){
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(xyz.map(v=>v*.0001),3))
  const tones=new Float32Array(xyz.length),hue=new T.Color(color)
  for(let n=0;n<xyz.length;n+=3)hue.toArray(tones,n)
  geometry.setAttribute('color',new T.BufferAttribute(tones,3))
  geometry.setIndex(indices)
  const g=geometry.toNonIndexed()
  g.computeVertexNormals()
  // Share normals on the turned bronze parts, preserving hard right angles
  // on the hinge plates. Leave the original outlines and mount points intact.
  if(material==='brass'){
   const ns=g.attributes.normal,adj=[]
   for(let i=0;i<indices.length;i++){
    const id=indices[i]
    if(!adj[id])adj[id]=[]
    adj[id].push(V().fromBufferAttribute(ns,i))
   }
   for(let i=0;i<indices.length;i++){
    const n=V().fromBufferAttribute(ns,i),sum=V()
    for(const other of adj[indices[i]])if(other.dot(n)>.33)sum.add(other)
    sum.normalize();ns.setXYZ(i,sum.x,sum.y,sum.z)
   }
  }
  if(title==='Tám cột tròn'){
   const {position,normal}=g.attributes
   for(let i=0;i<position.count;i++){
    if(Math.abs(normal.getZ(i))>.02)continue
    const x=position.getX(i),y=position.getY(i)
    const n=V(x-Math.sign(x)*(Math.abs(x)<2.753?2.184:3.331),y-Math.sign(y)*.874,0).normalize()
    normal.setXYZ(i,n.x,n.y,0)
   }
  }
  const model=new T.Mesh(g,material==='brass'?gold:material==='beam8'?gateFinish:pbr.native(material))
  model.name=title;model.castShadow=model.receiveShadow=true
  root.add(model)
 }
 box(0,0,.017,8.725,3.699,.055,0x887f76,stone)
 const strokes=new Map()
 for(const [id,parent,pts] of gateLetters){
  const v=pts.map(([x,y])=>new T.Vector2(x,-y))
  if(parent===-1)strokes.set(id,new T.Shape(v))
  else strokes.get(parent).holes.push(new T.Path(v))
 }
 const letters=new T.ExtrudeGeometry([...strokes.values()],{depth:14,bevelSize:1.12,bevelThickness:1.37,bevelSegments:2})
 letters.center();letters.computeBoundingBox()
 const size=letters.boundingBox.getSize(V())
 letters.scale(3.426/size.x,.262/size.y,.023/size.z).rotateX(pi/2)
 for(const k of halves){
  box(0,k*1.109,3.376,3.953,.077,.518,0x552b1b,pbr.native('beam8'),.007)
  put(letters.clone(),gold,0xeaae47,0,k*1.159,3.376,k<0?0:pi)
  box(k*4.248,.01,.385,.184,2.141,.412,white,stone)
  box(k*4.248,0,.981,.177,2.192,.082,white,stone)
  for(let i=-5;i<=5;i++)box(k*4.248,.181*i,.763,.118,.071,.362,white,stone)
  box(k*6.901,.004,.301,5.256,.212,.55,white,stone)
  for(let i=0;i<29;i++)box(k*(4.404+i*.179),.007,.752,.072,.143,.386,white,stone)
  box(k*6.901,0,.981,5.269,.262,.087,white,stone)
  for(let i=0;i<3;i++)box(k*(4.342+i*2.541),0,.55,.214,.274,1.08,white,stone,.007)
 }
 // The paired freestanding boards have been removed at the owner's request.
 for(const x of [-3.331,-2.184,2.184,3.331])for(const y of [-.874,.874])contact(x,y,.2026,1.21,1.08)
 for(let i=-3;i<=3;i++)box(i*1.092,0,.2008,.0037,3.709,.001,0x756c60,stone)
 for(let i=-2;i<=2;i++)box(0,i*.6185,.2011,8.73,.0034,.001,0x756c60,stone)
 finish()

 function show(camera,q){
  for(const [g,r] of groups){
   const d=(g.position.x-camera.position.x)**2+(g.position.y+camera.position.z)**2
   const setting=g.userData.setting
   g.visible=(!setting||setting===(camera.userData.offerings||'tour'))&&d<(r*[.76,1,1.23][q])**2
   if(g.visible&&g.userData.sculptLOD)g.userData.sculptLOD(camera,q)
  }
 }
 show.prepare=async sources=>{
  const loader=new T.ImageLoader()
  await Promise.all(Array.from(cache,async ([name,t])=>{
   if(!sources[name])throw new Error('Thiếu vật liệu đền thờ · '+name)
   t.image=await loader.loadAsync(sources[name])
   t.needsUpdate=true
  }))
 }
 return show
}

// Only the altar, posts, sculptures, and their light sources are in this reflection layer.
// Keep dynamic vegetation and the polished floor itself out of the target.
export function templeFloor15(renderer,scene,camera,sun,hemi){
 const eye=new T.PerspectiveCamera(),last=new T.Matrix4(),oldP=new T.Matrix4()
 const floor=.947,enabled={value:0},proj={value:new T.Matrix4()}
 const rt=new T.WebGLRenderTarget(1,1,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
 for(const node of [sun,hemi])node.layers.enable(9)
 let lastTime=-1
 function finish(material){
  const shaderIn=material.onBeforeCompile,key=material.customProgramCacheKey()
  const mat=material.clone()
  mat.customProgramCacheKey=()=>key+'-den15'
  mat.onBeforeCompile=function(shader,context){
   shaderIn.call(this,shader,context)
   Object.assign(shader.uniforms,{ref15:{value:rt.texture},project15:proj,enabled15:enabled})
   shader.vertexShader='varying vec3 world15;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nworld15=(modelMatrix*vec4(transformed,1.)).xyz;')
   shader.fragmentShader='uniform sampler2D ref15;uniform mat4 project15;uniform float enabled15;varying vec3 world15;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec2 slab15=world15.xz+vec2(6.74,43.53);
    vec2 seam15=abs(fract((slab15+.36)/.72)-.5)*.72;
    float grout15=1.-smoothstep(.0008,.003,min(seam15.x,seam15.y));
    outgoingLight=outgoingLight*vec3(.413,.489,.536)+grout15*vec3(.069,.066,.056);
    if(enabled15>.0){
     vec4 uvp15=project15*vec4(world15,1.);
     vec2 uv15=uvp15.xy/uvp15.w*.5+.5;
     vec4 refl15=textureLod(ref15,uv15,1.55);
     float incidence15=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
     outgoingLight=outgoingLight*(1.-.23*refl15.a)+refl15.rgb*(.198+.322*incidence15);
    }
    #include <opaque_fragment>`)
  }
  return mat
 }
 function update(q){
  enabled.value=0
  if(q!==2||camera.position.y<1.1||camera.position.y>5.2||Math.abs(camera.position.x+6.74)>9||Math.abs(camera.position.z+43.53)>6.2)return
  if(camera.rotation.x>camera.fov*Math.PI/360+.011)return
  camera.updateMatrixWorld()
  enabled.value=1
  const changed=eye.userData.offerings!==camera.userData.offerings
  if(!changed&&last.equals(camera.matrixWorld)&&oldP.equals(camera.projectionMatrix))return
  const t=performance.now()
  if(!changed&&t-lastTime<54&&oldP.equals(camera.projectionMatrix))return
  eye.userData.offerings=camera.userData.offerings
  lastTime=t;last.copy(camera.matrixWorld);oldP.copy(camera.projectionMatrix)
  eye.copy(camera,false);eye.layers.set(9)
  eye.position.y=2*floor-camera.position.y
  eye.rotation.set(-camera.rotation.x,camera.rotation.y,-camera.rotation.z,'YXZ')
  eye.updateMatrixWorld()
  proj.value.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse)
  rt.setSize(448,Math.min(690,Math.round(448/camera.aspect)))
  const bg=scene.background,prior=renderer.shadowMap.needsUpdate,clear=renderer.getClearColor(new T.Color()),alpha=renderer.getClearAlpha(),target=renderer.getRenderTarget()
  try{
   renderer.shadowMap.needsUpdate=false
   scene.background=null
   renderer.setClearColor(0,0);renderer.setRenderTarget(rt);renderer.clear()
   renderer.render(scene,eye)
  }finally{
   renderer.setRenderTarget(target);renderer.setClearColor(clear,alpha)
   scene.background=bg;renderer.shadowMap.needsUpdate=prior
  }
 }
 return {finish,update}
}
