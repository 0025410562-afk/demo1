import * as T from 'three'

// World X,Z in metres, with the same origin as the walk grid. These extents
// describe review coverage, not walls or colliders. Keep the paths between the
// shrine, memorial, pond and museum in one connected, clear foreground.
export const reviewedGround29=[
 // centre X,Z, half width/depth and corner radius
 [-30.4,-108.4,26.9,30,12],     // grave, canopy and approach
 [-29.7,-59.8,27,40,13],     // star pond, main court and timber gate
 [-7,-44.5,19,20,8],         // sanctuary and ramps
 [9,-68.5,27,29,14],         // creek, first bridge and red roof
 [37.6,-61.3,19.3,16.5,8],   // return walk, palms and second bridge
 [-46,-29.5,22,4.9,3],       // walk across the gallery frontage
 [-69.8,-51.9,33.8,18.6,7],  // gallery and approach
 [-39.2,5.8,26.5,29.2,16],   // lotus pond and stilt house
 [-27.8,-11.3,17.7,20.3,9],
 [9.2,-27.4,38.8,7.6,7],     // statue plaza approach
 [51.4,-26.64,14,14,12],
 [49.6,-1.9,17.3,18.8,10],    // route from the square to the verified house
 [61.1,22.2,15,12,8]          // restored house at Hoa An
]
const step=.5,width=800,height=640,origin=-184
const ease=T.MathUtils.smoothstep
// Weighted nearest footprint and soft union. Rasterise only the cells touched
// by each oriented room once at startup, never a per-pixel loop over buildings.
export function coverage29(rooms){
 const data=new Uint8Array(width*height*4)
 function stamp(x,z,w,d,a,radius,margin,write){
  const c=Math.cos(a),s=Math.sin(a)
  const dx=Math.abs(c)*w+Math.abs(s)*d+margin,dz=Math.abs(s)*w+Math.abs(c)*d+margin
  const i0=Math.max(0,Math.floor((x-dx-origin)/step)),i1=Math.min(width,Math.ceil((x+dx-origin)/step))
  const j0=Math.max(0,Math.floor((z-dz-origin)/step)),j1=Math.min(height,Math.ceil((z+dz-origin)/step))
  for(let j=j0;j<j1;j++)for(let i=i0;i<i1;i++){
   const u=(i+.5)*step+origin-x,v=(j+.5)*step+origin-z
   const A=Math.abs(u*c-v*s)-w+radius,B=Math.abs(u*s+v*c)-d+radius
   const dist=Math.sqrt(Math.max(0,A)**2+Math.max(0,B)**2)+Math.min(0,Math.max(A,B))-radius
   if(dist<margin)write((j*width+i)*4,dist)
  }
 }
 for(const [x,z,w,d,r] of reviewedGround29){
  stamp(x,z,w,d,0,r,17,(k,dist)=>{
   data[k+2]=Math.max(data[k+2],Math.round(255*(1-ease(dist,0,17))))
  })
 }
 for(const room of rooms){
  const [,,x,z,w,d,a]=room,verified=room[11]
  if(verified){
   stamp(x,z,w/2,d/2,a,.18,2.5,(k,dist)=>{
    data[k+3]=Math.max(data[k+3],Math.round(255*(1-ease(dist,.35,1.85))))
   })
  }else{
   const roof=Math.min(9.4,4.08+.306*Math.max(w,d))
   stamp(x,z,w/2,d/2,a,Math.min(.61,w*.21,d*.21),6,(k,dist)=>{
    const value=Math.min(255,Math.round((6-dist)*25.5))
    if(value>data[k]){
     data[k]=value
     data[k+1]=Math.round(roof*21.25)
    }
   })
  }
 }
 const tex=new T.DataTexture(data,width,height,T.RGBAFormat)
 tex.minFilter=tex.magFilter=T.LinearFilter
 tex.generateMipmaps=false;tex.needsUpdate=true
 return tex
}

// Bilinear sampling at texel centres matches the terrain transformation in GLSL.
// The dense drafts and the perimeter use the same source for walking and rendering.
export function limits29(tex){
 const data=tex.image.data
 function barrier(x,z,pad=0){
  const u=(x-origin)/step-.5,v=(z-origin)/step-.5
  const i=Math.floor(u),j=Math.floor(v)
  if(i<0||j<0||i>=width-1||j>=height-1)return 2
  const k=(i+j*width)*4,f=u-i,g=v-j
  function read(channel){
   const a=k+channel,b=a+width*4
   return (data[a]*(1-f)+data[a+4]*f)*(1-g)+(data[b]*(1-f)+data[b+4]*f)*g
  }
  // A narrow paved passage beside the glass hall runs 90 cm from the wall.
  // Retain the walkway and always block the inside of an unfinished room.
  const room=read(0)
  // The rear service bay and galleries 22/25 share ~13 cm of masonry.
  if(room>=6.12*25.5)return 1
  if(read(3)>92)return 0
  if(room>=(6-.68-pad)*25.5)return 1
  return read(2)<222+pad*12?2:0
 }
 return {barrier}
}

// World-locked haze at the first visible surface. A nearby branch, the avatar
// and a completed room keep their own depth even against a misty background.
// R = building distance, G = approximate roof cutoff, B = clear landscape,
// A = confirmed walls/interiors. No time-driven noise or translucent planes.
export const mistFragment29=`
 uniform sampler2D coverage;
 uniform float mistDetail;
 uniform float nearbyDraft;
 vec3 veil(vec3 color,vec3 p,bool sky){
  if(showMist<.5)return color;
  float distance29=length(p);
  if(distance29<1.05)return color;
  vec3 world=(cameraToWorld*vec4(p,1.)).xyz;
  vec2 uv29=(world.xz+vec2(184.))/vec2(400.,320.);
  vec4 zone=texture2D(coverage,uv29);
  float outer=sky?0.:1.-zone.b;
  zone.a*=1.-smoothstep(.58,.63,zone.r);
  if(nearbyDraft<.5&&(outer<.004||sky||zone.a>.997))return color;
  vec3 eye=cameraToWorld[3].xyz;
  vec3 ray=(world-eye)/distance29;
  float roof=zone.g*12.;
  float edge=6.-zone.r*10.;
  // Check the volume *between* the eye and surface. A verified building
  // behind a draft doorway cannot punch a clear rectangle through the fog.
  float local=0.;
  vec3 spot=world;
  if(!sky){
   local=(1.-smoothstep(.05,2.82,edge))*(1.-zone.a)*
         (1.-smoothstep(roof-.94,roof+2.7,world.y));
  }
  if(nearbyDraft>.5&&distance29>2.7&&ray.y<.89){
   float reach=min(44.,distance29);
   float stride=reach/(mistDetail>.5?12.:8.);
   for(int j=0;j<12;j++){
    if(float(j)*stride>=reach)break;
    vec3 pt=eye+ray*(stride*(float(j)+.53));
    if(pt.y>14.&&ray.y>0.)break;
    vec4 cell=texture2D(coverage,(pt.xz+vec2(184.))/vec2(400.,320.));
    if(cell.r<.256)continue;
    float cap=cell.g*12.+.53*sin(dot(pt.xz,vec2(.48,.63)))+.29*cos(pt.z*1.41-pt.x*.3);
    float band=smoothstep(.258,.57,cell.r)*(1.-smoothstep(cap-1.92,cap+1.7,pt.y));
    band*=1.-cell.a*(1.-smoothstep(.58,.63,cell.r));
    if(band>local){local=band;spot=pt;}
   }
  }
  // Vary density and light in the fog itself, independently of screen motion.
  float wave=.51*sin(spot.x*.519+spot.z*.276+spot.y*.74)
            +.29*sin(spot.z*.983-spot.y*.85+.33*spot.x)
            +.20*cos(spot.x*1.35-spot.z*.49+spot.y*.54);
  if(local<.002&&outer<.004)return color;
  float above=smoothstep(-.05,1.08,spot.y+wave*.16);

  // Dense at unfinished walls, softer along paving and at the visitor's feet.
  float density=local*(.64*smoothstep(.98,3.65,distance29)+.32*smoothstep(2.,8.,distance29));
  density*=mix(.67,1.,above)*(.956+.068*wave);
  float field=smoothstep(.03,.81,outer)*smoothstep(1.8,14.,distance29);
  field*=(1.-zone.a)*mix(.78,1.,above)*(.91+.045*wave)*(1.-.36*smoothstep(6.,19.,world.y));
  float fog=clamp(max(density,field),0.,.965);
  if(fog<.004)return color;
  vec3 base=color;
  if(!sky&&mistDetail>.5&&local>.1&&fog>.08){
   // Depth-gated blur, without bleeding foreground bamboo or bright sky
   // through the edges of a wall. Radius is bounded at all screen sizes.
   vec3 sum=color;
   float weight=1.;
   vec2 tap=vec2(.61,.7924);
   for(int j=0;j<7;j++){
    vec2 pos=tc+stepPx*tap*(1.08+float(j)*.55)*smoothstep(.05,.78,fog);
    float delta=abs(length(viewAt(pos))-distance29);
    float ok=1.-smoothstep(.35,2.2,delta);
    sum+=sampleFrame31(pos)*ok;
    weight+=ok;
    tap=mat2(-.737369,.67549,-.67549,-.737369)*tap;
   }
   base=mix(color,sum/weight,smoothstep(.09,.65,fog));
  }
  float daylight=smoothstep(1.5,10.4,distance29);
  vec3 tint=mix(vec3(.225,.276,.29),vec3(.557,.676,.706),daylight);
  tint+=vec3(.104,.108,.091)*smoothstep(-.4,.23,ray.y)+vec3(.029)*wave;
  // Cool shadow at the base, lit vapour higher up. Keep the scene's existing
  // display-referred sky when there is no draft volume in front of it.
  tint*=mix(1.,.68+.25*smoothstep(-.45,6.,spot.y+1.15*wave),local);
  if(sky)tint=sRGBTransferOETF(vec4(tint,1.)).rgb;
  return mix(base,tint,fog);
 }`
