import * as T from 'three'

// The offerings in the virtual tour differ from those in the closer photographs.
// Do not draw both settings at once. Positions are in the same frame as offerings19.
export function arrange11({group,finish,put,turn,ring,curve,egg,box,line,contact,china,wood,gold,leaf,film,card}){
 const pi=Math.PI,S=Math.sin,C=Math.cos,tau=2*pi,low=1.6375
 let seed=3011
 const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const fabric=leaf.clone()
 fabric.name='Nếp giấy lót giỏ quả'
 fabric.roughness=.66
 const foods=leaf.clone()
 foods.name='Hoa và quả · điểm 11'
 foods.roughness=.51
 foods.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 loc11;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nloc11=position;')
  s.fragmentShader='varying vec3 loc11;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 n11=inverseTransformDirection(normal,viewMatrix);
    vec3 d11=reflect(-inverseTransformDirection(normalize(vViewPosition),viewMatrix),n11);
    float spec11=pow(max(0.,dot(d11,normalize(vec3(-.54,.64,.48)))),36.);
    float pore11=fract(87.837*fract(dot(floor(loc11*585.),vec3(.07109,.03,.152))));
    outgoingLight=outgoingLight*.43+diffuseColor.rgb*(.25+.17*pore11+.231*n11.y+.094*n11.z)+.148*spec11;
    #include <opaque_fragment>`)
 }
 foods.customProgramCacheKey=()=> 'flowers20'
 // Petals are curved sheets with a folded midrib. Each flower opens around a tilted axis.
 function bloom(x,y,z,r,c,angle=0,small=false){
  const N=small?11:15,positions=[],indices=[],uv=[]
  for(let j=0;j<N;j++){
   const t=j*2.39996,f=j/N,a=positions.length/3
   const out=.98-.63*f,up=.33+.91*f
   for(let i=0;i<=4;i++)for(let k=-1;k<=1;k++){
    const v=i/4,d=r*(.08+out*v),w=r*k*(.023+.312*Math.sin(Math.pow(v,.92)*3.04))
    const X=d*S(t)+w*C(t),Y=-d*C(t)+w*S(t),Z=r*(up*v+.15*S(v*pi)+k*k*.085-.2)
    positions.push(X*C(angle)-Y*S(angle),X*S(angle)+Y*C(angle),Z)
    uv.push((k+1)/2,v)
    if(i&&k>-1){
     const q=a+3*i+k+1
     indices.push(q-4,q-1,q,q-4,q,q-3)
    }
   }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(indices);g.computeVertexNormals()
  put(g,foods,c,x,y,z,angle,.59+rnd()*.37)
  egg(x+.24*r*S(angle),y-.24*r*C(angle),z+.21*r,.33*r,.26*r,.32*r,0xe1b03b,foods,0,0,7)
 }
 function bouquet(x,y,base,H,R,colors,n,r){
  for(let i=0;i<n;i++){
   const a=i*2.39996,d=R*Math.sqrt((i+.19)/n)
   const X=x+d*S(a),Y=y-d*C(a)*(x===0?.55:.83),z=base+H-.55*d+rnd()*.024
   const P=(f)=>[x+(X-x)*f,y+(Y-y)*f,base+(z-base)*f]
   line([x+.012*S(a),y-.012*C(a),base],[X,Y,z],.0028,0x4b7128,foods,.00186,5)
   for(let j=0;j<3;j++){
    const f=.37+j*.19,t=a+j*2.4,[u,v,b]=P(f)
    egg(u+.026*S(t),v-.026*C(t),b+.013,.014,.036,.004,j%2?0x304a23:0x52773a,foods,t,-.46,7)
   }
   bloom(X,Y,z,r*(.79+rnd()*.36),colors[i%colors.length],a,r<.031)
  }
 }
 group('360VR · đĩa, giỏ quả, hoa trên án',17)
 // Central porcelain vase behind the tea tray. Bottom sits between the lamp bases.
 const bx=0,by=3.526
 turn(bx,by,low,[[0,0],[.048,0],[.052,.011],[.043,.02],[.035,.071],[.033,.136],[.053,.189],[.051,.2],[.046,.202],[.039,.177],[.028,.143]],0xf6eee0,china)
 for(const [z,r] of [[.009,.051],[.022,.043],[.063,.037],[.136,.033],[.197,.052]])ring(bx,by,low+z,r,.002,0x264779,china)
 for(let j=0;j<12;j++)egg(bx+.036*S(tau*j/12),by-.036*C(tau*j/12),low+.105,.005,.0016,.024,0x325288,china,tau*j/12,-.05,7)
 bouquet(0,by,low+.184,.277,.168,[0xe49c9e,0xefadb2,0xffd3cc,0xdb848a],15,.052)
 bouquet(.812,3.984,2.19,.319,.133,[0xffdb55,0xf4c938,0xffe67e],17,.039)
 for(const [x,R,color,floral] of [[-1.008,.218,0xba1727,false],[-.546,.178,0xedc361,true],[.778,.246,0xe4a139,false]]){
  const y=3.47,h=low+.07
  contact(x,y,low+.0009,R*2.65,.393)
  turn(x,y,low,[[0,0],[R*.52,0],[R*.56,.016],[R*.55,.027],[R*.44,.036],[R*.49,.054],[R*.66,.062],[R*.64,.071],[0,.071]],0x8e3924,wood,36)
  // Pleated coloured paper around the bowl and a gathered hem.
  const wrap=(path,mat,c,freq,wave,n)=>{
   turn(x,y,h,path,c,mat,n,g=>{
    const p=g.attributes.position
    for(let j=0;j<p.count;j++){
     const a=tau*Math.floor(j/path.length)/n,z=p.getZ(j)
     const amp=1+wave*(C(freq*a+z*2.5)+.33*S(2*freq*a+z))
     p.setXYZ(j,p.getX(j)*amp,p.getY(j)*amp*.702,z+.005*C(freq*a)*Math.min(1,z*6))
    }
   })
  }
  wrap([[0,0],[R*.69,.001],[R*.81,.015],[R*.94,.103],[R,.134],[R*.94,.143],[R*.81,.044],[0,.041]],fabric,color,26,.029,104)
  wrap([[R*.93,.095],[R*1.025,.117],[R,.151],[R*.95,.137]],fabric,floral?0xc2302f:color,31,.047,124)
  if(floral){
   bouquet(x,y,h+.043,.252,.127,[0xfaedde,0xb92624,0xffffff,0x971834],21,.031)
   for(let j=0;j<2;j++)curve([[-1,0],[-.66,.222],[0,.314],[.66,.222],[1,0]].map(([u,v])=>[x+u*R*.93,y+.009*j,h+v+.093]),.0045,0xb52932,china,24)
  }else{
   const citrus=[0xdb751f,0xb53519,0x79923e,0xe5a143,0x963e25,0xb04721,0xdb8816,0xadca67]
   for(let i=0;i<8;i++){
    const t=i*tau/8,u=x+R*.652*S(t),v=y-R*.43*C(t),r=R*.234
    egg(u,v,h+.147,r,r*.91,r*.98,citrus[i],foods,0,0,14)
    line([u,v,h+.143+r],[u+.006,v,h+.161+r],.0027,0x543620,wood,.0016,5)
   }
   egg(x,y,h+.167,R*.357,R*.357,.084,0xa6b348,foods,0,0,16)
   for(let j=0;j<3;j++)egg(x+(j-1)*.096,y+.031,h+.24,.047,.057,.054,citrus[(j+2)%8],foods,0,0,13)
   for(let j=0;j<38;j++){
    const a=j*2.4,r=.059*Math.sqrt(j/38)
    egg(x+.064+r*S(a),y-.073+.62*r*C(a),h+.27-r*.72+.016*S(a*3),.017,.016,.018,x>0?0x93b843:0x822439,foods,0,0,8)
   }
   wrap([[R*.91,.123],[R,.161],[R*.929,.257],[R*.742,.325],[R*.42,.393],[R*.101,.398]],film,0xffffff,17,.031,68)
   line([x,y+.048,h+.212],[x,y+.048,h+.396],.004,0xb36d45,wood)
   put(new T.PlaneGeometry(.247,.074),card,0xffffff,x,y+.041,h+.394,0,pi/2)
  }
 }
 finish()
}
