import * as T from 'three'
import {offerings19} from './offerings19.js'

// Measurements are proportional. XY is the site plan. Z is elevation.
// 360VR 11_2, 12_0, 12_2 and 33_0. No photo planes on the sculptures.
export function sculptures17({group,finish,getRoot,sign,box,contact,wood,gold,china,leaf,glass}){
 const pi=Math.PI,tau=2*pi,C=Math.cos,S=Math.sin,sides=[-1,1],sq=x=>x*x
 const V=(...a)=>new T.Vector3(...a), clamp=x=>Math.min(1,Math.max(0,x))
 let seed=11412
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const cast=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,metalness:.43,roughness:.36})
 const granite=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.64})
 function finishSurface(m,metal){
  m.name=metal?'Đồng đúc · gờ bóng, rãnh sẫm':'Đá vân · thớ tạc'
  m.customProgramCacheKey=()=>metal?'bronze17':'carved17'
  m.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 carved17;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n carved17=position;')
   s.fragmentShader=`
    varying vec3 carved17;
    float fleck17(vec3 p){
     p=fract(p*vec3(.1031,.1030,.0973));
     p+=dot(p,p.yxz+33.33);
     return fract((p.x+p.y)*p.z);
    }
    float grain17(vec3 p){
     vec3 f=fract(p);vec3 i=floor(p);f=f*f*(3.-2.*f);
     vec3 a=vec3(1.,0.,0.);
     return mix(mix(mix(fleck17(i),fleck17(i+a),f.x),mix(fleck17(i+a.yxz),fleck17(i+a+a.yxz),f.x),f.y),
                mix(mix(fleck17(i+a.yzx),fleck17(i+a+a.yzx),f.x),mix(fleck17(i+a.yxz+a.yzx),fleck17(i+1.),f.x),f.y),f.z);
    }\n`+s.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 p=carved17;
     vec3 N=inverseTransformDirection(normal,viewMatrix);
     vec3 R=reflect(-inverseTransformDirection(normalize(vViewPosition),viewMatrix),N);
     float D=max(length(dFdx(p)),length(dFdy(p)));
     float fine=(grain17(p*537.)-.5)*(1.-smoothstep(.001,.004,D));
     float mid=(grain17(p*103.)-.5)*(1.-smoothstep(.006,.022,D));
     float cloud=grain17(p*28.)-.5;
     float edge=1.-max(0.,dot(normal,normalize(vViewPosition)));
     float sky=max(0.,dot(N,normalize(vec3(-.39,.88,.6))));
     ${metal?`
     float coat=.98+.085*cloud+.091*mid+.105*fine;
     float band=pow(max(0.,1.-abs(R.y-.19)),5.);
     float window17=pow(max(0.,1.-abs(R.z+.32)),21.)+pow(max(0.,1.-abs(R.x+.63)),18.);
     float lit=clamp((diffuseColor.g-.082)*6.3,0.,1.);
     float bevel=pow(max(dot(R,normalize(vec3(-.11,.32,-.83))),0.),29.);
     float scatter=.47+.53*pow(.5+.5*cloud,.56);
     float glint=pow(max(dot(R,normalize(vec3(-.64,.69,.43))),0.),66.);
     float shine=(.014*band+.041*window17+.013*pow(edge,3.)+.23*glint+.11*bevel+.004*sky)
        *(1.+1.15*lit)*scatter;
     vec3 soft=diffuseColor.rgb*(.215+.247*sky+.111*N.y+.341*max(0.,dot(N,normalize(vec3(-.81,.54,-.39)))));
     vec3 warm=vec3(.91,.974,1.085);
     float red17=smoothstep(.007,.032,diffuseColor.r-diffuseColor.g)*(1.-smoothstep(.08,.16,diffuseColor.g));
     float key17=max(dot(N,normalize(vec3(-.48,.61,.72))),0.);
     outgoingLight=(outgoingLight*.185+soft)*coat*warm*(1.+.27*red17)+.016*red17*key17+shine*(vec3(.42,.4,.395)+sqrt(diffuseColor.rgb)*1.04)*(.96+fine*.35);
     // Bronze diffuse cavities and broad reflected rectangular openings.
     float gilt=smoothstep(.18,.43,diffuseColor.g)*smoothstep(.056,.26,diffuseColor.r-diffuseColor.b);
     float slit=pow(max(0.,1.-abs(R.y+.246)),15.);
     float side17=pow(max(0.,1.-abs(R.x-.32)),16.);
     float gleam=.113+.54*max(R.y,0.)+.175*sky+.61*slit+.31*band+.46*window17+.43*bevel+.54*side17;
     float pit=clamp(.5+cloud*.54+mid*.37+fine*.2,0.,1.);
     float round17=pow(max(dot(R,normalize(vec3(-.27,.84,.554))),0.),34.);
     vec3 polished=diffuseColor.rgb*(gleam*.73+.082)*(.756+pit*.492)+.18*outgoingLight+
       vec3(1.,.933,.723)*(.11*side17+.62*round17+.35*bevel+.24*glint);
     outgoingLight=mix(outgoingLight,polished,gilt);
     float patina17=(1.-gilt)*(.07+.19*pow(1.-pit,1.8));
     outgoingLight+=patina17*(.079*window17+.214*side17+.089*slit+.101*bevel);
     outgoingLight*=.96+.088*pit;
     `:`
     float seam=grain17(p*vec3(17.,20.,7.)+cloud*.87);
     float vein=1.-smoothstep(.0,.078,abs(seam-.446));
     float value=1.+.38*fine+.18*mid+.097*cloud-.077*vein;
     outgoingLight=(outgoingLight*.56+diffuseColor.rgb*(.26+.275*sky+.19*N.y))*value;
     `}
     #include <opaque_fragment>`)
  }
 }
 finishSurface(cast,true);finishSurface(granite,false)
 // All continuous rings share vertices and normals, including across the angular seam.
 let pos,colors,uv,idx,coarse,far,material,transform
 const identity=(x,y,z)=>[x,y,z]
 function begin(name,r,m,site=0,origin=null,angle=0){
  group(name,r,site)
  if(origin)getRoot().position.set(...origin)
  if(angle)getRoot().rotation.z=angle
  material=m;pos=[];colors=[];uv=[];idx=[];coarse=[];far=[];transform=identity
 }
 function end(depthOffset=0){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  if(depthOffset)geo.translate(0,depthOffset,0)
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  if(uv.length){
   if(uv.length*3!==pos.length*2)throw Error('UV '+getRoot().name)
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  }
  geo.setIndex(idx);geo.computeVertexNormals();geo.computeBoundingSphere()
  // Normals use only the full surface. All distances share one VBO and one material.
  const index=new Uint32Array(idx.length+coarse.length+far.length)
  index.set(idx);index.set(coarse,idx.length);index.set(far,idx.length+coarse.length)
  geo.setIndex(new T.BufferAttribute(index,1))
  geo.setDrawRange(0,idx.length)
  const ranges=[[0,idx.length],[idx.length,coarse.length],[idx.length+coarse.length,far.length]]
  const centre=geo.boundingSphere.center.clone().applyQuaternion(getRoot().quaternion).add(getRoot().position)
  getRoot().userData.sculptLOD=(camera,q)=>{
   const zoom=Math.min(1,Math.max(.36,camera.fov/55))
   const d=Math.hypot(centre.x-camera.position.x,centre.y+camera.position.z)*zoom*(o.userData.denseWood?2.15:1)
   geo.setDrawRange(...ranges[d<[2.6,4.1,6.1][q]?0:d<[6.2,10,14][q]?1:2])
  }
  const o=new T.Mesh(geo,material)
  o.name=getRoot().name+' · '+material.name
  o.userData.denseWood=getRoot().name.startsWith("Án thờ")
  o.receiveShadow=true;o.castShadow=!material.transparent;getRoot().add(o)
  finish()
 }
 const palette=new Map()
 function surface(n,k,p,c,loop=true){
  const start=pos.length/3,w=loop?n:n+1
  if(!palette.has(c))palette.set(c,new T.Color(c))
  const color=palette.get(c)
  for(let j=0;j<=k;j++)for(let i=0;i<w;i++){
   const [x,y,z,l=1,U,V]=p(i/n,j/k,j,i)
   if(U!==undefined)uv.push(U,V)
   pos.push(...transform(x,y,z));colors.push(l*color.r,l*color.g,l*color.b)
   if(j===0||i===n)continue
   const a=start+(j-1)*w+i,b=start+(j-1)*w+(i+1)%w
   idx.push(a,b,a+w,b,b+w,a+w)
  }
  // Retain closed rings, profile endpoints, silhouette edges and attachment points.
  const offset=start*3
  let x=0,y=0,z=0
  for(let i=offset;i<pos.length;i+=3){
   x=Math.max(x,Math.abs(pos[i]-pos[offset]));y=Math.max(y,Math.abs(pos[i+1]-pos[offset+1]));z=Math.max(z,Math.abs(pos[i+2]-pos[offset+2]))
  }
  const span=Math.max(x,y,z)
  function sample(target,step,min){
   if(span<min)return
   let U=Math.max(3,Math.ceil(n/step)),W=Math.min(k,Math.max(2,Math.ceil(k/step)))
   for(let j=0;j<W;j++){
    let lo=start+w*Math.round(j*k/W),rise=w*Math.round((j+1)*k/W)-lo+start
    for(let i=0;i<U;i++){
     const a=lo+Math.round(i*n/U),b=lo+Math.round((i+1)*n/U)%w
     target.push(a,b,a+rise,b,b+rise,a+rise)
    }
   }
  }
  sample(coarse,2,.009)
  sample(far,3,.049)
 }
 function interp(a,t){
  const k=a.length-1,f=clamp(t)*k,i=Math.min(k-1,Math.floor(f)),u=f-i
  return a[i].map((b,j)=>{
   const x=a[Math.max(0,i-1)][j],y=a[i+1][j],z=a[Math.min(k,i+2)][j]
   return b+u*.5*(y-x+u*(2*x-5*b+4*y-z+u*(3*(b-y)+z-x)))
  })
 }
 // Each row is height, horizontal radius, depth, centre x, centre y, shade.
 function loft(rows,c,n=32,sub=2,carve=null){
  const q=rows.map(([z,a,b=a,x=0,y=0,l=1])=>[z,a,b,x,y,l])
  let f
  surface(n,(q.length-1)*sub,(u,v,j,i)=>{
   if(!i)f=sub===1?q[j]:interp(q,v)
   const [z,a,b,x,y,l]=f,t=tau*u
   const p=[x+S(t)*a,y-C(t)*b,z,l]
   return carve?carve(p,t,v):p
  },c)
 }
 const revolve=(x,y,rows,c,n=48,k=1,F)=>loft(rows.map(([z,r,l])=>[z,r,r,x,y,l]),c,n,k,F)
 function oval(x,y,z,a,b,h,c,ang=0,tilt=0,n=14){
  surface(n,Math.max(5,n/2|0),(u,v)=>{
   let t=u*tau,q=(v-.5)*3.139,A=C(q)*S(t)*a,B=-C(q)*C(t)*b,H=S(q)*h
   let X=A*C(tilt)-H*S(tilt)
   return [x+C(ang)*X-S(ang)*B,y+S(ang)*X+C(ang)*B,z+A*S(tilt)+H*C(tilt),.88+.12*S(q)]
  },c)
 }
 // Vary width and thickness along a transported frame. A tapered tip stays connected.
 function sweep(path,c,r=.005,n=7,k=path.length*2,axis=[0,1,0]){
  const rows=path.map(([x,y,z,w=r,d=w,l=1])=>[x,y,z,w,d,l]),B=V(...axis)
  let A,f
  surface(n,k,(u,v,j,i)=>{
   if(!i){
    f=interp(rows,v)
    const tangent=V(...interp(rows,v+.0005)).sub(V(...interp(rows,v-.0005))).normalize()
    A=B.clone().cross(tangent)
    if(A.lengthSq()<1e-7)A=V(0,0,1).cross(tangent)
    A.normalize();B.copy(tangent).cross(A).normalize()
   }
   const a=C(tau*u)*f[3],b=S(tau*u)*f[4]
   return [f[0]+a*A.x+b*B.x,f[1]+a*A.y+b*B.y,f[2]+a*A.z+b*B.z,f[5]]
  },c)
 }
 function band(x,y,z,a,b,r,c,n=42){
  surface(n,6,(u,v)=>[x+S(tau*u)*(a+r*C(tau*v)),y-C(tau*u)*(b+r*C(tau*v)),z+r*S(tau*v)],c)
 }


 offerings19({begin,end,surface,oval,band,revolve,sweep,cast,wood,china,leaf,glass,contact,box})
 // Front censer from the supplied close-ups and 11_2. The chamfered base
 // remains in shrine15. The relief has its own detail levels.
 begin('Đền · lư đồng tam túc, quai mây và chạm nổi',26,cast)
 const A=0xbb8b41,B=0xe2b962,H=0xf3d795,D=0x805020
 function incense(y,z,s,closed){
  const base=(u,v,h)=>[s*u,y+s*v,z+s*h]
  transform=base
  const profile=(rows,c=B,n=76,fn=null)=>revolve(0,0,rows,c,n,1,fn)
  const rim=(r,z,w,c=B)=>band(0,0,z,r,r,w,c,64)
  profile([[.002,.001],[.002,.254],[.012,.294],[.027,.304],[.043,.296],[.052,.272],[.061,.262],[.076,.266],[.085,.254],[.104,.248],[.123,.249],[.134,.259],[.146,.268],[.155,.269],[.159,.265],[.168,.265],[.173,.26],[.174,.001]],B,102,([x,y,z,l],t)=>{
   const amp=.009*C(16*t)*(1-clamp(z/.055))
   return [x+amp*S(t),y-amp*C(t),z,l]
  })
  for(const [r,h,w,c] of [[.292,.016,.005,B],[.273,.054,.005,H],[.261,.08,.004,A],[.249,.114,.003,H],[.265,.145,.004,H],[.261,.169,.005,B],[.156,.174,.003,H],[.13,.174,.005,A]])rim(r,h,w,c)
  // Circular longevity seal engraved in the foot tray.
  for(let i=-2;i<=2;i++){
   const y=.033*i,d=Math.sqrt(.01345-y*y)
   sweep([[-d,y,.175],[d,y,.175]],D,.006,6,1,[0,0,1])
  }
  for(let k of sides){
   for(let j of sides){
    sweep([[j*.055,k*.101,.175],[j*.055,k*.066,.175]],A,.006,5,1,[0,0,1])
    sweep([[j*.017,k*.016,.175],[j*.017,k*.047,.175],[j*.078,k*.046,.175]],A,.004,5,6,[0,0,1])
   }
   sweep([[0,k*.122,.175],[0,k*.063,.175]],D,.005,5,1,[0,0,1])
  }
  for(let i=0;i<3;i++){
   const a=i*tau/3
   transform=(x,y,z)=>base(x*C(a)-y*S(a),x*S(a)+y*C(a),z)
   loft([[.174,.021,.023,0,-.206],[.18,.038,.041,0,-.206],[.197,.041,.037,0,-.208],[.217,.037,.04,0,-.203],[.252,.035,.039,0,-.193],[.292,.044,.04,0,-.193],[.331,.062,.054,0,-.197],[.364,.077,.071,0,-.199],[.388,.078,.068,0,-.195],[.416,.054,.055,0,-.196]],B,26,3)
   for(let k of sides){
    // Brow crest, sockets, muzzle, curled whiskers and toes on the lion feet.
    oval(k*.024,-.249,.333,.019,.01,.014,D,k*.16,-k*.39)
    oval(k*.026,-.255,.333,.01,.009,.008,H)
    sweep([[0,-.264,.345,.006],[k*.023,-.266,.361,.011],[k*.049,-.25,.366,.009],[k*.062,-.239,.344,.004]],B)
    sweep([[k*.008,-.253,.307,.007],[k*.022,-.247,.308,.006],[k*.045,-.234,.326,.005],[k*.053,-.217,.335,.001]],H)
    oval(k*.051,-.224,.376,.024,.02,.034,B,0,-k*.35)
    for(let f=0;f<3;f++)sweep([[k*(.011+.009*f),-.228,.282,.006],[k*(.017+.009*f),-.235,.255,.004],[k*(.004+.008*f),-.238,.231,.001]],A,.006,5,7)
   }
   oval(0,-.253,.318,.018,.014,.013,B)
   for(let f=-3;f<=3;f++)oval(f*.019,-.267+.0027*f*f,.382,.012,.013,.019,f%2?B:H,0,-.074*f,10)
   for(let f=-1;f<=1;f++)oval(f*.018,-.237,.197,.012,.013,.014,B)
  }
  transform=base
  profile([[.354,.001],[.354,.124],[.368,.207],[.391,.262],[.418,.309],[.449,.34],[.477,.354],[.5,.357],[.534,.352],[.557,.339],[.579,.319],[.586,.306],[.593,.311],[.6,.312],[.611,.297],[.619,.295],[.626,.304],[.636,.309],[.708,.307],[.718,.318],[.725,.315],[.733,.339],[.746,.348],[.779,.348],[.792,.34],[.797,.322],[.79,.317],[.767,.315],[.74,.299],[.684,.292],[.682,.001]],B,96)
  for(let [r,h,w,c] of [[.31,.598,.005,H],[.297,.617,.005,A],[.311,.637,.003,H],[.312,.711,.005,H],[.344,.743,.004,H],[.343,.785,.005,B],[.323,.795,.003,H]])rim(r,h,w,c)
  const polar=(t,r,z)=>[r*S(t),-r*C(t),z]
  // Interlocking angular fret cut just proud of the neck.
  for(let i=0;i<28;i++){
   let a=i*tau/28
   const key=[[0,.654],[.045,.646],[.108,.675],[.058,.698],[.015,.68],[.056,.667],[.102,.687],[.146,.703],[.21,.675],[.163,.654],[.13,.667],[.179,.688]]
   for(let [r,c] of [[.308,A],[.311,B]])sweep(key.map(([v,z])=>polar(a+v,r,z)),c,r<.31?.006:.0037,5,16)
  }
  // Raised paired sprays following the bulge. Lines do not float across the curvature.
  const path=(a,t,v,r=.002)=>{
   const h=.504+v
   return polar(a+t,.357-3.22*v*v+r,h)
  }
  for(let i=0;i<8;i++){
   const a=i*tau/8
   for(let k of sides){
    sweep([[.002,-.052],[.092,-.039],[.136,-.006],[.084,.036],[.029,.041],[.006,.007],[.065,-.009],[.084,.008]].map(([t,v])=>path(a,k*t,v,.004)),B,.006,7,17)
    for(let j=0;j<3;j++){
     const t=.139+j*.069
     sweep([[t-.022,-.028],[t+.075,-.017],[t+.069,.008],[t+.013,.032],[t-.027,.02],[t-.021,.001],[t+.016,-.004]].map(([x,v],j)=>[...path(a,x*k,v,.003),[.002,.005,.008,.01,.008,.004,.001][j]]),j===1?A:B,.006,6,10)
    }
    for(let f=0;f<3;f++){
     sweep([[.13,-.03],[.184,-.04],[.22+f*.045,-.034+f*.007]].map(([t,v],j)=>[...path(a,t*k,v),[.002,.005,.001][j]]),H,.004,5,6)
    }
   }
   oval(...path(a,0,0,.006),.021,.012,.019,H,a)
  }
  for(let k of sides){
   // Cast S-profile with flared cloud-shaped finials. Recessed and polished edges.
   const curl=(q,c=B,n=9,off=0)=>sweep(q.map(([x,h,r,d])=>[x*k,off,h,r,d||r]),c,.005,n,q.length*3)
   const arch=[[.289,.47,.024],[.352,.511,.032],[.412,.543,.027],[.449,.601,.025],[.448,.661,.021],[.41,.711,.028],[.388,.751,.036],[.395,.826,.038],[.428,.909,.033],[.478,.962,.038],[.482,1.019,.057],[.455,1.078,.016]]
   curl(arch,B,15)
   curl([[.332,.765,.015],[.37,.748,.029],[.411,.741,.034],[.455,.728,.041],[.481,.705,.007]],B,12)
   for(let sense of sides){
    for(let dx of [-1,1])sweep(arch.map(([x,z,r],j)=>[(x+dx*r*.61)*k,sense*r*.76,z,j===0?.001:.0045]),dx<0?A:H,.004,6,30)
   }
   for(let [x,h,r,sign] of [[.398,.753,.046,1],[.455,.727,.036,-1],[.478,1.019,.063,-1],[.434,1.036,.032,1],[.487,1.074,.032,1],[.52,1.023,.031,1],[.331,.506,.034,-1]]){
    oval(x*k,0,h,r,.041,r,B,0,0,18)
    for(let j of sides){
     const spiral=Array.from({length:24},(_,i)=>{
      const u=i/23,t=sign*(u*7.65+1.05),R=r*(.925-u*.84)
      return [(x+R*C(t))*k,j*(.041*Math.sqrt(1-sq(R/r))+.0018),h+R*S(t),.003+.0031*(1-u)]
     })
     sweep(spiral,A,.004,7,23)
     sweep(spiral.map(([x,y,z,r])=>[x+.004*k,y+.002*j,z+.002,.64*r]),H,.004,6,23)
    }
   }
   curl([[.304,.516,.005],[.35,.535,.014],[.361,.574,.009],[.349,.592,.001]],B)
   curl([[.327,.517,.01],[.374,.528,.019],[.38,.55,.01],[.373,.571,.001]],B)
  }
  if(!closed){
   profile([[.735,.001],[.746,.309],[.768,.314],[.789,.309],[.799,.269],[.806,.21],[.816,.117],[.821,.001]],0xafa491,54,([x,y,z,l],t,v)=>[x,y,z+.002*S(t*18+3*v),.8+.07*C(t*27+v)])
   for(let i=0;i<260;i++){
    const t=i*2.4,r=.303*Math.sqrt(rand()),x=r*C(t),y=r*S(t),z=.822-.033*sq(r/.303)
    oval(x,y,z,.002+rand()*.009,.0029,.0025,i%3?0x958a79:0xc0b59f,t,0,6)
   }
   for(let i=0;i<4;i++){
    const x=.078*i-.091,h=[.973,1.065,1.124,1.113][i],y=.026*S(4*i)
    sweep([[x,y,.782],[x+.011,y,h]],0xca9567,.0025,7,1)
    sweep([[x+.011,y,h],[x+.012,y,h+.018]],0x594939,.00254,7,1)
   }
  }else{
   profile([[.784,.31],[.802,.317],[.817,.299],[.834,.301],[.849,.256],[.867,.262],[.897,.24],[.898,.218],[.881,.19],[.863,.001]],B)
   profile([[1.028,.11],[1.035,.154],[1.043,.149],[1.069,.088],[1.078,.001]],B)
   for(let [r,h] of [[.301,.816],[.264,.863],[.239,.9],[.155,1.036],[.09,1.067]])rim(r,h,.009,H)
   // The gap between the two castings is bridged by pierced scrolls.
   const lid=(a,v)=>polar(a,.241-.044*v-.042*v*v,.898+.138*v)
   for(let i=0;i<12;i++){
    const t=i*tau/12
    sweep(Array.from({length:10},(_,j)=>lid(t,j/9)),B,.009,7,10)
    for(const d of sides){
     const a=t+pi/12
     const leaves=[[0,1.02],[.16,.85],[.226,.618],[.206,.438],[.12,.457],[.144,.59],[.173,.58]]
     const foot=[[.26,.06],[.168,.205],[.057,.15],[.014,.305],[.038,.437],[.091,.352]]
     for(const q of [leaves,foot])sweep(q.map(([x,h])=>lid(a+x*d,h)),B,.009,6,12)
    }
    sweep([lid(t+pi/12,.92),lid(t+pi/12,.644),lid(t+pi/12,.284)],A,.008,6,6)
   }
   // Crouching guardian, head turned toward the front, with a curled tail and a parted mane.
   oval(.026,0,1.138,.093,.058,.062,B,0,-.46,22)
   sweep([[.016,0,1.125,.054],[-.027,0,1.196,.045],[-.042,.002,1.254,.033]],B,.03,14,12)
   for(let k of sides){
    oval(.062,k*.038,1.119,.046,.032,.052,B,0,-.53,16)
    sweep([[.062,.044*k,1.139,.024],[.035,.05*k,1.107,.019],[.067,.049*k,1.077,.014],[.004,.045*k,1.075,.013]],B)
    sweep([[-.024,.035*k,1.18,.021],[-.017,.05*k,1.137,.016],[-.052,.052*k,1.103,.012],[-.061,.052*k,1.072,.014],[-.092,.047*k,1.065,.012]],B,.013,9,14)
    for(let m=-1;m<2;m++)oval(-.089,.047*k+m*.01,1.064,.014,.007,.007,H)
   }
   sweep([[.091,0,1.111,.018],[.149,.005,1.075,.012],[.18,.012,1.108,.009],[.151,.021,1.158,.014],[.213,.017,1.182,.013],[.259,.012,1.197,.001]],B,.014,9,22)
   for(let i=-1;i<2;i++)sweep([[.154,.02,1.154,.012],[.18,.011*i+.02,1.181,.013],[.219,.022*i+.025,1.198+.017*i,.009],[.249,.009*i+.02,1.197+.025*i,.001]],i?B:H)
   transform=(x,y,z)=>base(-.049+x*.944+y*.33,y*.944-x*.33,z)
   oval(0,0,1.262,.062,.051,.057,B,0,0,20)
   oval(0,-.042,1.244,.043,.027,.026,B)
   oval(0,-.069,1.25,.021,.013,.01,A)
   oval(0,-.06,1.231,.032,.012,.007,D)
   oval(0,-.058,1.224,.03,.014,.008,B)
   for(let k of sides){
    oval(.048*k,.002,1.293,.021,.015,.025,H,0,-k*.686)
    oval(k*.026,-.044,1.269,.017,.012,.013,D)
    oval(k*.026,-.053,1.268,.008,.008,.008,H)
    sweep([[0,-.052,1.274,.004],[k*.022,-.054,1.29,.01],[k*.045,-.038,1.287,.011],[k*.062,-.022,1.267,.002]],B)
    sweep([[k*.024,-.061,1.241,.005],[k*.061,-.063,1.241,.004],[k*.078,-.054,1.257,.002]],H)
    for(let i=0;i<5;i++){
     const a=.59*i-.52,x=.055*C(a)*k,y=.049*S(a)
     sweep([[x*.6,y*.7,1.298,.012],[x,y,1.283,.017],[x*1.13,y*1.22,1.247,.016],[x*1.27,y*1.38,1.22,.012],[x*1.4,y*1.4,1.211,.001]],i%2?B:H,.01,7,11)
    }
   }
   for(let i=-2;i<=2;i++)oval(i*.016,0,1.317-.005*i*i,.012,.025,.017,B,0,-.16*i)
   transform=base
  }
 }
 incense(1.13,.59,1,false)
 end()
 begin('Đền · đỉnh trên án và nắp chạm',18,cast)
 incense(3.775,1.8747,.404,true)
 end()

 // Relief on the front pedestal. Stem, cupped petals, incurved cloud tips
 // and the raised veins have separate silhouettes in raking light.
 begin('Đền · sen và mây nổi trên bệ lư',13,cast)
 const pewter=0xb49579,glint=0xd1b18c
 for(const [x,h,r,lean] of [[-.246,.155,.036,-.019],[-.19,.192,.038,.037],[-.085,.214,.041,.023],[.036,.234,.052,-.036],[.122,.282,.025,.032],[.207,.212,.044,.012],[.261,.152,.027,.003]]){
  sweep([[x-lean,.741,.084,.007],[x-lean*.56,.739,h*.7+.026,.004],[x,.74,h,.003]],pewter)
  for(let j=-3;j<=3;j++){
   const rad=r*(1-.068*Math.abs(j)),side=j*.456
   surface(9,7,(u,v)=>{
    const a=(u-.5)*2,b=.37*(1-a*a)
    return [x+rad*(side*v+.36*a*S(pi*v)),.747-rad*(.39+.11*C(pi*j))*(b+.57)*S(pi*v),h+rad*v*(1.31-.33*Math.abs(j)),.7+.38*v+.28*b]
   },j%2?pewter:glint,false)
  }
  const a=x-.022
  for(let j of sides){
   sweep([[a,.738,.087,.002],[a+.014*j,.735,.114,.009],[a+.032*j,.735,.121,.01],[a+.039*j,.74,.119,.001]],pewter)
  }
 }
 for(let [x,z,r,k] of [[-.246,.438,.041,1],[-.279,.373,.024,1],[-.042,.443,.046,1],[.221,.356,.031,-1],[.186,.295,.024,-1],[.048,.302,.044,-1]]){
  for(let j=-1;j<=1;j++){
   const x0=x+r*j*.74,z0=z-.012*Math.abs(j)
   const q=Array.from({length:18},(_,i)=>{
    const a=i*.428,R=r*(1-i/20)*.571
    return [x0+R*C(a)*k,.741,z0+R*S(a),i===17?.001:.005]
   })
   sweep(q,pewter,.004,6,18)
  }
  sweep([[x+r*k*.73,.736,z,.004],[x,.738,z-.026,.007],[x-r*k,.739,z-.031,.004],[x-1.55*r*k,.741,z-.062,.0005]],glint)
 }

 // Set the relief back against a single hammered metal field. Incised veins,
 // scalloped leaf margins and thin curling stems come out of the field.
 surface(75,52,(u,v)=>{
  // The backing plate starts at y=.7525. Keep a small, consistent clearance.
  const grain=Math.sin(u*271.09+v*139.12)*Math.cos(v*178.99-u*201.7)
  const h=.7516+.000071*grain
  return [(u-.5)*.678,h,.049+.48*v,.851+.038*grain]
 },0xb39880,false)
 for(let i=0;i<14;i++){
  let x=-.283+.043*i,z=.109+.021*S(5*i),r=.021+.009*C(i*1.324),tilt=S(i*3.914)*.81
  const leaf=(u,v)=>{
   const t=u*tau,d=r*(.95+.102*C(6*t))*v
   const a=d*S(t),b=d*C(t)
   return [x+a*C(tilt)-b*S(tilt),.739-.0065*v-.002*C(7*t)*v,z+b*C(tilt)+a*S(tilt),.76+.186*C(7*t)]
  }
  surface(24,4,leaf,pewter)
  for(let j=0;j<7;j++){
   sweep([.11,.5,.95].map(d=>leaf(j/7,d).slice(0,3)),glint,.0014,4,4)
  }
  sweep([[x,.748,.066],[x-.013,.738,.081],[x,.739,z]],pewter,.003,6,7)
 }
 for(let i=0;i<4;i++){
  const x=[-.135,-.047,.097,.255][i],z=[.176,.203,.221,.192][i]
  const P=(t,r=0)=>[x+.023*S(t*4)+r,.745+.002*C(t*4),.078+z*t]
  sweep(Array.from({length:11},(_,j)=>P(j/10)),pewter,.0033,6,14)
  for(let k of sides){
   sweep([P(.51),P(.594,k*.017),P(.712,k*.027),P(.755,k*.041)],pewter,.003,6,9)
   const [a,b,h]=P(.754,k*.041)
   oval(a,b,h,.017,.008,.007,glint,0,.364*k)
  }
  oval(...P(1),.012,.007,.019,pewter)
 }
 end()
 // Deep red filigree and leaves on the front altar. Assemble as a single mesh.
 begin('Án thờ · vân lá và chữ Thọ chạm gỗ',16,cast)
 const walnut=0x6a3020,cut=0x3e1e15,rise=0x87482e
 function scrolls(x,h,s,k,dir=1){
  const path=(v,d=0,t=0)=>{
   const a=7.64*v-.485,r=(1-.944*v)*s
   return [x+k*(r*C(a)+d),3.252+t,h+dir*r*S(a)]
  }
  sweep(Array.from({length:19},(_,j)=>[...path(j/18),s*(.12-.08*j/18)]),walnut,.004,5,18)
  for(let i=1;i<8;i++){
   const t=i*.084,A=path(t),b=.25*(1-t)*s,angle=(t*7.64-.485)*(k*dir)
   const a=angle+(k<0?pi:0)
   oval(A[0]+b*.76*C(a),A[1]+.001,A[2]+b*.76*S(a),b*1.35,.009,b*.453,i%2?rise:walnut,0,a+.64,6)
  }
 }
 for(let i=-2;i<=2;i++){
  let x=i*.516
  if(i){
   for(let j of sides)for(let k of sides){
    scrolls(x+j*.081,1.031+.101*k,.078,j,k)
    scrolls(x+j*.147,1.031+.17*k,.032,j,-k)
    sweep([[x,3.251,1.031,.009],[x+j*.069,3.248,1.031+.025*k,.007],[x+j*.112,3.248,1.031+.087*k,.006],[x+j*.157,3.25,1.031+.108*k,.001]],walnut)
   }
   for(let j=0;j<8;j++){
    const a=j*pi/4
    oval(x+.035*C(a),3.242,1.031+.035*S(a),.028,.01,.014,rise,0,a,12)
   }
   oval(x,3.239,1.031,.019,.012,.019,cut)
  }else{
   for(let i of sides)for(let j of sides){
    scrolls(i*.155,1.031+j*.194,.033,i,j)
    sweep([[i*.04,3.252,1.031+j*.221],[i*.127,3.247,1.031+j*.194],[i*.168,3.245,1.031+j*.145],[i*.178,3.25,1.031+j*.116]],walnut,.005)
   }
  }
 }
 for(let j of [1.401,1.495,.757])for(let i=-11;i<=11;i++){
  let x=i*.11
  for(let k of sides)scrolls(x+.024*k,j,.023,k,k)
 }

 end()
 // Common facial landmarks from the frontal and both oblique photographs.
 // The bronze has a lifted chin and short goatee. The stone portrait looks slightly left.
 function portrait(x,y,z,r,stone){
  const skin=stone?0xbac0c4:0x623e30,creases=stone?0x82878b:0x422a20,light=stone?0xb4babd:0x785144
  const hair=stone?0xa5acaf:0x503124,brow=stone?0x92969b:0x47291d
  const yaw=stone?-.127:0,pitch=stone?-.19:-.113
  transform=(a,b,h)=>{
   const d=b*C(pitch)+h*S(pitch)
   return [x+r*(a*C(yaw)-d*S(yaw)),y+r*(a*S(yaw)+d*C(yaw)),z+r*(h*C(pitch)-b*S(pitch))]
  }
  const skull=[[-1,.011,.062,-.396],[-.937,.242,.423,-.164],[-.811,.426,.6,-.053],[-.692,.563,.702,.001],[-.494,.623,.755,.003],[-.295,.703,.786,.003],[-.147,.753,.764,.012],[.045,.766,.763,.031],[.216,.754,.793,.047],[.412,.725,.763,.056],[.626,.662,.674,.067],[.796,.547,.554,.072],[.927,.347,.363,.083],[.986,.171,.187,.086],[1,.006,.006,.086]]
  const profile=h=>{
   let i=1;while(i<skull.length-1&&skull[i][0]<h)i++
   return interp(skull,(i-1+clamp((h-skull[i-1][0])/(skull[i][0]-skull[i-1][0])))/(skull.length-1))
  }
  function face(a,h,section){
   const [,w,d,o]=section||profile(h),b=Math.abs(a),e=Math.sqrt(Math.max(0,1-sq(a/w)))
   const G=(x,y,u,v)=>Math.exp(-sq((b-x)/u)-sq((h-y)/v))
   const shadow=G(.308,.071,.196,.107),cheek=G(.433,-.157,.21,.163)
   const crease=G(.222+(-h-.25)*.627,-.389,.033,.174)
   let f=.143*cheek+.103*G(.277,.261,.233,.085)-.096*shadow+.077*G(.28,.071,.128,.05)
   f+=.129*G(0,.022,.124,.266)+ .178*G(0,-.166,.13,.115)+.115*G(.118,-.214,.078,.067)
   f+=.062*G(0,-.415,.34,.158)+ .148*G(0,-.806,.249,.145)-.042*G(0,-.614,.197,.049)
   f+=.047*G(.106,-.461,.156,.047)+.049*G(0,-.544,.203,.045)-.039*crease-.039*G(.506,-.492,.079,.22)
   const l=1-.28*shadow-.19*crease-.083*G(.387,-.565,.159,.267)-.12*G(0,-.317,.208,.064)
   return [a,o-d*e-f*e,h,l]
  }
  let section
  surface(116,102,(u,v,j,i)=>{
   if(!i)section=profile(v*2-1)
   const [h,w,d,o]=section,a=w*S(tau*u)
   return C(tau*u)>0?face(a,h,section):[a,o-d*C(tau*u),h,.917]
  },skin)
  function stroke(points,c,w){
   sweep(points.map(([a,h,t=w,d=.002])=>{const [X,Y]=face(a,h);return [X,Y-d,h,t]}),c,w,7,points.length*3)
  }
  for(const k of sides){
   // Orbit, inset iris, upper and lower lids, nasolabial fold, nostril.
   const cx=k*.307,cy=face(cx,.059)[1]
   oval(cx,cy+.005,.055,.128,.037,.043,skin,k*.27,.015*k,20)
   oval(cx,cy-.04,.064,.043,.012,.043,brow,k*.26,0,16)
   oval(cx,cy-.052,.064,.018,.007,.026,creases,k*.26,0,12)
   const eye=(offset,arc,w,c,depth)=>stroke(Array.from({length:12},(_,i)=>{
    const v=i/11
    return [k*(.142+.344*v),offset+arc*S(pi*v)+.019*v,.002+w*S(pi*v)**.45,depth*S(pi*v)]
   }),c,w)
   eye(.026,.085,.023,skin,.024);eye(.027,.075,.009,creases,.027)
   eye(.02,-.028,.02,skin,.025);eye(-.021,-.043,.012,light,.004)
   eye(.079,.077,.008,brow,0)
   stroke([[k*.363,-.016,.004],[k*.443,-.043,.009],[k*.566,-.046,.002]],brow,.007)
   stroke([[k*.075,.259,.006],[k*.18,.306,.032],[k*.336,.313,.041],[k*.481,.26,.024],[k*.583,.223,.003]],brow,.023)
   for(let i=0;i<11;i++){
    let a=.12+.032*i,h=.274+.043*S(i*.323)-.005*i
    stroke([[k*a,h-.022,.002,.031],[k*(a+.027),h+.024,.012,.029],[k*(a+.068),h+.037,.001,.014]],hair,.009)
   }
   oval(.107*k,face(.103,-.242)[1]-.004,-.241,.053,.018,.019,creases,.29*k,.33*k)
   stroke([[k*.05,-.231,.011],[k*.097,-.206,.021],[k*.164,-.228,.015],[k*.18,-.264,.003]],skin,.012)
   stroke([[k*.175,-.244,.004],[k*.26,-.32,.018],[k*.375,-.483,.015],[k*.377,-.586,.003]],light,.014)
   // Thin moustache curls from philtrum to corners. Incised ridges follow the face.
   for(let i=0;i<15;i++){
    const t=i/14,a=.013+.273*t,h=-.298-.082*t
    stroke([[k*a,h,.002],[k*(a+.043),h-.051,.017,.012],[k*(a+.058),h-.108-.056*t*t,.004,.01]],i%3?hair:light,.012)
   }
   oval(k*.757,.001,-.191,.142,.104,.259,skin,k*.25,-k*.136,24)
   oval(k*.774,-.087,-.168,.091,.035,.168,creases,k*.28,0,16)
   sweep([[k*.719,-.067,-.045,.017],[k*.773,-.08,.011,.035],[k*.854,-.061,-.05,.032],[k*.862,-.074,-.196,.035],[k*.803,-.1,-.316,.034],[k*.743,-.089,-.351,.007]],light,.026,8,20)
   sweep([[k*.798,-.113,-.066,.009],[k*.749,-.128,-.126,.022],[k*.804,-.118,-.196,.019],[k*.77,-.123,-.241,.004]],skin,.021)
  }
  stroke([[-.275,-.527,.002],[-.173,-.507,.009],[-.05,-.491,.011],[0,-.501,.01],[.061,-.493,.011],[.178,-.506,.009],[.274,-.526,.002]],creases,.011)
  stroke([[-.162,-.539,.003],[0,-.556,.018],[.159,-.537,.002]],light,.013)
  for(let i=-7;i<=7;i++){
   const a=i*.029,l=Math.abs(i/7)
   stroke([[a,-.731-.039*l,.002],[a*.929,-.812,.021,.014],[a*.62,-.918+.046*l,.016,.018],[a*.36,-.97+.072*l,.002]],i%2?brow:hair,.017)
  }
  // Receding hair cap with a continuous hairline rather than a horizontal band.
  const scalp=(t,v)=>{
   const low=-.128+.879*C(t)+.125*C(t*3)
   const h=low+(.999-low)*v,[,w,d,o]=profile(h)
   return [S(t)*(w+.037),o-C(t)*(d+.036),h+.015+.047*v,.83+.14*C(t*14+2*v)]
  }
  surface(66,19,(u,v)=>scalp(tau*u,v),hair)
  for(let i=0;i<66;i++){
   const a=tau*i/66
   sweep(Array.from({length:8},(_,j)=>[...scalp(a+.39*S(a)*j/7,j/7).slice(0,3),j===7?.002:.009]),i%4?hair:brow,.007,4,9)
  }
  transform=identity
 }
 seed=11412
 begin('Đền · tượng bán thân trên án',33,cast)
 const bronze=0x59382b
 loft([[2.328,.286,.166,0,3.944,.65],[2.353,.286,.169,0,3.944],[2.504,.286,.171,0,3.944],[2.61,.246,.163,0,3.944]],bronze,60,1)
 // The lower edge curves down to a central point. The shoulders slope away from the neck.
 // Radius, depth, centre height, shoulder height and shade of each horizontal section.
 const shoulder=[
  [.136,.095,2.463,2.49,.48],[.295,.181,2.452,2.514,.57],
  [.434,.215,2.446,2.586,.65],[.477,.223,2.444,2.615,.82],
  [.483,.225,2.446,2.62,.95],[.487,.226,2.452,2.623,.99],
  [.494,.225,2.503,2.641,1],[.501,.218,2.563,2.659,1],
  [.505,.205,2.62,2.677,1],[.505,.2,2.643,2.684,1],
  [.501,.196,2.658,2.689,1],[.477,.19,2.68,2.693,1],
  [.391,.18,2.713,2.71,1],[.276,.161,2.737,2.739,1],
  [.144,.137,2.758,2.76,.94],[.101,.095,2.756,2.759,.87]
 ]
 surface(96,30,(u,v)=>{
  const [a,b,z,h,l]=interp(shoulder,v),s=S(tau*u),c=C(tau*u)
  return [a*s,3.94-b*c,z+(h-z)*s*s,l*(1-.06*sq(s))]
 },bronze)
 loft([[2.723,.126,.125,0,3.94],[2.789,.119,.125,0,3.94],[2.862,.111,.128,0,3.944],[2.927,.119,.137,0,3.945],[3.107,.144,.129,0,3.956]],bronze,54,4,([x,y,z,l],t,v)=>[x,y+.006*C(6*t+3*v),z,l*(.93+.067*S(t*5))])
 revolve(0,3.94,[[2.729,.143],[2.747,.143],[2.822,.134],[2.829,.132],[2.826,.11]],bronze)
 band(0,3.94,2.824,.134,.134,.004,0x664334)
 for(let k of sides)sweep([[0,3.795,2.75],[k*.006,3.797,2.796],[k*.012,3.803,2.822]],bronze,.005)
 portrait(0,3.906,3.135,.259,false)
 // Recess the plinth behind the candlesticks, keeping its foot on the upper cap.
 end(.166)

 // Side profile traced against the left crane in cube 11_2. +x points toward the altar.
 // Brushed silver-bronze on the cranes in 11_2. Vertical doorway reflections
 // follow the normal and view vector, finer scratches disappear at distance.
 const bird=cast.clone()
 bird.name='Hạc và rùa · đồng hun đánh bóng'
 bird.roughness=.231;bird.metalness=.71
 bird.customProgramCacheKey=()=> 'birds19'
 bird.onBeforeCompile=shader=>{
  cast.onBeforeCompile(shader)
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   float pano19=.39+.54*sky+.26*max(0.,R.y);
   float stripe19=pow(max(0.,1.-abs(R.x+.496)),16.)+
      .67*pow(max(0.,1.-abs(R.x-.531)),23.)+.64*pow(max(0.,1.-abs(R.z-.382)),23.);
   float slit19=pow(max(0.,1.-abs(R.y-.24)),12.);
   float key19=pow(max(0.,dot(R,normalize(vec3(-.41,.75,.515)))),22.);
   vec3 warmth19=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.3,.54,.16))),.27);
   float wear19=.5+.135*cloud+.105*mid+.105*fine;
   vec3 cast19=warmth19*(pano19+1.18*stripe19+.73*slit19)*(.73+wear19*.38)+
      vec3(.984,.973,.944)*(.139*stripe19+.042*slit19+.55*key19+.08*pow(edge,3.))*(.6+wear19*.68);
   outgoingLight=mix(outgoingLight,cast19,.86*smoothstep(.012,.104,diffuseColor.g));
   #include <opaque_fragment>`)
 }
 begin('Đền · đôi hạc đứng trên lưng rùa',24,bird)
 for(const k of sides){
  transform=(x,y,z)=>[k*(2.013-x),1.797-k*y,z]
  const c=0x907d6b,L=0xa08d7a,M=0x756453,D=0x4c4037
  const shell=(u,v)=>.068+.139*Math.sqrt(Math.max(.001,1-sq(u/.284)-sq(v/.206)))
  oval(0,0,.073,.274,.201,.048,D,0,0,36)
  surface(56,14,(u,v)=>{
   const a=u*tau,q=.006+v*1.56
   return [.284*C(q)*S(a),-.206*C(q)*C(a),.068+.139*S(q),.81+.19*v]
  },c)
  band(0,0,.069,.284,.206,.006,L,56)
  const mark=(t,v)=>[.284*S(t)*C(v),-.206*C(t)*C(v),.069+.139*S(v)]
  for(let j=0;j<24;j++){
   const a=j*tau/24
   sweep([[0,.056],[.005,.296],[.232,.296],[.232,.109],[.087,.109],[.087,.21],[.156,.21]].map(([t,v])=>mark(a+t,v)),D,.0026,5,14)
   const t=a+.006
   if(j%3===0)sweep([mark(t,.37),mark(t+.19,.562),mark(t+.27,.754),mark(t+.54,.94),mark(t+.785,.755),mark(t+.97,.51)],L,.0037,5)
  }
  for(let i of sides){
   for(let j of sides){
    sweep([[i*.133,j*.121,.063,.05],[i*.173,j*.171,.054,.04],[i*.196,j*.204,.029,.042]],c,.036,10,8)
    for(let l=-1;l<2;l++)oval(i*.201+l*.021,j*.219,.021,.013,.036,.016,L,-j*l*.24,0,10)
   }
  }
  sweep([[.169,0,.068,.061],[.25,0,.076,.054],[.308,0,.101,.041],[.357,0,.153,.043]],c,.046,16,15)
  oval(.369,0,.162,.068,.045,.044,c,0,.56,20)
  for(let j of sides){
   oval(.38,j*.041,.174,.01,.006,.009,D)
   sweep([[.352,j*.042,.137],[.38,j*.045,.148],[.411,j*.024,.171],[.423,0,.178]],D,.0025)
   for(let i=0;i<3;i++)sweep([[.267+i*.017,j*.033,.115+i*.012],[.272+i*.017,j*.05,.092+i*.012],[.292+i*.017,j*.038,.071+i*.012]],L,.004)
   const y=.069*j,x=-.011+.019*j
   const h=shell(x,y)
   loft([[h-.016,.045,.042,x,y],[h+.007,.038,.04,x,y],[.264,.028,.029,x,y],[.574,.029,.029,x-.004,y],[.743,.035,.033,x-.004,y],[.783,.045,.042,x-.004,y],[.847,.047,.045,x-.005,y],[1.019,.064,.058,x-.013,y],[1.132,.06,.05,x,y]],c,18,2)
   // Tapered greaves, crescent incisions and overlapping thigh vanes.
   for(let i=0;i<9;i++){
    const z=.262+i*.054,r=.028+.006*sq(i/9)
    const arc=t=>[x-.004+(r+.001)*S(t),y-(r+.001)*C(t),z+.012*(.5-.5*C(2*t))]
    const q=Array.from({length:25},(_,i)=>arc(i*pi/12))
    sweep(q,D,.00155,5,24)
    sweep(q.map(([u,v,h])=>[u,v,h+.0025]),L,.0014,5,24)
   }
   for(let f=0;f<3;f++){
    const q=Array.from({length:15},(_,i)=>{
     const a=(i/14-.5)*2.6,z=.693+f*.012+.009*C(a*3.4),r=.034+.003*f
     return [x-.004+r*C(a),y+r*S(a),z]
    })
    sweep(q,L,.0028,6,14)
   }
   for(let row=0;row<3;row++)for(let i=0;i<7;i++){
    const a=(i+.34*(row%2))*tau/7,h=.749+row*.078
    const vane=(v,b=0)=>{
     const r=.034+row*.006+.011*v+.005*S(v*pi)
     return [x-.005+r*C(a+b),y+r*S(a+b),h+.094*v]
    }
    surface(5,5,(u,v)=>{
     const t=(2*u-1)*.445*(.25+.75*Math.pow(v,.31))
     const [X,Y,H]=vane(v,t)
     return [X+.004*C(a)*S(u*pi),Y+.004*S(a)*S(u*pi),H+.012*(1-S(u*pi))*(1-v),.72+.28*S(u*pi)]
    },i%3?c:L,false)
    sweep([vane(.89,-.42),vane(.19,-.29),vane(.014),vane(.19,.29),vane(.89,.42)],M,.0015,5,8)
   }
   for(let i=0;i<3;i++){
    const X=x+.159-Math.abs(i-1)*.023,Y=y+(i-1)*.052
    const foot=t=>[x+(X-x)*t,y+(Y-y)*t,shell(x+(X-x)*t,y+(Y-y)*t)]
    sweep([0,.32,.55,.84,1,1.1].map((t,j)=>{
     const [a,b,h]=foot(t)
     return [a,b,h+[.017,.012,.012,.009,.004,0][j],[.018,.013,.012,.01,.007,.0006][j]]
    }),M,.01,9,14)
    for(let t of [.42,.52,.73,.79]){let [a,b,h]=foot(t);oval(a,b,h+.013,.005,.013,.011,L,0,0,8)}
   }
   for(let b=-1;b<=1;b++)sweep([[-.043,y+b*.025,.827,.018],[-.026,y+b*.033,.774,.02],[-.002,y+b*.023,.723,.001]],M,.013)
  }
  // Curved breast and neck with no gaps at the bends.
  oval(-.016,0,1.074,.208,.119,.117,c,0,.34,28)
  sweep([[.018,0,1.024,.091,.098],[.103,0,1.131,.107,.102],[.119,0,1.225,.078,.079],[.088,0,1.368,.051,.057],[.073,0,1.471,.045,.049],[.091,0,1.568,.044,.049],[.153,0,1.649,.062,.059],[.191,0,1.669,.052,.05]],c,.052,24,37)
  for(let i=-2;i<=2;i++){
   const y=.023*i
   sweep([[-.11,y,1.101,.052,.029],[-.218,y,1.021,.037,.023],[-.289,y,.913+.007*i,.026,.016],[-.375+.013*Math.abs(i),y,.85+.012*i,.004,.009]],M,.01,9,13)
  }
  for(let j of sides){
   oval(-.048,j*.081,1.098,.174,.052,.09,c,0,.356,22)
   for(let row=0;row<5;row++)for(let i=0;i<4;i++){
    const a=-.174+i*.058+.009*row,h=1.001+.022*i+.026*row
    const b=j*(.089+.039*S((i+.6)*.664)*S((row+.6)*.63))
    sweep([[a+.067,b-j*.008,h+.037,.003,.004],[a+.021,b,h+.014,.021,.013],[a-.022,b,h-.002,.016,.01],[a-.054,b-j*.009,h-.009,.001,.003]],(i+row)%3?c:L,.01,7,7)
   }
   for(let i=0;i<5;i++){
    const y=j*(.045-i*.003)
    sweep([[.087,y,1.336,.004],[.061,y,1.455,.005],[.076,y,1.563,.005],[.109,y,1.611,.002]].map(([x,y,z,r])=>[x+i*.011,y-j*.002*Math.abs(i-2),z,r]),i%2?M:L,.004,5,12)
   }
  }
  for(let i=0;i<7;i++){
   const h=1.234+.054*i,x=.038-.022*S(.53*i)
   sweep([[x+.049,0,h+.048,.019,.022],[x-.008,0,h,.016,.016],[x-.085+ .02*(i%2),0,h-.014,.001,.002]],M,.01,7,7)
  }
  // Engraved rows follow the radius of the breast instead of hanging as loose scales.
  for(let row=0;row<4;row++)for(let f=-3;f<=3;f++){
   const a=f*.39+.175*(row%2)
   const plate=(u,v)=>{
    const h=1.045+row*.048+.058*v
    const x=.103+Math.min(.014,(h-1.134)*.16)
    const t=a+.217*u*(.57+.43*v)
    const r=.116-.035*Math.pow((h-1.135)/.116,2)+.003*C(3.12*u)
    return [x+r*C(t),.958*r*S(t),h+.019*u*u*(1-v)]
   }
   surface(6,4,(u,v)=>[...plate(u*2-1,v),.78+.21*S(pi*u)+.061*v],c,false)
   sweep([plate(-1,.99),plate(-1,.24),plate(-.68,.038),plate(0,0),plate(.68,.038),plate(1,.24),plate(1,.99)],M,.0018,5,10)
   sweep([plate(0,.15),plate(0,.72),plate(0,.982)],L,.0012,4,4)
  }
  oval(.179,0,1.651,.087,.062,.059,c,0,.147,24)
  // Separate open mandibles, sweeping backward horn, crest and eye rims.
  sweep([[.207,0,1.659,.031,.042],[.274,0,1.659,.021,.031],[.364,0,1.642,.016,.02],[.452,0,1.597,.001,.002]],L,.018,14,20)
  sweep([[.204,0,1.623,.018,.029],[.288,0,1.622,.011,.024],[.389,0,1.595,.009,.014],[.433,0,1.572,.001,.001]],M,.014,12,16)
  sweep([[.149,0,1.657,.036],[.099,0,1.678,.026],[.088,0,1.722,.019],[.117,0,1.778,.011],[.114,0,1.821,.001]],D,.018,10,19)
  for(let j of sides){
   // Eye socket, split eyelid, cheek ridges and incised return into the beak.
   oval(.19,j*.056,1.674,.027,.011,.016,M,0,.158,20)
   oval(.191,j*.063,1.674,.018,.008,.011,0xf4f3e5,0,.184,18)
   oval(.194,j*.071,1.674,.005,.003,.006,0x251f19,0,0,12)
   oval(.195,j*.074,1.677,.0016,.001,.0016,0xf4f0db)
   sweep([[.142,j*.052,1.675,.002],[.173,j*.067,1.7,.006],[.213,j*.063,1.694,.006],[.234,j*.048,1.677,.001]],L,.005,7,13)
   sweep([[.151,j*.051,1.67,.002],[.185,j*.067,1.661,.004],[.203,j*.065,1.663,.003],[.22,j*.058,1.67,.001]],M,.004,7,12)
   for(let i=0;i<4;i++){
    const u=.147+.023*i
    const p=[[u+.01,j*.051,1.672,.002],[u,j*.063,1.653,.008],[u+.005,j*.061,1.639,.009],[u+.022,j*.049,1.63+.003*i,.006],[u+.03,j*.035,1.627+.004*i,.001]]
    sweep(p,i%2?L:c,.005,7,11)
    sweep(p.map(([x,y,z])=>[x-.006,y,z]),D,.0018,5,10)
   }
   sweep([[.234,j*.032,1.654],[.259,j*.026,1.649],[.3,j*.016,1.646]],D,.0025,6,7)
   for(let i=0;i<3;i++){
    const z=1.535+.025*i
    sweep([[.128,j*.002,z+.035,.014],[.101,j*.032,z+.017,.019],[.068,j*.045,z+.011,.015],[.047,j*.028,z-.004,.002]],i%2?L:M,.01,7,9)
   }
  }
  for(let i=0;i<4;i++){
   let x=.159+ .025*i
   sweep([[x,0,1.684,.022,.018],[x-.011,0,1.71,.012],[x-.04+.011*i,0,1.737,.001]],M,.011)
  }
 }
 end()

 const plaza=[56.575,26.718,.628]
 begin('Quảng trường · bệ đá và tượng Cụ',82,granite,2,plaza,-pi/2)
 const g=0xbec3c6,F=0xaab0b4,gr=0x93999b
 const chipped=([x,y,z,l],t,v)=>{
  const b=.063*S(t*7+3*v)+.046*C(t*13-5*v)+.03*C(23*t+v*9)
  return [x*(1+b),y*(1+b),z+.019*S(t*7)*(1-v),l*(.93+b)]
 }
 // Integrated natural rock mass behind the squared inscription block, black slab kept.
 loft([[-.003,.542,.402,0,.04],[.09,.571,.421,.023,.043],[.32,.558,.397,.015,.058],[.422,.504,.364,.016,.117],[.666,.462,.33,-.02,.138],[.814,.499,.32,.013,.155],[.887,.457,.298,.024,.197],[1.06,.492,.24,.016,.212],[1.296,.387,.168,.024,.218],[1.47,.16,.128,.028,.175],[1.518,.004,.005,.03,.142]],gr,44,3,chipped)
 for(let i of sides){
  loft([[-.003,.115,.225,i*.407,-.169],[.116,.136,.198,i*.444,-.198],[.262,.109,.147,i*.416,-.19],[.491,.084,.111,i*.401,-.109],[.551,.011,.007,i*.391,-.041]],gr,21,2,chipped)
 }
 box(0,-.02,.443,.716,.705,.891,0xb4b9bc,granite,.011)
 box(0,0,.93,.746,.764,.084,g,granite,.009)
 box(0,-.391,.724,.55,.038,.277,0xb08956,gold,.006)
 sign([['CỤ PHÓ BẢNG',.222,.147],['NGUYỄN SINH SẮC',.516,.237],['( 1862 - 1929 )',.802,.13]],0,-.411,.724,.527,.251)
 for(let i of sides)for(let j of sides)oval(.253*i,-.413,.724+j*.115,.005,.003,.005,0x5f4829)
 loft([[-.005,.433,.064,-.016,-.362],[.082,.435,.072,-.018,-.372],[.175,.362,.082,.041,-.359],[.242,.229,.067,.152,-.376],[.34,.151,.053,.233,-.363],[.423,.059,.025,.301,-.355],[.451,.001,.001,.304,-.354]],gr,31,2,chipped)
 for(let i of sides){
  // Shoe, sole and overlapping folds at the ankle.
  oval(.141*i,-.109,1.028,.098,.166,.068,g,0,0,26)
  oval(.141*i,-.101,.991,.104,.176,.024,F,0,0,24)
  loft([[1.008,.126,.12,.131*i,-.018,.79],[1.066,.128,.139,.131*i,-.029],[1.162,.123,.145,.127*i,-.007],[1.224,.127,.12,.129*i,-.01],[1.41,.117,.118,.124*i,-.018],[1.653,.113,.119,.119*i,-.008]],g,40,5,([x,y,z,l],t,v)=>{
   const a=.012*S(7*t+2*v)+.006*C(11*t+v)
   return [x+a*S(t),y-a*C(t),z+(.047*C(t+1.11)+.046*C(t*2))*(1-v)**3,l*(.89+6*a)]
  })
  for(let h of [1.064,1.133])sweep([[.024*i,-.114,h+.008,.003],[.084*i,-.157,h+.041,.014],[.177*i,-.15,h+.052,.016],[.244*i,-.091,h+.106,.002]],g,.009,8,13)
 }
 // Map the actual wind-swept hem, oblique fabric ridges and their recessed valleys.
 loft([[1.475,.211,.133,.018,0,.76],[1.489,.23,.168,.006,0],[1.542,.276,.189,-.036,0],[1.627,.287,.187,-.043,0],[1.804,.243,.182,-.012,0],[1.987,.213,.177,.009,0],[2.181,.213,.181,.005,0],[2.361,.219,.191,.003,0],[2.54,.227,.187,0,0],[2.665,.243,.175,.001,.008],[2.716,.204,.143,.006,.01],[2.793,.087,.107,0,0]],g,82,5,([x,y,z,l],t,v)=>{
  const a=2.22*t-5.22*(z-1.44)+1.35*sq(z-1.44)
  const fold=.021*S(4*a)+.008*C(8*a+.3)+.006*S(13*t-4*v)
  const b=fold*(1-.66*v)*(.6+.4*C(t))
  return [x+b*S(t),y-b*C(t),z+.054*(.4-S(t))*(1-v)**4,l*(.918+8*b)]
 })
 loft([[2.716,.076,.091],[2.759,.08,.087],[2.848,.077,.083,0,-.018],[2.904,.079,.077,0,-.018]],F)
 loft([[2.704,.119,.127],[2.79,.097,.115],[2.825,.093,.104],[2.827,.08,.081]],F,32,1)
 sweep([[-.198,-.089,2.619,.002],[-.117,-.158,2.658,.006],[.015,-.163,2.69,.006],[.098,-.103,2.786,.005],[.088,-.051,2.821,.002]],F)
 portrait(-.009,-.029,2.951,.154,true)
 for(let k of sides){
  const h=k>0?2.411:2.313
  sweep([[k*.128,0,2.695,.069,.094],[k*.195,0,2.627,.085,.123],[k*.24,.001,2.497,.081,.115],[k*.274,-.025,h,.087,.109],[k*.241,-.109,h-.031,.086,.105],[k*.205,-.204,k>0?h+.024:h-.076,.068,.071]],g,.065,26,22)
  for(let i=-1;i<2;i++){
   sweep([[k*(.151+i*.018),-.05,2.696,.002],[k*(.22+i*.031),-.101,2.519,.008],[k*(.243+i*.035),-.13,h+.017,.012],[k*(.215+i*.039),-.179,h-.024,.002]],F,.006,7)
  }
 }
 // Bag draped over the left shoulder. Fingers close around the strap and the bowl rim.
 loft([[2.138,.01,.01,.226,-.134],[2.16,.061,.064,.232,-.142],[2.221,.084,.092,.231,-.154],[2.334,.068,.083,.217,-.164],[2.409,.048,.065,.207,-.162]],F,34,3,([x,y,z,l],t)=>[x,y+.006*S(7*t+4*z),z,l*(.94+.085*S(7*t+4*z))])
 sweep([[.137,.112,2.666,.035],[.156,.027,2.731,.034],[.163,-.102,2.685,.037],[.194,-.183,2.556,.04],[.209,-.213,2.346,.043]],F,.033,14,17,[1,0,0])
 oval(.159,-.082,2.716,.061,.036,.025,F,-.413,.236)
 oval(.247,-.221,2.426,.057,.048,.061,g)
 for(let i=0;i<4;i++){
  const h=2.397+i*.027
  sweep([[.26,-.23,h-.026,.017],[.243,-.263,h-.004,.016],[.196,-.278,h+.004,.015],[.157+i*.002,-.266,h+.009,.013],[.151+i*.002,-.256,h+.01,.004]],g,.014,9,13)
 }
 oval(-.163,-.245,2.178,.085,.075,.05,g)
 const dish=(x,y,z)=>[x-.153,y-.268,z+2.235-.20*x+.287*y]
 transform=dish
 revolve(0,0,[[-.057,.001],[-.057,.067],[-.049,.084],[-.017,.114],[.035,.136],[.042,.136],[.044,.124],[.026,.119],[-.026,.069],[-.038,.001]],g,42)
 band(0,0,.038,.132,.132,.004,g)
 for(let i=0;i<6;i++)oval(.061*C(i*tau/6),.064*S(i*tau/6),-.011,.029,.029,.035,F)
 transform=identity
 for(let i=0;i<4;i++){
  let x=-.214+.028*i
  sweep([[x-.026,-.262,2.163,.015],[x,-.32,2.161,.017],[x+.01,-.35,2.196,.014],[x+.013,-.354,2.215,.004]],g,.016,9,14)
 }
 sweep([[.359,-.061,.75,.024],[.359,-.052,1.103,.019],[.354,-.05,1.213,.015]],F)
 for(let j=0;j<7;j++)oval(.354+.027*S(j*tau/7),-.05+.027*C(j*tau/7),1.225,.026,.03,.065,F,0,.2*S(j*tau/7))
 end()

 // Face 12_2. The seams in the lotus bowl align with the flutes in the stem.
 begin('Sân trước · đài sen bằng đá',74,granite,2,[-30.4775,104.725,.046])
 const rim=0xb8bcbd,petal=0xa5aaab
 revolve(0,0,[[.001,.001],[.001,.891],[.006,.906],[.058,.906],[.069,.895],[.071,.604],[.083,.6],[.213,.6],[.227,.59],[.227,.007]],rim,88,1,([x,y,z,l])=>[x,y,z,z>.079?.61:1])
 revolve(0,0,[[.226,.305],[.234,.309],[.316,.309],[.33,.296],[.332,.181],[.359,.222],[.404,.236],[.44,.225],[.484,.169],[.556,.162],[.705,.167],[.864,.184],[.935,.195],[.97,.184]],petal,60,2)
 for(let i=0;i<5;i++){
  const a=tau*(i+.5)/5
  transform=(x,y,z)=>[x*C(a)-y*S(a),x*S(a)+y*C(a),z]
  loft([[.425,.024,.02,0,-.155],[.474,.081,.055,0,-.16],[.579,.107,.068,0,-.151],[.738,.095,.06,0,-.135],[.85,.126,.071,0,-.152],[.913,.143,.073,0,-.173],[.951,.118,.078,0,-.181],[.985,.026,.034,0,-.148]],rim,28,3,([x,y,z,l],t,v)=>[x,y-.005*C(t*5+v*3),z,l*(.91+.08*C(t*5+v*3))])
 }
 transform=identity
 revolve(0,0,[[.928,.067],[.938,.164],[.97,.24],[1.04,.332],[1.136,.419],[1.213,.465],[1.248,.487],[1.253,.512],[1.275,.517],[1.282,.497],[1.283,.344],[1.238,.32],[1.18,.297]],petal,132,2,([x,y,z,l],t,v)=>{
  let d=S(pi*clamp(v*1.65)),q=(.5+.5*C(18*t+3*v))**.5
  return [x+.033*d*S(t)*q,y-.033*d*C(t)*q,z,l*(.78+.22*q)]
 })
 oval(0,0,1.229,.347,.347,.249,0xd5d8da,0,0,42)
 for(let i=0;i<4;i++){
  const a=i*pi/2+.48
  sweep(Array.from({length:10},(_,j)=>{
   const v=j*pi/9,d=.135*C(v),r=.349-.032*Math.abs(C(v))
   return [S(a)*r+C(a)*d,-C(a)*r+S(a)*d,1.246+.067*S(v),.017]
  }),0x595957,.017,10,18)
 }
 end()

 // 12_0. Small dragon-handled bronze and gilded altar censer share the casting motif.
 const grave=[-30.4775,115.077,.946]
 function censer(small){
  const a=small?0xb48a3e:0x52483f,b=small?0xf2cf78:0xb19a72,d=small?0x875728:0x4a4843
  const turn=(P,c=a,n=54,k=1)=>revolve(0,0,P,c,n,k)
  turn([[0,.153],[.004,.164],[.022,.176],[.033,.177],[.041,.17],[.052,.174],[.064,.172],[.068,.165],[.077,.173],[.101,.173],[.109,.17],[.113,.162],[.115,.081],[.119,.08],[.12,.002]],d,60)
  for(let i=0;i<4;i++){
   let t=(i+.5)*pi/2
   oval(.143*S(t),.143*C(t),.028,.039,.039,.031,d)
  }
  for(let i=0;i<3;i++){
   const t=i*tau/3,x=.111*S(t),y=-.111*C(t)
   loft([[.114,.018,.019,x,y],[.127,.029,.028,x,y],[.152,.022,.022,x,y],[.172,.021,.021,x,y],[.227,.051,.051,x,y],[.261,.062,.052,x,y],[.298,.044,.041,x,y]],a,21,2)
   for(let j of sides){
    oval(x+.044*S(t+j*.46),y-.044*C(t+j*.46),.213,.01,.01,.008,d)
    sweep([[x+.045*S(t),y-.045*C(t),.214],[x+.056*S(t+j*.31),y-.056*C(t+j*.31),.23],[x+.049*S(t+j*.7),y-.049*C(t+j*.7),.224]],a,.007)
   }
   oval(x+.043*S(t),y-.043*C(t),.196,.014,.014,.02,a)
  }
  turn([[.205,.002],[.207,.058],[.217,.122],[.234,.153],[.256,.18],[.283,.197],[.315,.205],[.34,.203],[.355,.197],[.376,.174],[.383,.161],[.401,.154],[.426,.156],[.451,.172],[.458,.176],[.472,.176],[.476,.166],[.475,.152],[.456,.149],[.423,.146],[.419,.004]],a,88,2)
  for(let [h,r] of [[.068,.171],[.104,.173],[.381,.175],[.397,.16],[.45,.174],[.473,.175]])band(0,0,h,r,r,.003,small?b:a,60)
  const polar=(t,r,h)=>[S(t)*r,-C(t)*r,h]
  for(let j=0;j<14;j++){
   const t=j*tau/14
   oval(...polar(t,.194,.315),.047,.015,.043,a,t,0,16)
   const mark=(x,z)=>polar(t+.194*x,.212-.008*x*x-.003*z*z,.315+z*.037)
   for(let k of sides)for(let i of sides){
    sweep([[0,.24],[.38,.24],[.51,.65],[.74,.77],[.81,.41],[.68,.26]].map(([x,z])=>mark(k*x,i*z)),b,.0026,5,9)
    sweep([[.115,.28],[.13,.62],[.208,.846]].map(([x,z])=>mark(k*x,i*z)),b,.0026,5,6)
   }
   sweep([mark(-.368,0),mark(0,0),mark(.368,0)],b,.003,5,4)
   for(let k of sides){
    sweep([mark(k*.432,.301),mark(k*.489,.067),mark(k*.48,-.246)],b,.0024,5,6)
    sweep([mark(k*.087,.246),mark(k*.041,.558),mark(k*.12,.639)],b,.002,5,5)
    if(!small)sweep([mark(k*.653,.73),mark(k*.869,.598),mark(k*.916,0),mark(k*.841,-.554),mark(k*.743,-.753)],d,.0026,5,8)
   }
  }
  for(let i=0;i<68;i++){
   let t=i*tau/68
   for(let [r,h] of [[.174,.09],[.177,.464]]){
    sweep([[-.042,0],[-.003,.007],[.041,0],[.016,-.004],[0,0]].map(([a,z])=>polar(t+a,r,h+z)),b,.00142,4,7)
   }
  }
  // Horn, jaw, eye sockets, swept mane, claws. Each side is a continuous S-curve.
  for(let k of sides){
   const P=(x,z,r=.012,y=0)=>[k*x,y,z,r]
   const curl=(pts,c=d,n=8)=>sweep(pts.map(a=>P(...a)),c,.005,n,pts.length*3)
   curl([[.179,.291,.012],[.238,.307,.024],[.248,.34,.022],[.232,.384,.016],[.274,.428,.021],[.274,.462,.023],[.252,.473,.021],[.217,.457,.018],[.173,.432,.011]],d,13)
   curl([[.169,.413,.016],[.204,.444,.026],[.216,.471,.022],[.207,.516,.024],[.173,.529,.019],[.155,.524,.006]],a,12)
   curl([[.161,.502,.004],[.183,.508,.01],[.212,.501,.012],[.23,.491,.009]],d)
   for(let j of sides){
    oval(k*.191,j*.022,.527,.011,.009,.011,d)
    oval(k*.19,j*.029,.528,.004,.003,.004,b)
    curl([[.17,.53,.003,j*.016],[.192,.545,.01,j*.02],[.21,.558,.004,j*.017],[.218,.58,.0007,j*.018]],d)
    curl([[.166,.517,.003,j*.014],[.184,.519,.003,j*.027],[.209,.515,.005,j*.022],[.235,.49,.001,j*.012]],a)
   }
   for(let i=0;i<5;i++){
    const h=.546-i*.012
    curl([[.207,h-.008,.009],[.231,h,.009],[.253+.008*S(i),h-.018,.006],[.285+.019*S(i),h-.029-i*.006,.0005]],d)
   }
   for(let i=0;i<9;i++){
    const q=i*.291-.63,x=.25+.028*C(q),z=.425+.048*S(q)
    curl([[x-.004,z,.007],[x+.019*C(q),z+.014*S(q),.008],[x+.031*C(q),z+.028*S(q)-.012,.0004]],d,6)
   }
   curl([[.223,.378,.012],[.251,.336,.018],[.241,.294,.014],[.249,.266,.011]],d)
   for(let i=-3;i<=3;i++){
    const x=.246+i*.0145
    curl([[.246,.277,.007],[x,.253+.003*i,.006],[x-.003,.229,.004],[x+.006,.187+.011*Math.abs(i),.0004]],d,6)
   }
  }
  if(small){
   turn([[.471,.161],[.493,.172],[.505,.151],[.53,.141],[.558,.113],[.579,.054],[.58,.004]],a,54,2)
   band(0,0,.495,.167,.167,.006,b)
   oval(0,0,.612,.064,.042,.038,a)
   oval(-.039,0,.655,.036,.034,.041,a)
   sweep([[.035,0,.603,.012],[.073,0,.621,.009],[.085,0,.67,.004]],a)
  }else{
   turn([[.426,.149],[.453,.151],[.457,.144],[.458,.002]],0x997458)
   for(let i=0;i<238;i++){
    const r=.149*Math.sqrt(rand()),t=rand()*tau
    oval(r*S(t),r*C(t),.459,.006,.004,.003,i%3?0xb49a81:0x6d543f,t,0,6)
   }
   for(let i=0;i<375;i++){
    const r=.143*Math.sqrt(rand()),t=rand()*tau,X=r*S(t),Y=r*C(t)
    const h=i<2?.386:i<31?.114+rand()*.147:.009+.102*rand()
    const A=[X,Y,.456],B=[X*(1+h*.58)+.009*(rand()-.5),Y*(1+h*.58),.456+h]
    const M=A.map((v,j)=>v+(B[j]-v)*Math.min(1,.116/h))
    sweep([A,M],i%4?0xad2519:0x651e14,.0021,5,1)
    if(h>.116){
     sweep([M,B],0xb47d4c,.002,5,1)
     sweep([B,[B[0]+.002,B[1]-.001,B[2]+.013]],0xb5ada1,.0025,5,1)
    }
   }
  }
 }
 begin('Mộ · lư đồng chạm rồng và khảm chữ',26,cast,2,grave)
 censer(false)
 end()

 // The independent Blender transforms put the actual stone tabletop .886 m above this floor.
 begin('Dưới vòm · đỉnh nhỏ, chén và đôi đèn',24,cast,2,grave)
 transform=(x,y,z)=>[.441*x,4.411+.441*y,.888+.564*z]
 censer(true)
 transform=identity
 for(let k of sides){
  const X=k*.497,y=4.449,c=0xc79547
  revolve(X,y,[[.887,.001],[.887,.081],[.9,.082],[.914,.066],[.918,.061],[.943,.053],[.948,.046],[.959,.051],[.976,.032],[1.02,.021],[1.05,.032],[1.064,.021],[1.086,.019],[1.099,.031],[1.103,.089],[1.116,.089],[1.117,.026],[1.136,.024],[1.147,.035],[1.159,.03],[1.177,.034],[1.192,.036],[1.202,.041],[1.21,.04],[1.211,.002]],c,36,2)
  for(let [h,r] of [[.901,.081],[.941,.053],[.956,.05],[1.045,.032],[1.114,.089],[1.177,.034],[1.204,.04]])band(X,y,h,r,r,.0028,0xe7bd65)
  revolve(X,y,[[1.211,.02],[1.215,.022],[1.45,.022],[1.464,.018],[1.467,.002]],0xbf3622,34)
  sweep([[X,y,1.465],[X+.002,y,1.482]],0x412f23,.002,5,1)
  contact(X,y,.889,.245,.217)
  const x=2.826*k
  // Turned foot and scalloped mouth, in one section with the inside wall.
  for(let j=0;j<5;j++){
   const a=tau*j/5
   oval(x+.203*S(a),4.387+.205*C(a),.044,.075,.067,.046,0x301611,0,0,18)
  }
  revolve(x,4.387,[[.044,.19],[.055,.256],[.074,.279],[.09,.281],[.101,.227],[.136,.229],[.177,.27],[.219,.276],[.249,.263],[.265,.219],[.28,.224],[.299,.233],[.309,.198]],0x3d1b17,52,2)
  revolve(x,4.387,[[.296,.168],[.306,.211],[.322,.212],[.338,.162],[.363,.162],[.471,.219],[.614,.25],[.874,.277],[1.01,.279],[1.097,.254],[1.15,.182],[1.184,.158],[1.199,.195],[1.219,.196],[1.241,.161],[1.36,.148],[1.435,.165],[1.51,.244],[1.548,.27],[1.56,.265],[1.562,.25],[1.549,.242],[1.491,.195],[1.417,.136],[1.372,.129],[1.34,.004]],0x54211b,78,3,([x,y,z,l],t,v)=>{
   const a=.041*C(t*6)*clamp((z-1.43)/.114)
   return [x,y,z+a,l*(v>.8?.36:1)*(.94+.093*C(23*t+.633*C(18*z)))]
  })
  for(let [h,r] of [[.103,.246],[.257,.246],[.301,.231],[.33,.211],[1.175,.17],[1.205,.198],[1.228,.188]])band(x,4.387,h,r,r,.006,0x431c18)
  box(x-.036,4.107,1.011,.138,.005,.047,0xb88935,gold,.002)
  for(let j=0;j<3;j++)box(x-.036,4.103,1.011+.009*(j-1),.103-.016*Math.abs(j-1),.002,.0018,0x765431,wood)
 }
 // Blue-and-white offering vase. Painted bands follow its profile.
 const x=.842,y=4.49,ink=0x254478
 revolve(x,y,[[.888,.041],[.895,.052],[.909,.048],[.952,.06],[1.009,.073],[1.061,.074],[1.096,.066],[1.126,.034],[1.157,.032],[1.176,.039],[1.193,.049],[1.196,.046],[1.175,.033],[1.161,.024]],0xf7f6ec,42,3)
 for(let [z,r] of [[.901,.049],[.93,.056],[1.095,.067],[1.123,.039],[1.139,.034],[1.187,.047]])band(x,y,z,r,r,.0031,ink)
 for(let i=0;i<8;i++){
  const t=tau*i/8
  const A=(a,h,r)=>[x+r*S(t+a),y-r*C(t+a),h]
  sweep([A(0,.931,.055),A(.15,.977,.069),A(-.061,1.014,.075),A(.078,1.069,.075),A(-.026,1.091,.069)],ink,.0026,5,12)
  for(let j of sides)sweep([A(0,.995,.073),A(.194*j,1.008,.075),A(.26*j,1.048,.076),A(.03*j,1.033,.076)],ink,.003,5,9)
  oval(...A(0,1.055,.074),.006,.005,.013,ink,t)
 }
 for(let i=0;i<13;i++){
  const a=i*2.4,b=.032+.143*rand(),h=1.52+.25*rand()
  const tip=t=>[x+C(a)*(.014+b*t*t),y+S(a)*(.015+.46*b*t),1.168+(h-1.168)*t]
  sweep([0,.31,.58,.84,1].map((t,j)=>[...tip(t),[.005,.009,.006,.004,.0004][j],[.003,.004,.002,.002,.0002][j]]),i%3?0x48652e:0x6f823a,.004,6,10)
  if(i%2===0)for(let j=0;j<5;j++){
   let [a1,a2,a3]=tip(.62+.082*j)
   const dx=.012*(j%2?1:-1)
   sweep([[a1,a2,a3,.002],[a1+dx*.38,a2,a3+.027,.009],[a1+dx,a2,a3+.05,.0008]],j===0&&i%4===0?0xb2281e:0x91913e)
  }
 }
 // Curled legs and inlaid rim of fruit stand at the left of the portrait.
 const fx=-.843
 contact(fx,4.49,.89,.408,.325)
 contact(x,y,.89,.215,.193)
 for(let i=0;i<3;i++){
  const a=tau*(i+.5)/3,P=(r,h,w)=>[fx+S(a)*r,4.49-C(a)*r,h,w]
  sweep([P(.121,.888,.008),P(.098,.918,.014),P(.084,.975,.01),P(.101,1.023,.021),P(.071,1.071,.013),P(.105,1.102,.016)],0x442a1b,.012,10,15)
  for(let l=0;l<4;l++)oval(...P(.11,1.019+l*.008,.004),.005,.004,0xd6bb7f)
 }
 revolve(fx,4.49,[[1.089,.003],[1.093,.113],[1.104,.134],[1.113,.125],[1.116,.009]],0x442a1b)
 band(fx,4.49,1.11,.13,.13,.005,0xb0a284)
 for(let i=0;i<4;i++){
  const a=i*tau/3,d=i===3?0:.075
  let X=fx+S(a)*d,Y=4.49-C(a)*d,H=i===3?1.275:1.177
  oval(X,Y,H,.068,.068,.066,i===1?0x60792b:0x77913a,0,0,24)
  sweep([[X,Y,H+.063],[X-.009,Y,H+.074],[X+.004,Y,H+.091]],0x4e4425,.004)
  if(i===3)for(let s of sides){
   sweep([[X,Y,H+.081,.006],[X+.066*s,Y,H+.044,.004],[X+.113*s,Y,H+.058,.004],[X+.156*s,Y,H+.016,.001]],0x574425)
   for(let l=1;l<4;l++){
    const tx=X+.055*s*l,tz=H+.056-.021*l
    sweep([[X+s*[0,.042,.085,.149][l],Y,H+[0,.048,.054,.029][l],.003],[tx,Y-.012,tz,.002]],0x4a4d21,.003,5,2)
    oval(tx,Y-.012,tz,.036,.011,.014,0x41582c,0,-s*.59)
   }
  }
 }
 for(let j=-2;j<=2;j++){
  const x=.086*j,y=4.235
  revolve(x,y,[[.887,.015],[.89,.027],[.895,.026],[.904,.02],[.924,.027],[.926,.024],[.91,.012],[.907,.001]],0xe7e3d9,20)
  band(x,y,.92,.027,.027,.0015,0x30405c,22)
  for(let i=0;i<6;i++)oval(x+.023*S(i*pi/3),y-.023*C(i*pi/3),.911,.003,.003,.005,0x2e4466,0,0,7)
 }
 end()
}
