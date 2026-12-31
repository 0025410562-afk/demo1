// Front diagonal bays, seen in 08_2 outside and 11_1 / 11_3 inside.
// Geometry in metres, Z up. The radius of the opening is shared by both reveals.
import * as T from 'three'
const {PI,cos,sin,sqrt,abs}=Math
const yaw=-PI/600,cx=-6.74,cy=43.53
const v=(...a)=>new T.Vector3(...a),sides=[-1,1]
const timber=0x71352a,edge=0x934a38,recess=0x48201c,bronze=0xae8046
function quad(b,c,a,d,e,f,g=1){
 b.quad(...[a,d,e,f].map(p=>b.pt(p,c,g)))
}
function orient(b,start,x,y,a){
 const C=cos(a),S=sin(a)
 for(let i=start;i<b.p.length;i+=3){
  const u=b.p[i],w=b.p[i+1]
  b.p[i]=x+C*u-S*w;b.p[i+1]=y+S*u+C*w
 }
}
function bay(b,lod,side){
 const z=2.864,R=.57,back=side===1?5.836:5.831,front=back+.387
 const r=R-.032,n=lod?48:88,plaster=0xeee8dd,ao=0x9e8d7b
 const pt=(a,w,y)=>v(w*cos(a),y,z+w*sin(a))
 const rim=[[back,R],[back+.013,R-.015],[back+.024,r],[back+.087,r],
   [back+.104,R],[front-.016,R],[front+.036,R+.007],[front+.049,R+.022],
   [front+.053,R+.119],[front+.035,R+.15],[front,R+.156]]
 const surf=[0xc7b7a4,0x47231b,0x351b15,0x604338,ao,0x5d2b22,0x80372c,0x974736,0xac5944,0x683024]
 for(let i=0;i<n;i++){
  const a=i*2*PI/n,d=(i+1)*2*PI/n
  for(let j=0;j<rim.length-1;j++){
   const [y,w]=rim[j],[Y,W]=rim[j+1]
   quad(b,surf[j],pt(a,w,y),pt(a,W,Y),pt(d,W,Y),pt(d,w,y),.96-.062*sin(a))
  }
  // Project the circle onto a square (45° knots included) for a watertight opening.
  for(const y of [back,front]){
   const outer=t=>pt(t,.85/Math.max(abs(cos(t)),abs(sin(t))),y)
   quad(b,plaster,pt(a,R,y),pt(d,R,y),outer(d),outer(a))
  }
 }
 const rect=(x1,z1,x2,z2)=>{
  for(const y of [back,front])quad(b,plaster,v(x1,y,z1),v(x2,y,z1),v(x2,y,z2),v(x1,y,z2))
 }
 rect(-2.303,1.188,2.307,z-.85);rect(-2.303,z+.85,2.307,7.019)
 rect(-2.303,z-.85,-.85,z+.85);rect(.85,z-.85,2.307,z+.85)
 for(const x of [-2.303,2.307])quad(b,plaster,v(x,back,1.188),v(x,front,1.188),v(x,front,7.019),v(x,back,7.019))
 // Horizontal fretwork set into the inner edge of the reveal.
 const slat=(x,h,w,t)=>b.box(x,back+.055,z+h,w,.071,t,0x4b2117,.004)
 const chord=h=>sqrt(r*r-h*h)+.007
 for(const h of [-.302,-.196,-.09,.112,.215,.313])slat(0,h,chord(h)*2,.048)
 slat(0,.011,chord(.011)*1.63,.045)
 for(const s of sides){
  slat(s*.069,-.421,.043,.213)
  slat(s*.174,-.388,.17,.041)
  slat(s*.241,-.411,.043,.081)
  slat(s*.134,.414,.112,.041)
  slat(s*.098,.47,.044,.14)
  slat(s*.271,.166,.041,.069)
  slat(s*.24,-.246,.042,.065)
 }
 slat(0,.37,.046,.322);slat(0,-.046,.044,.067);slat(0,-.393,.112,.041)
 slat(-.494,-.04,.047,.15);slat(.494,.06,.047,.148)
 // A dark frieze sits immediately below the eave, above the plaster.
 b.box(0,front+.016,5.827,4.44,.072,.674,0x48271f)
 b.box(0,front+.051,5.496,4.462,.084,.086,0x864234)
 if(!lod)for(const t of [5.563,6.051])b.box(0,front+.06,t,4.42,.03,.027,0x643529)
}
const panels=[]
for(const side of sides){
 let x=1.681*side,y=6.356
 for(const slope of [.694,.544]){
  const a=side>0?slope:PI-slope
  const w=.841
  panels.push({x,y,a,w,side})
  x+=w*cos(a);y+=w*sin(a)
 }
}
function doorGrid(grid){
 if(!grid)return
 const index=(x,y)=>4000*Math.round(1840-10*y)+Math.round(1840+10*x)
 // Remove the obsolete inward door footprints inside the hall only.
 for(let j=414;j<457;j++)for(let i=-124;i<=-112;i++){
  const d=abs(j*.1-43.56),k=index(i*.1,j*.1)
  if(d>.97&&d<1.69&&grid[k]===255)grid[k]=94
 }
 for(const {x,y,w,a} of panels)for(let i=0;i<=32;i++){
  const u=x+w*cos(a)*i/32,r=y+w*sin(a)*i/32
  for(const t of [-.055,0,.055]){
   const px=u-t*sin(a),py=r+t*cos(a)
   grid[index(cx-py*cos(yaw)-px*sin(yaw),cy-py*sin(yaw)+px*cos(yaw))]=255
  }
 }
}
function doors(b,lod){
 for(const [i,{x,y,w,a,side}] of panels.entries()){
  const start=b.p.length,h=w/2,bar=.088,m=w-bar*2-.006
  const box=(x,y,z,w,d,t,c)=>b.box(x,y,z,w,d,t,c,.005)
  for(const s of sides)box(h+s*(h-bar/2-.004),0,2.615,bar,.089,3.286,timber)
  for(const [z,t] of [[1.028,.112],[1.416,.092],[2.508,.101],[2.796,.094],[3.917,.106],[4.197,.122]]){
   box(h,0,z,m,.087,t,timber)
  }
  // Four inset panels on each leaf. Small raised rails catch grazing light.
  for(const [z,t] of [[1.227,.286],[1.96,1.003],[2.653,.192],[4.053,.168]]){
   box(h,0,z,m,.053,t,recess)
   if(lod)continue
   for(const s of sides){
    box(h,s*.027,z,m-.042,.02,t-.038,timber)
    for(const u of sides){
     box(h+u*(m/2-.023),s*.039,z,.021,.018,t-.017,edge)
     box(h,s*.039,z+u*(t/2-.021),m-.048,.018,.019,edge)
    }
   }
  }
  for(let j=-3;j<=3;j++){
   const u=h+.083*j
   const path=lod?[[2.832,.018],[3.884,.018]]:[[2.836,.024],[2.91,.018],[3.01,.021],[3.074,.028],[3.092,.033],[3.123,.018],[3.35,.022],[3.56,.018],[3.59,.033],[3.623,.024],[3.69,.019],[3.839,.016],[3.88,.024]]
   b.turn(u,0,path,lod?6:10,0x53251c)
  }
  for(const z of [1.151,2.612,4.065]){
   b.turn(.003,-side*.041,[[z-.071,0],[z-.069,.017],[z,.018],[z+.073,.017],[z+.074,0]],10,bronze)
   if(!lod)box(.034,-side*.048,z,.052,.009,.069,bronze)
  }
  if(i%2===1){
   for(const s of sides){
    box(w-.056,s*.051,2.416,.033,.012,.182,bronze)
    b.stem([v(w-.056,s*.056,2.476),v(w-.056,s*.097,2.462),v(w-.056,s*.097,2.375),v(w-.056,s*.056,2.361)],[.011,.013,.013,.011],8,bronze)
   }
  }
  orient(b,start,x,y,a)
 }
}
function limewash(){
 const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.83})
 mat.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 wall;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwall=position;')
  s.fragmentShader='varying vec3 wall;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec3 h=fract(floor(wall*253.)*vec3(.137,.113,.107));
   h+=dot(h,h.zxy+19.399);
   float dust=fract(h.z*(h.x+h.y))-.5;
   float shade=1.-.22*smoothstep(4.,5.72,wall.z)-.105*smoothstep(1.86,2.27,abs(wall.x));
   shade-=.17*(1.-smoothstep(1.15,1.64,wall.z));
   diffuseColor.rgb*=shade+.18*dust*(1.-smoothstep(.007,.033,length(fwidth(wall))));
  `)
 }
 return mat
}
function grain(){
 const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.397})
 mat.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 board;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nboard=position;')
  s.fragmentShader='varying vec3 board;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    float wide=abs(board.x)*112.+board.y*56.;
    float u=wide+sin(board.z*2.5+wide*.19)+.23*sin(board.z*6.+wide*.41);
    float grain=.093*sin(u)+.05*cos(2.4*u)+.06*sin(5.5*u);
    diffuseColor.rgb *= .967 + grain*(1.-smoothstep(.5,3.,fwidth(u)));
  `)
 }
 return mat
}
export function facade24(add,grid){
 const solid=limewash()
 for(const s of sides)add(cx,cy,0,solid,(b,l)=>bay(b,l,s),2,yaw+(s>0?.25:.75)*PI,148)
 add(cx,cy,0,grain(),doors,2,yaw+.5*PI,110)
 doorGrid(grid)
}
