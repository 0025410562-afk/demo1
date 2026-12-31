// The octagonal shrine sits on a square platform (05_5). Stonework is
// reconstructed from 08_1 and 08_2. Local XY is aligned to the shrine.
import * as T from 'three'
const cx=-6.74,cy=43.535,angle=-Math.PI/600,cs=Math.cos(angle),sn=Math.sin(angle)
const edge=9.90,level=.861,halfStair=5.52,rise=.816/5
const start=-9.18,crest=-3.26,stop=-1.89,landing=1.59,halfSide=1.89
const axis=(u,v)=>[cx+u*cs-v*sn,cy+u*sn+v*cs]
const sides=[-1,1]
const V=(x,y,z)=>new T.Vector3(x,y,z)
const ramp=u=>.045+.816*Math.min(1,Math.max(0,(u-start)/(crest-start)))
const frontDepth=1.56
const planters=[[-18.08,35.84],[-18.08,51.34]]
export {planters}
// Preserve the surveyed interior grid. Rebuild the perimeter, including the
// former diagonal barriers across the corners, from the same dimensions as the meshes.
function access(grid){
 if(!grid)return
 const steps=t=>Math.round(100*(.045+rise*Math.min(5,Math.max(1,5-Math.floor(t*5)))))
 for(let i=-205;i<=47;i++)for(let j=318;j<=558;j++){
  const x=i*.1-cx,y=j*.1-cy,u=x*cs+y*sn,v=Math.abs(-x*sn+y*cs)
  if(v>edge+landing+.04 && (u< -edge-frontDepth-.12||u>edge+.8))continue
  if(Math.max(Math.abs(u),v)<7.84){
   // The footprint of the removed octagonal railing extends into all four
   // corners of the terrace. Keep the columns, jambs and interior intact.
   const shell=Math.max(Math.abs(u),v,(Math.abs(u)+v)*Math.SQRT1_2)
   if(shell>6.84)grid[(1840-j)*4000+i+1840]=86
   if(v>6.14&&v<6.51&&Math.abs(u)>.97&&Math.abs(u)<1.96)grid[(1840-j)*4000+i+1840]=255
   continue
  }
  const ix=(1840-j)*4000+i+1840
  let h=0
  if(Math.max(Math.abs(u),v)<=edge+.012){
   h=86
   if(u>=edge-.3||u<=-edge+.3&&v>halfStair-.08||v>=edge-.31&&(u<crest+.07||u>halfSide-.06))h=255
  }else if(u< -edge&&u>=-edge-frontDepth&&v<halfStair) h=steps((-edge-u)/frontDepth)
  else if(v>edge&&v<=edge+landing){
   if(u>=start&&u<stop+.05){
    h=Math.round(100*ramp(u))
    if(v>edge+landing-.21||u<crest+.08&&v<edge+.1||u>stop-.08&&v>edge+.15)h=255
   }else if(Math.abs(u)<halfSide)h=steps((v-edge)/landing)
  }
  if(u>edge&&u<edge+.61&&v<edge+.61||v>edge&&v<edge+.61&&u>halfSide&&u<edge+.62||u< -edge&&u> -edge-.72&&v>halfStair&&v<edge-.14)h=255
  if(planters.some(([px,py])=>Math.abs(i*.1-px)<.68&&Math.abs(j*.1-py)<1.01))h=255
  if(j<=319 && grid[ix]===255)continue // respect the garden hedge on the approach
  grid[ix]=h
 }
}
const grey=0x85918f,light=0xa9b4b2,edgeStone=0x939f9e,dark=0x65716f,white=0xd1d2d1
// Fine granite flecks, pale veins and cut joints stay in world units on all faces.
function cutStone(){
 const m=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.61})
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 face23;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nface23=position;')
  s.fragmentShader=`varying vec3 face23;
   float hash23(vec3 p){p=fract(p*vec3(.103,.113,.097));p+=dot(p,p.yzx+33.31);return fract((p.x+p.y)*p.z);}
   float noise23(vec3 p){
    vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    const vec3 a=vec3(1,0,0),b=vec3(0,1,0),c=vec3(0,0,1);
    return mix(mix(mix(hash23(i),hash23(i+a),f.x),mix(hash23(i+b),hash23(i+a+b),f.x),f.y),
     mix(mix(hash23(i+c),hash23(i+a+c),f.x),mix(hash23(i+b+c),hash23(i+a+b+c),f.x),f.y),f.z);
   }
   `+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec3 p23=face23;
    float pixel23=max(.0001,length(fwidth(p23)));
    float clouds23=noise23(p23*2.86),patch23=noise23(p23*16.);
    float grain23=hash23(floor(p23*248.));
    float vein23=abs(sin(7.*dot(p23,vec3(.8,.55,.43))+10.*clouds23+patch23));
    float pale23=smoothstep(.31,.6,diffuseColor.r);
    float weather23=.905+.225*(clouds23-.45)+.147*patch23;
    weather23+=.34*(grain23-.5)*(1.-smoothstep(.004,.014,pixel23));
    weather23-=pale23*.111*(1.-smoothstep(0.,.23+4.*pixel23,vein23));
    diffuseColor.rgb*=weather23;
    // Square slabs across the exposed terrace only.
    if(p23.z>.852 && p23.z<.865 && max(abs(p23.x),abs(p23.y))<=9.899){
      vec2 cell23=(p23.xy+9.9)/.825;
      vec2 seam23=abs(fract(cell23+.5)-.5);
      float g23=min(seam23.x,seam23.y);
      float w23=max(.001,pixel23*.47);
      float joint23=(1.-smoothstep(.0001,.0028+w23,g23))*min(1.,.008/w23);
      diffuseColor.rgb*=.917+.146*hash23(vec3(floor(cell23),.6))-.49*joint23;
    }
   `)
 }
 return m
}
// Chamfered sections. Consecutive rings can slope along the length of a bay.
function block(b,x,y,z,w,d,h,tone,bevel=.009,slope=0){
 const r=Math.min(w*.17,d*.17,h*.22,bevel)
 let prior
 for(const [inset,Z,gain] of [[r,z-h/2,.71],[0,z-h/2+r,.89],[0,z+h/2-r,1],[r,z+h/2,1.07]]){
  const X=w/2-inset,Y=d/2-inset,t=Math.min(r,X*.34,Y*.34)
  const row=[[-X+t,-Y],[X-t,-Y],[X,-Y+t],[X,Y-t],[X-t,Y],[-X+t,Y],[-X,Y-t],[-X,-Y+t]].map(([u,v])=>b.pt(V(x+u,y+v,Z+slope*u),tone,gain))
  if(prior)for(let i=0;i<8;i++)b.quad(prior[i],prior[(i+1)%8],row[(i+1)%8],row[i])
  else for(let i=1;i<7;i++)b.tri(row[0],row[i+1],row[i])
  prior=row
 }
 for(let i=1;i<7;i++)b.tri(prior[0],prior[i],prior[i+1])
}
function shift(b,first,x,y,a){
 const C=Math.cos(a),S=Math.sin(a)
 for(let i=first;i<b.p.length;i+=3){
  const u=b.p[i],v=b.p[i+1];b.p[i]=x+C*u-S*v;b.p[i+1]=y+S*u+C*v
 }
}
// Low relief on the carved field. A stylised sprig approximates the small
// dark floral silhouettes. No invented inscriptions or painted decals.
function relief(b,x,y,z,span,side,slope=0,brass=false){
 const ink=brass?0xd4a04b:0x849291, shine=brass?0xf0c46f:0xa1aaa6
 const H=brass?.065:.122,W=span*.421
 const p=(u,v,d)=>V(x+W*u,y+side*d,z+H*v+W*u*slope)
 for(const hand of sides){
  const pts=[]
  for(let j=0;j<=10;j++){
   let f=j*.1
   pts.push(p(hand*f,-.48+.45*f+.27*Math.sin(f*6.1),.008))
  }
  b.stem(pts,pts.map((_,j)=>(.012-.00063*j)*(brass?.56:1)),5,ink)
  for(let j=1;j<9;j+=2){
   const sign=j%4===1?1:-1
   const a=pts[j],r=p(hand*(j*.1+.12),-.19+.44*sign+.12*j*.1,.009)
   const q=a.clone().lerp(r,.53),w=V(-hand*.016,0,sign*H*.11)
   const top=b.pt(q.clone().add(V(0,side*(brass?.006:.014),0)),shine,1.15)
   const rim=[a,q.clone().add(w),r,q.clone().sub(w)].map((v,k)=>b.pt(v,ink,k===1?.59:.92))
   for(let k=0;k<4;k++)b.tri(rim[k],rim[(k+1)%4],top)
  }
 }
 for(let j=-2;j<=2;j++){
  const a=j*.69,u=Math.sin(a)*H*.93/W,v=Math.cos(a)
  const ids=[p(0,-.32,.003),p(u*.68-H*.17/W,v*.57-.34,.008),p(u,v-.19,.008),p(u*.68+H*.17/W,v*.57-.34,.008)].map((q,i)=>b.pt(q,ink,i===1?.65:1))
  const hub=b.pt(p(u*.52,v*.61-.28,brass?.014:.027),shine)
  for(let i=0;i<4;i++)b.tri(ids[i],ids[(i+1)%4],hub)
 }
}
export function planterRelief(b,side,dir,span,offset,atHall){
 const begin=b.p.length
 const y=side*(offset+(atHall?.032:.013))
 if(atHall){
  block(b,0,y,.45,.558,.032,.162,0x412911,.018)
  relief(b,0,y+side*.017,.45,.547,side,0,true)
 }else{
  const length=span-.284
  block(b,0,y,.45,length,.019,.166,0x596162,.01)
  for(const s of sides){
   block(b,s*(span*.5-.081),y,.45,.124,.029,.166,0x697070)
   for(let k=-1;k<=1;k++)block(b,s*(span*.5-.081)+k*.036,y+side*.019,.45,.016,.014,.111,0xc8caca)
   block(b,0,y+side*.012,.45+s*.077,length,.017,.014,light)
  }
  const start=b.p.length
  relief(b,0,y+side*.011,.45,length*.92,side)
  for(let j=start+2;j<b.p.length;j+=3)b.p[j]=.45+(b.p[j]-.45)*.62
 }
 if(!dir)for(let j=begin;j<b.p.length;j+=3){const x=b.p[j];b.p[j]=b.p[j+1];b.p[j+1]=x}
}

// Each post has alternating flat or sculpted caps, as seen from 08_1.
function post(b,x,h,crowned,far){
 block(b,x,0,h+.059,.303,.303,.118,edgeStone,.012)
 block(b,x,0,h+.437,.227,.227,.64,grey,.011)
 block(b,x,0,h+.775,.291,.291,.061,light)
 if(!far){
  block(b,x,0,h+.134,.259,.259,.048,light)
  block(b,x,0,h+.726,.247,.247,.056,dark)
  for(const sign of sides){
   block(b,x,sign*.115,h+.436,.154,.008,.482,dark,.005)
   block(b,x,sign*.12,h+.437,.134,.006,.459,grey,.004)
  }
 }
 if(crowned)b.turn(x,0,[[h+.804,.11],[h+.835,.102],[h+.85,.073],[h+.886,.098],[h+.936,.082],[h+.97,.04],[h+.986,0]],far?8:16,edgeStone)
 else block(b,x,0,h+.817,.243,.243,.03,grey)
}
function section(b,lod,x0,y0,x1,y1,N,z0=level,z1=level,last=true){
 const begin=b.p.length,D=Math.hypot(x1-x0,y1-y0),s=(z1-z0)/D,dx=D/N
 for(let i=0;i<=N;i++){
  if(i!==N||last)post(b,dx*i,z0+s*dx*i,i%2===0||i===N,lod===2)
  if(i===N)break
  const x=dx*(i+.5),h=z0+s*x,w=dx-.216,span=w*.583
  function cut(u,y,z,l,d,t,col,r){
   block(b,x+u,y,h+z+u*s,l,d,t,col,r,s)
  }
  cut(0,0,.052,w,.194,.104,edgeStone,.008)
  cut(0,0,.54,w,.17,.086,grey,.012)
  cut(0,0,.675,w,.126,.083,edgeStone,.017)
  cut(0,0,.298,span,.107,.411,grey)
  for(const side of sides){
   cut(side*span*.5,0,.303,.065,.153,.407,edgeStone)
   cut(side*(w+span)*.25,0,.302,.068,.122,.406,light)
   cut(side*(w*.5-.13),0,.608,.087,.096,.064,dark)
   if(lod===2)continue
   cut(0,side*.055,.301,span-.074,.009,.366,dark)
   cut(0,side*.062,.301,span-.118,.012,.318,grey)
   for(const k of sides){
    cut(0,side*.074,.301+k*.164,span-.099,.022,.026,light)
    cut(k*(span-.12)*.5,side*.074,.301,.026,.022,.322,light)
   }
   if(!lod)relief(b,x,side*.069,h+.301,span-.122,side,s)
  }
 }
 shift(b,begin,x0,y0,Math.atan2(y1-y0,x1-x0))
}
function steps(b,w,d){
 for(let i=0;i<5;i++){
  const y=d*(i+.5)/5,z=level-i*rise
  block(b,0,y,(z+.031)*.5,w,d/5,z-.031,0xbcbfc1,.004)
  block(b,0,y+d/10-.004,z-.014,w+.008,.036,.026,0xd4d6d7,.004)
  for(let j=1,n=Math.ceil(w/1.24);j<n;j++){
   const x=w*(j/n-.5)
   block(b,x,y,z+.0005,.004,d/5-.03,.002,0x838482)
   block(b,x,y+d/10+.0007,z-rise*.56,.004,.002,rise-.029,0x858788)
  }
 }
}
function stage(b){
 block(b,0,0,.408,edge*2-.062,edge*2-.062,.754,white,.012)
 block(b,0,0,.796,edge*2,edge*2,.046,0x8d949e)
 block(b,0,0,.84,edge*2,edge*2,.042,0xb1b1b0,.005)
 for(let i=0;i<4;i++){
  let begin=b.p.length
  for(let j=0;j<17;j++)block(b,(j-8)*1.16,edge-.026,.399,1.156,.022,.741,0xd2d4d5,.002)
  shift(b,begin,0,0,i*Math.PI/2)
 }
 // Top step finishes flush with the platform. No solid inclined side walls.
 const begin=b.p.length
 steps(b,halfStair*2,frontDepth)
 shift(b,begin,-edge,0,Math.PI/2)
 for(const side of sides){
  let first=b.p.length
  steps(b,halfSide*2,landing)
  shift(b,first,0,side*edge,side<0?Math.PI:0)
  const y=side*(edge+landing*.5)
  block(b,(crest+stop)*.5,y,.443,stop-crest,landing,.836,0xb2b5b5,.003)
  const n=9,dx=(crest-start)/n
  for(let i=0;i<n;i++){
   const x=start+(i+.5)*dx,z=ramp(x),m=.816/(crest-start)
   // Wedge with a truly flat underside and a continuous inclined walking surface.
   const p=b.p.length
   block(b,x,y,(z+.019)*.5,dx,landing,z-.019,0xc2c7c8,.002)
   for(let j=p;j<b.p.length;j+=3)if(b.p[j+2]>.031)b.p[j+2]+=m*(b.p[j]-x)
  }
 }
}
export function terrace23(add,plant,solid,grid,iris){
 access(grid)
 const stone=cutStone()
 for(const s of sides){
  add(cx,cy,0,solid,sideDoors,2,angle+(s<0?Math.PI:0))
  add(cx,cy,0,solid,rearGrille,1,angle-(s<0?.75:.25)*Math.PI)
 }
 add(cx,cy,0,stone,stage,1,angle)
 function run(x0,y0,x1,y1,n,h0=level,h1=level,last=true){
  const u=(x0+x1)/2,v=(y0+y1)/2,[X,Y]=axis(u,v)
  add(X,Y,0,stone,(b,lod)=>section(b,lod,x0-u,y0-v,x1-u,y1-v,n,h0,h1,last),3,angle)
 }
 const r=edge-.156
 for(const side of sides){
  const k=side*r,f=side*(edge+landing-.121)
  run(-r,side*(halfStair+.116),-r,k,3,level,level,false)
  run(-r,k,crest,k,4)
  run(halfSide+.128,k,r,k,5,level,level,false)
  run(start,f,crest,f,4,.045,level,false)
  run(crest,f,stop,f,1,level,level,false)
  // Short divider between the landing and the top of the lateral stair.
  run(stop,f,stop,side*(edge+.16),1,level,level,true)
  run(halfSide+.128,f,halfSide+.128,k,1,.045,level,false)
 }
 run(r,-r,r,0,6,level,level,false)
 run(r,0,r,r,6)
 function hedge(u,v,d,s,seed,width=.575){
  const [x,y]=axis(u,v)
  add(x,y,0,solid,b=>{
   b.box(0,0,.065,width,d,.064,0x4f3d28)
   for(const t of sides){
    b.box(t*width*.5,0,.069,.046,d+.044,.09,0xd2d0c3)
    b.box(0,t*d*.5,.069,width-.04,.044,.09,0xd2d0c3)
   }
  },1,angle+s)
  add(x,y,0,plant,(b,lod)=>iris(b,lod,seed,d),3,angle+s)
 }
 for(const side of sides){
  hedge(-edge-.343,side*7.632,4.07,0,521+side,.602)
  hedge(5.946,side*(edge+.326),7.929,Math.PI/2,731+side)
 }
 for(let i=0;i<4;i++)hedge(edge+.32,(i-1.5)*5.07,5.022,0,908+i)
}

// Open wooden leaves outside the two jambs. Keep the clear doorway free.
function sideDoors(b,lod){
 const lacquer=0x693426,deep=0x401d16,mitre=0x814335,shadow=0x301b16
 block(b,0,6.231,3.682,2.204,.158,.136,deep)
 block(b,0,6.316,3.72,2.291,.071,.068,lacquer)
 for(const side of sides){
  block(b,side*1.041,6.227,2.262,.14,.136,2.746,deep)
  const begin=b.p.length
  const x=side*.469
  for(let i of sides)block(b,x+i*.421,0,2.253,.104,.094,2.568,lacquer)
  for(const [z,h] of [[1.056,.174],[1.342,.106],[2.082,.137],[2.391,.186],[3.306,.105],[3.454,.152]]){
   block(b,x,0,z,.76,.085,h,lacquer)
  }
  for(const [z,h] of [[1.214,.164],[1.705,.649],[2.226,.175]]){
   block(b,x,0,z,.755,.055,h,deep)
   if(!lod){
    block(b,x,.027,z,.693,.019,h-.041,mitre)
    block(b,x,.041,z,.659,.015,h-.073,0x5c281d,.017)
   }
  }
  for(let j=-3;j<=3;j++){
   const px=x+.097*j
   b.turn(px,0,[[2.469,.023],[2.58,.017],[2.859,.021],[3.14,.017],[3.267,.022]],8,deep)
   if(!lod)for(let h of [2.598,3.109])b.turn(px,0,[[h-.048,.016],[h-.033,.027],[h-.014,.024],[h,.032],[h+.024,.027],[h+.038,.017]],8,mitre)
  }
  for(const z of [1.274,2.187,3.29]){
   b.turn(0,.014,[[z-.067,.021],[z+.067,.021]],8,shadow)
   block(b,side*.078,.053,z,.128,.012,.037,shadow)
  }
  b.stem([V(side*.886,.041,2.093),V(side*.886,.093,2.093)],[.031,.034],10,0xa68d59)
  shift(b,begin,side*1.005,6.332,side*.12)
 }
 // In 08_2 the plaster continues uninterrupted over the side door.
 block(b,0,6.194,4.571,4.514,.126,1.78,0xece6d7)
 block(b,0,6.245,5.817,4.415,.077,.716,0x42261e)
 block(b,0,6.271,5.466,4.424,.073,.081,0x814335)
}
// Retain the existing rear grilles outside the two surveyed bays.
function rearGrille(b){
 block(b,0,6.246,4.793,3.844,.035,1.017,0x271816)
 for(let j=-6;j<=6;j++)block(b,0,6.275,4.793+j*.074,3.851,.026,.031,0x61342b,.003)
 for(let i=-6;i<=6;i++)block(b,i*.293,6.29,4.793,.022,.029,1.009,0x45231a)

}
