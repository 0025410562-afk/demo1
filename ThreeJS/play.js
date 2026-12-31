import * as T from 'three'
import {build,step,$,unpack} from './scene.js'
import {mapPins} from './pins.js'
import {avatar} from './avatar.js'
function loadError(error){
 console.error(error)
 $('loading').hidden=false
 $('loadingMsg').textContent=error.message||'Không thể mở cảnh 3D'
 $('retry').hidden=false
}
async function main(){
 const {scene,camera,grid,renderer,draw,qualityMode,limits,hdr}=await build()
 await step(82,'Đang đặt nhân vật và máy quay…')
 const {group:person,animate,cast,project}=avatar();scene.add(person,cast)
 const pi=Math.PI,sin=Math.sin,cos=Math.cos,clamp=T.MathUtils.clamp,damp=T.MathUtils.damp
 const mask=document.createElement('canvas');mask.width=mask.height=128
 const pen=mask.getContext('2d'),grad=pen.createRadialGradient(64,64,0,64,64,64)
 grad.addColorStop(0,'rgba(20,19,13,.76)');grad.addColorStop(.514,'rgba(28,23,20,.33)');grad.addColorStop(1,'rgba(28,23,20,0)')
 pen.fillStyle=grad;pen.fillRect(0,0,128,128)
 const blob=new T.Mesh(new T.PlaneGeometry(1.073,1.021),new T.MeshBasicMaterial({map:new T.CanvasTexture(mask),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}))
 blob.rotation.x=-pi/2;scene.add(blob)
 const touchMode=matchMedia('(pointer:coarse)')
 const btn=$('world'),radar=$('radar'),ctx=radar.getContext('2d'),map=$('map'),spots=$('spots'),poster=$('poster')
 const base=$('topView'),tile=document.createElement('canvas')
 base.src=VL.ground
 let radarReady=false,radarKey=''
 base.decode().then(()=>{
  // Cache the underlay at the exact resolution used by the radar. Keep the
  // original aerial for the full map and avoid scaling it on every step.
  tile.width=2024;tile.height=1656
  const g=tile.getContext('2d');g.imageSmoothingQuality='high'
  g.drawImage(base,0,0,tile.width,tile.height);radarReady=true
 }).catch(()=>{base.alt='Không nạp được ảnh bản đồ'})
 const places=[
 ['Khu mộ',396.5,164,391.1,199,5.28,12,8],
 ['Hồ sao',396.5,296,396.5,305,0,8,7],
 ['Đền thờ',432,345.73,410,346,90,11,9],
 ['Nhà gỗ',349,344,362,341,-93,8,7],
 ['Nghi môn',394,370,394,351,180,8,6],
 ['Nhà lưu niệm',277,322,299,322,-90,13,8],
 ['Hồ sen',384,471,385,471,-85,6,7],
 ['Nhà sàn',410,488,399,486,101,15,7],
 ['Quảng trường tượng Cụ',618,392,600,392,90,33,8],
 ['Làng Hòa An',756,566,757,582,0,10,8],
 ['Nhà Ông Cả Nhì Ngưu',638.52,521,617.81,509.95,118.054,30,7]]
 const W=(u,v)=>[(u-480)*.365,(v-465)*.365]
 let feet=0,indoor=null,prevSpace='',interiorMenu=false
 const upstairs=new Uint8Array(await unpack(LC.upper))
 LC.upper=null
 const rooms=LC.rooms
 const lockedPlaces=new Set([3,9]) // Nhà Kiếng, replica village. Place 11 has its own surveyed route.
 const goalCount=places.length-lockedPlaces.size
 const workLabel='Đang chỉnh model'
 let blockedUntil=0
 const warn=()=>{blockedUntil=performance.now()+1650;$('limit29').hidden=false}
 function boundaryInfo(){
  if(paused||indoor||view6){$('limit29').hidden=true;return}
  let visible=(active15&&[0,2,3].includes(yardViews.indexOf(gardenView)))||performance.now()<blockedUntil||limits.barrier(pos.x,pos.z,1.03)>0
  if(!visible&&!highEye24&&Math.abs(pitch)<.68){
   for(let d=.38;d<=19;d+=.42){
    const x=pos.x+sin(yaw)*d,z=pos.z-cos(yaw)*d
    const kind=limits.barrier(x,z)
    if(kind){visible=d<(kind===1?18.5:7);break}
    // Shrubs and low kerbs obstruct a walk, but leave the fog in sight.
   }
  }
  $('limit29').hidden=!visible
 }
 function lockRow(button){
  button.disabled=true
  const badge=document.createElement('span')
  badge.className='draft29';badge.textContent=workLabel;button.append(badge)
 }
 function height(x,z,current=feet){
  const a=Math.round((x+184)*10),b=Math.round((z+184)*10)
  if(a<0||a>=4000||b<0||b>=3200)return 1000
  let v=grid[b*4000+a]
  if(current>=213&&a>=1510&&a<1734&&b>=1820&&b<2044){
   const h=upstairs[(b-1820)*224+a-1510]
   if(h!==255||v<=145||v>=254)v=h
  }
  return v>=254?1000:v>208?209+(v-209)*2:v
 }
 function roomAt(x,z){
  let best=null,d=Infinity
  for(const r of rooms){
   let dx=x-r[2],dz=z-r[3],w=r[4],h=r[5],a=r[6]
   if((feet>221)!==!!r[10]||Math.abs(dx)>w+h||Math.abs(dz)>w+h)continue
   const u=dx*cos(a)-dz*sin(a),v=-dx*sin(a)-dz*cos(a)
   if(Math.abs(u)>w*.5||Math.abs(v)>h*.5)continue
   const q=dx*dx+dz*dz
   if(q<d){d=q;best=r}
  }
  // Between linked exhibition bays keep the museum name and closest photo.
  if(!best&&x<-76.4&&x>-102.74&&z<-38.77&&z>-65.4)
   for(const r of rooms.slice(5,19)){
    const t=(x-r[2])**2+(z-r[3])**2
    if(t<d){best=r;d=t}
   }
  return best
 }
 const pos=person.position,vel=new T.Vector2,sticks=new T.Vector2
 const visited=new Set
 let zoom5=false
 const pondViews=[
   [39,9.25,1.62,3.53,62.5,'Góc theo ảnh 1',-.042],
   [-43,8.87,1.58,4.06,59.4,'Góc theo ảnh 2',.044],
   [91.6,9.78,1.72,3.31,55.8,'Góc theo ảnh 3',-.004],
   [0,.01,33,0,65,'Nhìn thẳng từ trên cao'],
   [-12,21.2,17.8,.36,68,'Toàn cảnh Hồ sao'],
   [28,6.87,1.43,.715,31,'Cận cảnh lá và hoa']
 ]
 let view6=0,turn6=0,tilt6=0,scale6=1
 const gaze6=new T.Vector3()
 function close6(){
  if(highEye24){
   // Return to the safe foot position facing the feature that was being inspected.
   const i=yardViews.indexOf(gardenView)
   pitch=-.13
   const [x,y]=i>=40||i===29?[gardenView[3],gardenView[4]]:i>=22?[-2.5,66]:[-6.74,43.53]
   yaw=Math.atan2(x-pos.x,pos.z+y)
  }
  highEye24=null
  active13=false;active14=false;active15=false
  if(field10){field10=0;camera.fov=58;camera.updateProjectionMatrix()}
  view6=0;camera.clearViewOffset();flag=true;$('aim').hidden=!first
 }
 function next6(){
  if(!view6&&(nearest!==1||Math.hypot(pos.x+30.4775,pos.z+80.1175)>23))jump(1)
  view6=(view6+1)%(pondViews.length+1)
  if(!view6){close6();updateArea();return}
  turn6=tilt6=0;scale6=1;clearKeys();flag=true;$('aim').hidden=true
  updateArea()
 }
 $('pondView').onclick=next6
 function lens6(){
  const [deg,d,z,h,f]=pondViews[view6-1]
  let a=deg*pi/180+turn6
  let size=view6===4?Math.max(1,1/camera.aspect):view6===5?Math.max(1,1.4/camera.aspect):1
  const field=2*Math.atan(Math.tan(f*pi/360)*size*scale6)*180/pi
  camera.fov=clamp(field,15,118)
  const offset=pondViews[view6-1][6]||0
  camera.setViewOffset(innerWidth,innerHeight,-offset*innerHeight,0,innerWidth,innerHeight)
  camera.position.set(-30.4775+d*sin(a),z,-80.1175+d*cos(a))
  camera.rotation.set(clamp(Math.atan2(h-z,d)-tilt6,-pi/2+.00005,1.27),a,0,'YXZ')
  gaze6.copy(camera.position);gaze6.y=0
  cast.visible=blob.visible=person.visible=false
 }
 let yaw=0,pitch=.102,dist=4.38,first=false,quality=1,paused=false,look=null,touch=null,last=performance.now(),time=0,toastUntil=0,nearest=0,active=0,arm=3.8,flag=true,radTimer=0
 let keys={};const btnList=[]
 let keyStart=0
 function msg(text,secs=2.7){$('status').textContent=text;toastUntil=performance.now()+1000*secs}
 const gridCircle=[[-.245,0],[.245,0],[0,-.245],[0,.245],[.17,.17],[-.17,.17],[.17,-.17],[-.17,-.17]]
 function safe(x,z){
  const h=height(x,z)
  if(h>315||limits.barrier(x,z))return false
  for(const [i,j] of gridCircle)if(height(x+i,z+j)>315)return false
  return true
 }
 function stepTo(x,z){
  if(limits.barrier(x,z)){warn();return false}
  if(!safe(x,z)||Math.abs(height(x,z)-height(pos.x,pos.z))>32)return false
  feet=height(x,z);pos.x=x;pos.z=z;return true
 }
 function clearKeys(){keys={};sticks.set(0,0);look=null;touch=null;vel.set(0,0);$('knob').style.transform='none'}
 let waiting=false,returnFocus
 const menu=$('explore'),more=$('more')
 $('hud').inert=true
 function toggleMenu(open){
  menu.hidden=!open;more.setAttribute('aria-expanded',String(open))
  if(open){clearKeys();menu.scrollTop=0;$('angles15').focus({preventScroll:true})}
  else if(menu.contains(document.activeElement))more.focus({preventScroll:true})
 }
 more.onclick=()=>toggleMenu(menu.hidden)
 menu.onclick=e=>{if(e.target.closest('button'))toggleMenu(false)}
 document.addEventListener('pointerdown',e=>{
  if(!menu.hidden&&!menu.contains(e.target)&&!more.contains(e.target))toggleMenu(false)
 })
 function toggleMap(v){
  toggleMenu(false)
  if(v&&!paused)returnFocus=document.activeElement
  paused=v;map.hidden=!v;clearKeys();if(v)$('limit29').hidden=true
  $('hud').inert=v||!$('loading').hidden
  if(v)$(interiorMenu?'inside':'outside').focus({preventScroll:true})
  else if(returnFocus){returnFocus.focus({preventScroll:true});returnFocus=null}
  if(v){$('userDot').style.left=(pos.x/.365+480)/11+'%';$('userDot').style.top=(pos.z/.365+515)/9+'%';positionPins()}
  flag=true
 }
 function teleportRoom(i){
  if(!rooms[i]?.[11]){warn();return false}
  close6()
  zoom5=false
  const r=rooms[i]
  let x=r[7],z=r[8]
  feet=r[10]?279:0
  if(!safe(x,z)){
   for(let t=1;t<150;t++){
    let a=x+Math.sqrt(t)*.1*cos(t*2.4),b=z+Math.sqrt(t)*.1*sin(t*2.4)
    if(safe(a,b)){x=a;z=b;break}
   }
  }
  if(!safe(x,z)){feet=pos.y*100;msg('Hãy thử đi từ cửa chính');return}
  feet=height(x,z)
  pos.set(x,feet*.01,z);yaw=r[9]*pi/180;pitch=({11:-.06,14:.041,15:.089,16:-.06,31:.072,32:.109,19:.171,20:.095,25:.15,28:.149,29:.102})[r[1]]??.065
  if(r[1]===15){if(safe(-19.755,6.605)){pos.x=-19.755;pos.z=6.605; yaw=205.27*pi/180}}
  if(r[1]===19||r[1]===18){field10=r[1]===19?62:74;camera.fov=field10;camera.updateProjectionMatrix();pitch=r[1]===19?.105:.212}
  if(r[1]===22)yaw+=.275
  if(r[1]===20||r[1]===21){
   pitch=r[1]===20?.224:-.028
   field10=r[1]===20?73:69;camera.fov=field10;camera.updateProjectionMatrix()
  }
  if(!r[1]&&r[0].startsWith('Nhà phía đông')&&!r[0].includes('chái'))yaw-=.92
  arm=1.75;person.rotation.y=-yaw;first=true;$('aim').hidden=false
  toggleMap(false);updateArea();mini();flag=true
  msg('V  ·  Chuyển góc nhìn',1.65)
 }
 function markTab(toRooms){
  interiorMenu=toRooms;$('spots').hidden=toRooms;$('rooms').hidden=!toRooms
  $('outside').classList.toggle('on',!toRooms);$('inside').classList.toggle('on',toRooms)
  $('inside').setAttribute('aria-pressed',String(toRooms));$('outside').setAttribute('aria-pressed',String(!toRooms))
  $('desc').textContent=toRooms?'Chọn gian để vào hoặc mở ảnh 360° trong thẻ mới.':'Chọn điểm trên bản đồ hoặc trong danh sách.'
 }
 $('outside').onclick=()=>markTab(false);$('inside').onclick=()=>markTab(true)
 rooms.forEach((r,i)=>{
  if([0,1,4,5,19,20,24,30].includes(i)){
   const h=document.createElement('h3')
   h.textContent=({0:'Đền thờ',1:'Nhà sàn Bác Hồ',4:'Làng Hòa An',5:'Nhà lưu niệm',19:'Nhà Kiếng · bố trí tham khảo',20:'Kiến trúc ước dựng · chưa có ảnh trong',24:'Mẫu nhà Hòa An · nội thất phỏng dựng',30:'Dãy phụ · chưa có ảnh trong'})[i]
   $('rooms').append(h)
  }
  const row=document.createElement('div'),b=document.createElement('button')
  b.textContent=r[0];if(!r[11])lockRow(b);else b.onclick=()=>teleportRoom(i);row.append(b)
  if(r[1]){
   const a=document.createElement('a')
   a.textContent='360° ↗';a.href='../ThamQuan.html#p'+r[1];a.rel='noopener';a.target='_blank';row.append(a)
  }
  $('rooms').append(row)
 })
 function openRooms(){markTab(true);toggleMap(true)}
 $('openRooms').onclick=openRooms
 function jump(i){
  if(lockedPlaces.has(i)){warn();return false}
  close6()
  zoom5=false
  feet=0
  let [name,u,v,a,b,ang]=places[i], [x,z]=W(a,b)
  for(let d=0;!safe(x,z)&&d<12;d+=.27){
   let c=W(a,b)
   for(let n=0;n<26;n++){x=c[0]+d*sin(n*2.4);z=c[1]+d*cos(n*2.4);if(safe(x,z))break}
  }
  if(!safe(x,z)){feet=Math.round(pos.y*100);warn();return false}
  feet=height(x,z);pos.set(x,feet/100,z);yaw=ang*pi/180;pitch=.099;arm=4.5
  if([2,3,4,5,7,8,10].includes(i))pitch=-.087
  person.rotation.y=-yaw;active=i;toggleMap(false)
  updateArea();msg(name,1.61)
 }
 function updateArea(){
  let mind=1e6,best=0
  places.forEach(([n,a,b],i)=>{
   if(lockedPlaces.has(i))return
   let [x,z]=W(a,b),d=Math.hypot(pos.x-x,pos.z-z)
   if(d<mind){best=i;mind=d}
   if(d<places[i][7]&&!visited.has(i)){
    visited.add(i);btnList[i].textContent='✓  '+n
    msg(visited.size===goalCount?'Đã ghé đủ 9 điểm đang mở':'Đã ghé '+n)
   }
  })
  nearest=best
  if(visited.has(active)&&visited.size<goalCount){
   let q=Infinity
   places.forEach(([n,a,b],i)=>{let [x,z]=W(a,b),d=Math.hypot(pos.x-x,pos.z-z)
    if(!lockedPlaces.has(i)&&!visited.has(i)&&d<q){q=d;active=i}})
  }
  const [n,a,b]=places[active],[x,z]=W(a,b)
  $('area').textContent=places[nearest][0]
  $('next').textContent=visited.size===goalCount?'Đã hoàn tất hành trình':('Điểm đến  ·  '+n+'   '+Math.round(Math.hypot(pos.x-x,pos.z-z))+' m')
  $('count').textContent=visited.size+' / '+goalCount+' điểm'
  indoor=roomAt(pos.x,pos.z);boundaryInfo()
  let photo=places[nearest][6]
  if(indoor){
   $('area').textContent=indoor[0]
   $('next').textContent=indoor[11]?'Trong nhà  ·  N chọn phòng':(indoor===rooms[19]?'Mẫu theo ảnh 2022  ·  Vị trí ước dựng':indoor[0].startsWith('Nhà phía đông')?'Mẫu Hòa An  ·  Bố trí phỏng dựng':'Kiến trúc ước dựng  ·  Thiếu ảnh trong')
   photo=indoor[1]||0
  }
  if(!indoor&&nearest===7&&Math.hypot(pos.x+25.28,pos.z-13.43)<12)$('next').textContent='Chân thang  ·  '+Math.round(Math.hypot(pos.x+25.28,pos.z-13.43))+' m'
  $('pondView').hidden=!view6&&Math.hypot(pos.x+30.4775,pos.z+80.1175)>23
  $('pondView').textContent=view6===pondViews.length?'P  ·  Trở lại đi bộ':view6?'P  ·  Góc tiếp theo':'P  ·  Ngắm đài sen'
  if(view6){
   $('area').textContent='Hồ sao  ·  '+view6+'/'+pondViews.length
   $('next').textContent=pondViews[view6-1][5]+'   •   Esc để đi bộ'
   photo=8
  }
  if(field10&&active15&&angle15>=0){
   $('area').textContent=gardenView?gardenView[7]:angles15[angle15][7]
   $('next').textContent=yardViews.includes(gardenView)?yardHelp:sculptureViews.includes(gardenView)?artHint:gardenView?'Y dọc hàng cỏ · WASD đi bộ':'J đổi góc · WASD đi bộ'
   photo=gardenView?.[8]??(yardViews.includes(gardenView)?(gardenView===yardViews[4]?12:[17,22,31,32,33,34,35,36,37,38,39,46].includes(yardViews.indexOf(gardenView))?5:gardenView===yardViews[21]?11:8):sculptureViews.includes(gardenView)?({0:11,4:gardenView===sculptureViews[4]?8:12,5:33})[gardenView[0]]:gardenView?(gardenView===gardenViews[7]?6:8):[11,11,11,11,11,11,11,11,11,11,8,8,6,8,12,12][angle15])
  }
  if(field10&&active14&&angle14>=0){
   const view=angles14[angle14]
   $('area').textContent=view[7];$('next').textContent='F đổi góc · WASD đi bộ'
   photo=view[8]
  }
  if(field10&&active13&&angle13>=0){
   $('area').textContent=angles13[angle13][7];$('next').textContent='T đổi góc · WASD đi bộ'
   photo=[19,18,18,18,19,19,18,19][angle13]
  }
  if(touchMode.matches){
   if(view6)$('next').textContent=pondViews[view6-1][5]
   else if(field10)$('next').textContent='Kéo để nhìn quanh · Dùng cần để đi'
   else if(indoor&&indoor[11])$('next').textContent='Trong nhà'
   $('pondView').textContent=$('pondView').textContent.replace(/^P\s*·\s*/,'')
  }
  $('tour').hidden=!photo
  if(photo)$('tour').href='../ThamQuan.html#p'+photo
 }
 function mini(){
  const key=[pos.x,pos.z,yaw,active,visited.size,radarReady].join('|')
  if(radarKey===key)return
  radarKey=key
  ctx.clearRect(0,0,300,300);ctx.fillStyle='#193a2c';ctx.fillRect(0,0,300,300)
  const X=pos.x/.365+480,Y=pos.z/.365+515
  if(radarReady)ctx.drawImage(tile,150-X*1.84,150-Y*1.84)
  ctx.fillStyle='#081b1890';ctx.fillRect(0,0,300,300)
  places.forEach((pl,i)=>{
   if(lockedPlaces.has(i))return
   let x=(pl[1]-X)*1.84,y=(pl[2]+50-Y)*1.84
   if(i===active){
    let s=Math.max(1,Math.hypot(x,y)/129);x/=s;y/=s
    ctx.beginPath();ctx.moveTo(150,150);ctx.lineTo(x+150,y+150);ctx.strokeStyle='#ffcf78';ctx.lineWidth=2.4;ctx.setLineDash([5,5]);ctx.stroke();ctx.setLineDash([])
   }
   ctx.beginPath();ctx.arc(150+x,150+y,i===active?10:5.3,0,2*pi)
   ctx.fillStyle=i===active?'#ffcc66':visited.has(i)?'#80e0bf':'#fff4db';ctx.fill();ctx.strokeStyle='#17291e';ctx.lineWidth=2;ctx.stroke()
  })
  ctx.save();ctx.translate(150,150);ctx.rotate(yaw);ctx.beginPath();ctx.moveTo(0,-21);ctx.lineTo(13,14);ctx.lineTo(0,8);ctx.lineTo(-13,14);ctx.closePath()
  ctx.fillStyle='#68f2de';ctx.fill();ctx.strokeStyle='#0a332c';ctx.lineWidth=3;ctx.stroke();ctx.restore()
  ctx.font='bold 23px system-ui';ctx.fillStyle='white';ctx.fillText('B',142,28)
 }
 places.forEach((pl,i)=>{
  let button=document.createElement('button'),row=document.createElement('div'),link=document.createElement('a')
  button.textContent=(i+1)+'.  '+pl[0];if(lockedPlaces.has(i))lockRow(button);else button.onclick=()=>jump(i);btnList.push(button)
  link.href='../ThamQuan.html#p'+pl[6];link.target='_blank';link.rel='noopener';link.textContent='360° ↗'
  row.append(button,link);spots.append(row)
  let pin=document.createElement('button');pin.textContent=i+1;pin.title=pl[0];pin.style.left=pl[1]/11+'%';pin.style.top=(pl[2]+50)/9+'%';if(lockedPlaces.has(i)){pin.disabled=true;pin.title=pl[0]+' · '+workLabel;pin.setAttribute('aria-label',pin.title)}else pin.onclick=()=>jump(i);poster.append(pin)
 })
  const positionPins=mapPins(poster,$('userDot'))
 let closeup10=-1,field10=0,active13=false
 // Positions are walkable, with the lens axis anchored to a point on the object.
 const focus10=[
  [4,0,1.273,.035,2.261,1.011,32,'Bình trà và tách sứ'],
  [4,-.518,1.168,-1.964,3.817,1.859,48,'Câu đối chạm nổi'],
  [4,.018,4.693,0,6.162,1.141,63,'Tủ thờ và bộ đồng'],
  [1,.00,3.264,.025,-1.199,1.129,55,'Bàn dài dưới nhà sàn'],
  [3,.706,2.163,.076,3.216,.846,32,'Đèn và đồng hồ'],
  [3,.392,1.464,-.852,.561,1.046,53,'Máy thu thanh và mũ'],
  [2,.21,-2.998,-.804,-1.87,1.095,46,'Bàn làm việc'],
  [5,1.276,-2.604,1.99,-1.184,1.125,31,'Tay nắm cửa nhà lưu niệm'],
  [4,-1.126,-4.953,-1.126,-1.067,.712,36,'Lan can và bàn đá'],
  [3,.214,1.314,-1.716,1.145,.775,29,'Quạt cạnh giường']
 ]
 function detail10(){
  closeup10=(closeup10+1)%focus10.length
  const [i,u,v,U,V,h,l,title]=focus10[closeup10]
  const [x,y,a,z]=i===4?[57.86,-20.44,-118.054*pi/180,.401]:i===5?[-76.15,52.06,89.7*pi/180,.819]:[-21.15,-9.56,-.441,i===1?.163:2.784]
  teleportRoom(i)
  const X=x+cos(a)*u-sin(a)*v,Z=-y-sin(a)*u-cos(a)*v
  if(!safe(X,Z))return
  clearKeys();vel.set(0,0)
  feet=height(X,Z);pos.set(X,feet*.01,Z)
  yaw=Math.atan2(U-u,V-v)-a
  pitch=Math.atan2(pos.y+1.602-h-z,Math.hypot(U-u,V-v))
  field10=l
  person.rotation.y=-yaw;camera.fov=field10;camera.updateProjectionMatrix()
  flag=true;updateArea();mini();msg(title+'  ·  '+(1+closeup10)+'/'+focus10.length+'  ·  C để chuyển',2.6)
 }
 $('closeup10').onclick=detail10
 let houseIndex=-1
 function nextHouse(){
  const points=[
   [10,52.46,17.562,118.054,-.065,'Hiên Nhà Ông Cả · 30'],
   [4],[5,-70.32,-52.03,-89.7,-.088,'Cửa nhà lưu niệm · 13'],
   [7,-25.92,19.653,25.267,-.161,'Mặt thang nhà sàn · 15'],
   [1],[2],[3],[0]
  ]
  houseIndex=(houseIndex+1)%points.length
  const [i,x,z,a,pitch9,title]=points[houseIndex]
  if(x==null)teleportRoom(i)
  else{
   jump(i)
   if(safe(x,z)){feet=height(x,z);pos.set(x,feet*.01,z);yaw=a*pi/180;pitch=pitch9}
   arm=1.75;person.rotation.y=-yaw;first=true;$('aim').hidden=false
   updateArea();mini();flag=true
  }
  msg((title||rooms[i][0])+'  ·  '+(houseIndex+1)+'/'+points.length,2.1)
 }
 $('house9').onclick=nextHouse
 const trail12=[6,7,8,9,10,11,12,13,14,15,16,17,18,5,0]
 let current12=-1
 function exhibit12(i=trail12[(current12+1)%trail12.length]){
  if(!trail12.includes(i)){warn();return}
  current12=trail12.indexOf(i)
  teleportRoom(i)
  if(i===11||i===6||i===9||i===16||i===17){
   field10=i===11?76:64
   camera.fov=field10;camera.updateProjectionMatrix()
  }
  msg(rooms[i][0]+' · '+(current12+1)+'/'+trail12.length+' · G để chuyển',2.3)
 }
 $('exhibits12').onclick=()=>exhibit12()
 // Angles around the same diorama. Keep the player's position on the walkable band.
 const angles13=[
  [8,.04,-5.21,0,-1.45,1.43,55,'Gian học nhìn từ lối đi'],
  [8,.27,-3.85,-1.70,-1.61,1.39,28,'Thầy đồ trên chõng tre'],
  [8,-1.42,-3.69,1.27,-1.51,.86,35,'Bốn học trò'],
  [8,.04,-3.79,-1.75,-2.256,.836,20,'Khay trà và ấm gốm'],
  [8,1.54,-3.73,-.73,-1.5,2.75,54,'Kết cấu mái và vách đan'],
  [7,-.345,-4.034,.23,-1.112,1.155,59,'Cảnh đồng quê'],
  [7,-.938,-3.795,.508,-1.141,1.653,32,'Cậu học trò trên lưng trâu'],
  [6,0,-3.374,0,0,.8,55,'Sa bàn địa hình']
 ]
 let angle13=-1,active14=false
 function inspect13(index=(angle13+1)%angles13.length){
  angle13=index
  const [id,u,v,U,V,h,l,title]=angles13[index]
  const [du,dv,r]=id===8?[-5.33,13.048,-pi/2]:id===7?[-13.042,11.611,pi/2]:[-9.013,7.56,pi]
  let a=89.7*pi/180,x=-76.15+du*cos(a)-dv*sin(a),y=52.06+du*sin(a)+dv*cos(a)
  a+=r
  teleportRoom(id);current12=trail12.indexOf(id)
  const X=x+cos(a)*u-sin(a)*v,Z=-y-sin(a)*u-cos(a)*v
  if(safe(X,Z)){feet=height(X,Z);pos.set(X,feet*.01,Z)}
  else if(id===6&&view?.[8]){jump(4);warn();return}
  const tx=x+cos(a)*U-sin(a)*V,tz=-y-sin(a)*U-cos(a)*V
  yaw=Math.atan2(tx-pos.x,pos.z-tz)
  pitch=Math.atan2(pos.y+1.602-h-.819,Math.hypot(tx-pos.x,tz-pos.z))
  active13=true;field10=l;camera.fov=l;camera.updateProjectionMatrix()
  person.rotation.y=-yaw;clearKeys();updateArea();mini();flag=true
  $('area').textContent=title;$('next').textContent='T đổi góc · WASD đi bộ'
  msg(title+' · '+(index+1)+'/'+angles13.length+' · T đổi góc',2.4)
 }
 $('angles13').onclick=()=>inspect13()
 const angles14=[
  [9,0.74,-2.44,0.852,-0.783,1.084,71,"Khung cửi và người dệt",20],
  [9,0.803,-2.044,1.372,-0.866,1.103,49,"Khung go và con thoi",20],
  [9,0.101,-2.14,1.965,-2.788,0.758,54,"Guồng quay và khung cuốn",20],
  [9,0.009,-2.181,-1.438,-1.808,0.571,53,"Võng đan",20],
  [9,-0.317,-2.603,-2.182,-1.946,1.134,71,"Chõng và màn buộc",20],
  [9,-0.029,-2.478,0.986,-0.576,2.387,63,"Giàn tre và kèo mái",20],
  [9,-0.625,-6.562,0.054,-3.36,1.541,68,"Nhà tranh nhìn từ lối đi",21],
  [10,-0.164,-4.796,0,-1.139,1.74,56,"Gian quang gánh",21],
  [10,0.568,-3.085,-0.902,-1.107,1.431,56,"Đòn gánh và đôi thúng",21],
  [10,0.865,-3.125,0.412,-1.592,0.712,31,"Miệng thúng và tua vải",21],
  [10,-0.523,-3.533,1.161,-0.853,1.369,48,"Hai nhân vật phía trước",21],
  [10,-0.398,-4.16,-1.231,-1.828,3.041,46,"Đầu ngói và hoa văn nóc",21]
 ]
 let angle14=-1
 function inspect14(index=(angle14+1)%angles14.length){
  angle14=index
  const [id,u,v,U,V,h,l,title]=angles14[index]
  const [du,dv,r]=id===9?[-13.012,17.624,pi/2]:[-5.355,21.601,-pi/2]
  let a=89.7*pi/180,x=-76.15+du*cos(a)-dv*sin(a),y=52.06+du*sin(a)+dv*cos(a)
  a+=r
  teleportRoom(id);current12=trail12.indexOf(id)
  const X=x+cos(a)*u-sin(a)*v,Z=-y-sin(a)*u-cos(a)*v
  if(safe(X,Z)){feet=height(X,Z);pos.set(X,feet*.01,Z)}
  const tx=x+cos(a)*U-sin(a)*V,tz=-y-sin(a)*U-cos(a)*V
  yaw=Math.atan2(tx-pos.x,pos.z-tz)
  pitch=Math.atan2(pos.y+1.602-h-.819,Math.hypot(tx-pos.x,tz-pos.z))
  active14=true;field10=l;camera.fov=l;camera.updateProjectionMatrix()
  person.rotation.y=-yaw;clearKeys();updateArea();mini();flag=true
  $('area').textContent=title;$('next').textContent='F đổi góc · WASD đi bộ'
  msg(title+' · '+(index+1)+'/'+angles14.length+' · F đổi góc',2.4)
 }
 $('angles14').onclick=()=>inspect14()

 const angles15=[
  [0,0,-2.107,0,2.48,1.934,69,'Chính điện'],
  [0,-.21,-1.095,0,1.13,.889,53,'Lư hương và bệ chạm sen'],
  [0,.063,.324,0,3.917,2.943,22,'Tượng đồng và phù điêu sen'],
  [0,1.061,.873,.16,3.692,2.186,44,'Án thờ, chân đèn và bộ trà'],
  [0,2.98,.257,3.13,1.896,.942,55,'Bằng xếp hạng di tích'],
  [0,-3.25,.887,-2.952,2.03,.807,58,'Quỹ tu bổ'],
  [0,0,.326,0,.611,5.01,77,'Trần gỗ chạm chữ Thọ'],
  [0,-1.08,-.331,3.802,2.299,2.517,48,'Vách chạm và cửa hông'],
  [0,1.151,1.213,1.592,3.893,1.596,39,'Lộc bình và đôn gỗ'],
  [0,.138,-11.61,0,-6.391,3.23,52,'Biển đền thờ'],
  [1,0,-9.518,0,0,1.922,61,'Cổng vào khu mộ'],
  [2,0,-19.83,0,0,1.116,56,'Viền cỏ hồ sao'],
  [3,.412,-3.509,-3.145,1.466,.514,59,'Lối ven hồ sen'],
  [4,0,0,0,12,1.59,56,'Sân trước khu mộ'],
  [4,0,15.268,0,22.431,2.318,65,'Dưới vòm mộ Cụ'],
  [4,1.205,17.655,0,22.201,2.298,48,'Bàn thờ dưới vòm']
 ]
 // Close views west/east of the entrance and along the two banks. Same units as angles15.
 const gardenViews=[
  [1,-5.526,-6.354,-6.04,0,1.79,55,'Hàng rào cỏ · bên trái cổng'],
  [1,-10.54,-3.929,-19.13,.447,.663,56,'Dọc đường phía nhà gỗ'],
  [1,5.026,-6.991,6.87,.125,2.137,61,'Giàn hoa giấy · bên phải cổng'],
  [1,10.87,-4.274,22.716,-.863,.574,52,'Hàng rào cỏ · phía đền thờ'],
  [1,-1.2,6.87,1.3,-2.927,1.348,65,'Từ sân nhìn ra cổng'],
  [1,-13.23,-9.811,-7.291,-.169,1.594,56,'Nhìn từ bờ hồ'],
  [1,-16.361,-1.136,-19.001,.001,.766,55,'Cận cảnh hàng cỏ'],
  [1,-11.23,-6.468,-22.371,-8.942,.231,49,'Ven đường bờ hồ'],
  [1,0,-4.747,0,-.74,2.084,65,'Cổng gỗ nâu · nhìn chính diện'],
  [1,-2.091,-2.364,-1.315,-.588,1.426,53,'Cánh gỗ xếp và tay nắm đồng']
 ]
 // The height at each spot comes from the same collision grid as walking.
 const yardViews=[
  [6,-31.97,44.4,-51,44.35,2.28,51,'Nhà Kiếng · Hai khóm tre trước hiên'],
  [6,-30.58,43.71,-12.04,43.57,2.91,55,'Đền thờ · Mặt chính'],
  [6,-42.51,49.34,-46.12,53.37,1.89,59,'Nhà Kiếng · Khóm tre và cây tỉa'],
  [6,-41.18,41.67,-47.4,44.96,.96,55,'Nhà Kiếng · Bồn lá xòe'],
  [6,-38.7,121.45,-39.08,125.32,.93,63,'Khu mộ · Vườn cây phía sau'],
  [6,-3.92,89.24,-3.42,81.94,.10,62,'Hồ sen · Đường đá ven mương'],
  [6,-21.52,49.12,-17.19,51.63,1.66,56,'Đền thờ · Cây tỉa và lan can'],
  [6,-16.55,43.53,-17.31,39.55,1.42,64,'Đền thờ · Từ thềm chính nhìn ra sân'],
  [6,-42.27,59.18,-47.46,55.46,1.62,53,'Vườn phía bắc · Đèn và bụi tre'],
  [6,-45.73,57.69,-49.83,56.76,.92,45,'Bên hiên · Viền cây và thùng rác'],
  [6,-39.14,53.04,-43.53,59.02,1.05,49,'Lối ra hồ sen · Góc bồn cỏ'],
  [6,-20.29,48.63,-16.81,50.32,.686,47,'Đền thờ · Dải lá màu dọc chân đế'],
  [6,-18.99,56.86,-11.82,53.99,1.05,51,'Đền thờ · Dốc lên hiên phía hồ sen'],
  [6,-10.03,51.72,-11.72,53.37,1.32,47,'Đền thờ · Ô đá và chóp trụ'],
  [6,-5.82,32.03,-7.05,36.43,2.18,61,'Đền thờ · Bậc bên hông và chiếu nghỉ'],
  [6,-20.17,35.53,-18.09,35.97,.733,46,'Đền thờ · Chân chậu và đường viền'],
  [6,-23.95,57.21,-6.74,43.53,4.91,37,'Đền thờ · Mái ngói nhìn từ hồ sen'],
  [6,-24,43.535,-6.74,43.53,.91,45,'Đền thờ · Nhìn thẳng từ trên cao'],
  [6,-20.26,49.23,-13.69,46.263,7.33,31,'Đền thờ · Bờ mái và đầu ngói'],
  [6,-15.82,43.53,-12.91,43.53,3.33,76,'Đền thờ · Cửa chính và biển đề'],
  [6,-14.72,49.75,-11.67,47.91,2.96,54,'Đền thờ · Ô tròn và hiên gỗ'],
  [0,0,-2.107,-4.28,-4.28,2.00,69,'Đền thờ · Từ trong nhìn qua song cửa'],
  [6,-6,56.02,-4.01,66.75,0,55,'Vườn bên đền · Mặt bằng lối dạo'],
  [6,-14.27,69.89,-1.18,62.42,1.42,51,'Vườn bên đền · Nhìn từ hồ sen'],
  [6,-10.84,55.88,-3.4,63.88,.81,62,'Vườn bên đền · Từ đường dốc'],
  [6,-6.48,59.48,-2.642,64.29,.42,58,'Vườn bên đền · Phiến đá và viền hoa'],
  [6,1.95,66.33,9.93,70.86,.75,62,'Vườn bên đền · Lối qua cầu'],
  [6,3.14,68.43,-9.58,52.36,2.49,61,'Vườn bên đền · Nhìn về cửa hông'],
  [6,4.88,64.85,13.36,71.61,0.94,59,"Cầu nhỏ · Qua bờ bên kia"],
  [6,11.8,65.26,10.69,69.51,0.38,58,"Cầu nhỏ · Dầm và bờ đá"],
  [6,3.61,66.69,11.55,77.07,1.75,52,"Bờ đối diện · Dải hoa và mái đỏ"],
  [6,13.96,72.04,-4,57.73,2.13,65,"Cầu nhỏ · Nhìn về phía đền"],
  [6,10.74,69.52,5.1,78.7,0.18,62,"Giữa cầu · Bờ bắc"],
  [6,10.74,69.52,15.09,61.13,0.05,60,"Giữa cầu · Bờ nam"],
  [6,16.11,72.55,26.68,72.27,1.35,69,"Đường sau"],
  [6,-5,75.92,-8.23,86.7,0.91,68,"Lối phía tây"],
  [6,45.91,67.52,43.27,59.81,0.83,64,"Cầu vườn · Hai cây dừa"],
  [6,42.56,59.8,46.9,72.1,1.62,63,"Cầu vườn · Từ hàng dừa"],
  [6,24.1,56.17,38.9,61.15,1.24,61,"Đường vòng"],
  [6,46.26,75.58,33.32,73.93,1.17,65,"Đường về"],
  [6,-14.27,69.89,5.3,69.5,1.17,38,"Từ hồ nhìn về hai cầu"],
  [6,3.14,68.43,5.54,76.31,.07,56,"Bờ kè đá"],
  [6,4.88,64.85,6.45,67.96,1.12,55,"Chậu cây đầu cầu"],
  [6,42.56,59.8,46.07,68.115,.86,48,"Cầu vườn · Mặt bên"],
  [6,42.56,59.8,45.85,67.45,.34,55,"Lá súng dưới cầu"],
  [6,10.74,69.52,9.26,69.64,1.03,54,"Cầu nhỏ · Tay vịn"],
  [6,45.91,67.52,41.33,63.36,3.65,66,"Dừa ven nước"],
  [6,-6.48,59.48,-6.07,64.42,1.56,58,"Cây tỉa bên lối dạo"],
  [6,3.796,86.758,10.98,85.96,3.26,35,"Bên kia mương · Vườn và mái ngói"],
  [6,4.341,84.785,10.93,87.9,2.38,53,"Bên kia mương · Gạch thông gió"],
  [6,8.453,77.812,10.89,80.45,1.93,65,"Bên kia mương · Khung cửa và vách tôn"],
  [6,5.908,81.015,10.26,84.49,6.24,51,"Bên kia mương · Diềm mái và đầu đao"],
  [6,46.82,71.31,47.65,74.8,.18,58,"Cầu vườn · Chỗ nối với đường lát",5],
  [6,55.2,-2,61.1,-18,2.45,42,"Nhà Ông Cả Nhì Ngưu · Mái bên hông",30],
  [6,2.21,30.27,14.09,37.15,.11,48,"Cầu đỏ · Khúc gấp bờ kênh",5],
  [6,-14.6,23.69,-20.6,19.6,.65,54,"Hồ sen · Lối xuống cầu xanh",6],
  [6,6.65,52.8,6.1,44.4,.12,57,"Đền thờ · Thảm cỏ bên lan can",8],
  [6,-2.22,79.6,-.68,80.06,.115,52,"Bờ kè · Cụm đèn sát nước",8],
  [6,-9.3,106.4,-3.1,105,.12,55,"Khu mộ · Bờ đá phía sau",12],
  [6,31.68,27.01,13.87,27.01,.46,32,"Cầu đỏ · Từ quảng trường",33],
  [6,7.28,27.03,18.96,27,.85,54,"Cầu đỏ · Lối lát gạch",5],
  [6,20.30,28.21,14,27,.95,62,"Cầu đỏ · Nhìn về đền",33],
  [6,13.98,26.10,13.56,35,.05,67,"Cầu đỏ · Nhìn dọc kênh",5],
  [6,23.42,29.43,21.27,30.13,.44,47,"Cầu đỏ · Hoa văn tường cánh",33],
  [6,24.17,21.06,22.33,26.40,.09,63,"Quảng trường · Đường rẽ về phía cầu",5],
  [6,18.90,33.98,13.86,27.23,.57,55,"Bờ kênh · Nhìn ngang thân cầu",5],
  [6,22.53,62.00,25,64.10,.13,55,"Vườn bên đền · Góc kè trồng cỏ",8],
  [6,52.141,-17.392,57.86,-20.44,1.75,64,"Nhà Ông Cả · Sân gạch trước hiên",30],
  [6,58.778,-20.929,55.768,-19.325,1.72,75,"Nhà Ông Cả · Từ gian chính",14],
  [6,57.946,-16.622,57.53,-19.183,1.23,59,"Nhà Ông Cả · Bàn bát giác",14],
  [6,51.227,-21.574,53.306,-25.413,1.18,62,"Nhà Ông Cả · Chum ngoài hiên",30],
  [6,54.068,-11.077,56.11,-20.641,2.11,54,"Nhà Ông Cả · Góc nghiêng sân trước",30],
  [6,54.78,-18.799,50.625,-16.879,1.15,58,"Nhà Ông Cả · Hai chậu cảnh",30]
 ]
 const yardHelp='K đổi góc sân · WASD đi bộ'
 const sculptureViews=[
  [4,0,15.477,0,17.987,1.319,18,'Lư đồng quai rồng · trước mộ'],
  [4,.939,16.331,.171,17.99,1.347,14,'Quai rồng và hoa văn khảm'],
  [4,-1.072,19.44,-.083,22.413,2.37,32,'Đỉnh đồng và chân nến'],
  [4,1.172,19.337,2.707,22.368,1.872,34,'Lục bình gỗ · dưới vòm'],
  [4,1.806,5.046,0,7.635,.727,39,'Đài sen đá · sân trước'],
  [0,-.023,-.042,0,3.923,3.007,16,'Tượng đồng · chính diện'],
  [0,-1.211,1.394,0,3.924,3.045,18,'Tượng đồng · góc nghiêng'],
  [0,-.977,-.244,-2.008,1.797,.951,52,'Hạc và rùa đồng'],
  [0,-1.506,1.083,-1.802,1.797,1.604,37,'Đầu hạc · mào và mỏ'],
  [0,1.583,1.156,1.976,1.797,.132,23,'Mai rùa và chân hạc'],
  [5,0,-5.215,0,0,1.425,43,'Quảng trường · tượng Cụ'],
  [5,1.316,-2.346,0,-.08,2.511,33,'Tượng đá · nét mặt và nếp áo'],
  [0,-.032,-1.64,0,1.13,.861,42,'Lư tam túc · đền thờ'],
  [0,.68,-.472,.302,1.13,1.306,33,'Quai mây và dải hoa văn'],
  [0,-.124,-1.032,0,.879,.507,30,'Chân nghê và bệ chạm sen'],
  [0,.79,1.383,0,3.789,2.145,16,'Đỉnh đồng trên án thờ'],
  [0,.897,1.545,.04,3.355,1.749,15,'Kỷ trà men lam và ấm có quai'],
  [0,-1.588,1.315,-.851,3.94,2.15,17,'Đĩa quả trên đôn gỗ'],
  [0,1.35,1.037,1.027,3.787,2.27,27,'Bình bông và hoa huệ'],
  [0,-.958,.891,-.24,3.745,2.226,24,'Chân nến và đỉnh đồng'],
  [0,-3.25,.887,-2.96,2.04,1.088,25,'Khay nhang và đèn dầu'],
  [0,-3.32,.172,-2.979,1.84,.605,34,'Tủ gỗ · Quỹ tu bổ'],
  [0,2.98,.257,3.132,1.916,.347,18,'Mảng chạm sen dưới chân giá'],
  [0,3.39,.786,3.132,1.84,1.238,35,'Khung bằng xếp hạng'],
  [0,0,-2.44,0,3.25,1.688,50.6,'Chính điện · điểm 11 của tour 360°'],
  [0,1.061,.873,.16,3.692,2.186,44,'Giỏ lễ và bình hoa · điểm 11']
 ]
 const artHint='U đổi góc · I đổi lễ vật · WASD đi bộ'
 const roofViews24=[[-23.95,12.6,-57.21],[-6.74,32.08,-43.49],[-20.26,9.88,-49.23],null,null,null,[-4.01,31.99,-66.72],[-19.32,9.79,-79.6],null,null,null,null,null,[11.8,.477,-65.26],...Array(10).fill(null),[-20,8,-78],[2.5,.94,-74.6],[4.65,1.57,-65.93],[39,1.65,-61.99],[43.37,.81,-64.05],null,[46.03,1.97,-69.55],[-8.91,1.54,-63.51],[-9.72,8.41,-79.32],null,null,[4.22,5.92,-81.54]]
 let highEye24=null
 let angle15=-1,active15=false,gardenView=null
 function inspect15(index=(angle15+1)%angles15.length,view){
  angle15=index;gardenView=view||null
  const [id,u,v,U,V,h,l,title]=view||angles15[index]
  if(!id){
   const n=sculptureViews.indexOf(view)+1
   camera.userData.offerings=(!view&&index===3)||(n>=17&&n<=20)?'photo':'tour'
  }
  const [x,y,a,d]=[[-6.74,43.53,-90.3*pi/180,.941],[-31.39,32.485,0,0],[-30.4775,80.1175,0,0],[-34.675,-2.19,0,0],[-30.4775,97.09,0,0],[56.575,26.718,-pi/2,.628],[0,0,0,0]][id]
  if(!id)teleportRoom(0);else if(id===6&&view?.[8]){close6();zoom5=false;toggleMap(false);feet=0}else jump([2,4,1,6,0,8,2][id])
  const X=x+cos(a)*u-sin(a)*v,Z=-y-sin(a)*u-cos(a)*v
  if(safe(X,Z)){feet=height(X,Z);pos.set(X,feet*.01,Z)}
  const tx=x+cos(a)*U-sin(a)*V,tz=-y-sin(a)*U-cos(a)*V
  yaw=Math.atan2(tx-pos.x,pos.z-tz)
  pitch=Math.atan2(pos.y+1.602-h-d,Math.hypot(tx-pos.x,tz-pos.z))
  highEye24=roofViews24[yardViews.indexOf(view)-16]||null
  if(highEye24){
   const [px,py,pz]=highEye24
   yaw=Math.atan2(tx-px,pz-tz)
   pitch=Math.atan2(py-h,Math.hypot(tx-px,tz-pz))
  }
  active15=true;first=true;field10=l;camera.fov=l;camera.updateProjectionMatrix()
  $('aim').hidden=false
  person.rotation.y=-yaw;clearKeys();updateArea();mini();flag=true
  $('area').textContent=title;$('next').textContent=yardViews.includes(view)?yardHelp:sculptureViews.includes(view)?artHint:view?'Y dọc hàng cỏ · WASD đi bộ':'J đổi góc · WASD đi bộ'
  msg(view?title:title+' · '+(index+1)+'/'+angles15.length+' · J đổi góc',2.4)
 }
 $('angles15').onclick=()=>inspect15()
 $('court').onclick=()=>inspect15(0,yardViews[(yardViews.indexOf(gardenView)+1)%yardViews.length])
 $('statues').onclick=()=>inspect15(0,sculptureViews[active15?(sculptureViews.indexOf(gardenView)+1)%sculptureViews.length:0])
 function mode(){close6();zoom5=false;first=!first;$('aim').hidden=!first;flag=true;msg(first?'Góc nhìn thứ nhất':'Góc nhìn thứ ba',1.37)}
 function graphics(q,notice=true){
  if(notice)try{localStorage.setItem('langcu.detail.v8',String(q))}catch{}
  quality=q;qualityMode(q)
  const name=['Nhẹ','Cân bằng','Cao'][quality]
  $('level').textContent=name
  $('light').title='Three.js r'+T.REVISION+' · Đổi chế độ đồ họa'
  if(notice)msg('Three.js  ·  '+name+(hdr&&quality===2?'  ·  HDR và bóng tiếp xúc':''),2)
  flag=true
 }
 function level(){graphics((quality+1)%3)}
 $('mode').onclick=mode;$('light').onclick=level
 $('goMap').onclick=$('mini').onclick=()=>{markTab(false);toggleMap(true)};$('back').onclick=()=>toggleMap(false)
 map.onclick=e=>{if(e.target===map)toggleMap(false)}
 addEventListener('keydown',e=>{
  if(!$('loading').hidden||e.altKey||e.ctrlKey||e.metaKey)return
  if(waiting){
   if(/^(?:Key[WASD]|Shift(?:Left|Right)|Arrow(?:Up|Down|Left|Right))$/.test(e.code))keys[e.code]=1
   return
  }
  if(e.code==='Tab'&&(paused||!menu.hidden)){
   const panel=paused?map:menu
   const items=Array.from(panel.querySelectorAll('button:enabled,a[href]')).filter(el=>el.getClientRects().length)
   if(e.shiftKey&&document.activeElement===items[0]){e.preventDefault();items.at(-1).focus()}
   else if(!e.shiftKey&&document.activeElement===items.at(-1)){e.preventDefault();items[0].focus()}
   return
  }
  if(e.repeat)return
  if(!menu.hidden){
   if(e.code==='Escape'){toggleMenu(false);return}
   if(e.code==='Enter'||e.code==='Space'||e.code.startsWith('Arrow'))return
   toggleMenu(false)
  }
  if(!paused&&e.code==='KeyP'){next6();return}
  if((field10||view6)&&!paused&&['Escape','KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))close6()
  if(e.code==='KeyN'){if(paused&&interiorMenu)toggleMap(false);else openRooms();return}
  if(e.code==='KeyM')markTab(false)
  if(e.code==='KeyM'||e.code==='Escape'){toggleMap(e.code==='KeyM'?!paused:false);return}
  if(paused)return
  if(e.code==='KeyV'){zoom5=false;mode()}
  if(e.code==='KeyC'){detail10();return}
  if(e.code==='KeyK'){$('court').click();return}
  if(e.code==='KeyU'){$('statues').click();return}
  if(e.code==='KeyY'){inspect15(10,gardenViews[active15?(gardenViews.indexOf(gardenView)+1)%gardenViews.length:0]);return}
  if(e.code==='KeyJ'){inspect15();return}
  if(e.code==='KeyF'){inspect14();return}
  if(e.code==='KeyT'){inspect13();return}
  if(e.code==='KeyG'){exhibit12();return}
  if(e.code==='KeyB'){nextHouse();return}
  if(e.code==='KeyZ')inspect5()
  if(e.code==='KeyI'&&!e.repeat){
   const photo=camera.userData.offerings!=='photo'
   camera.userData.offerings=photo?'photo':'tour'
   flag=true
   msg(photo?'Lễ vật trong đền · theo ảnh cận':'Lễ vật trong đền · theo điểm 11 của tour 360°',2.5)
   return
  }
  if(e.code==='KeyQ')level()
  if(e.code==='KeyR')jump(nearest)
  if(e.code==='KeyH'){document.body.classList.toggle('cinema');flag=true}
  if(e.code==='KeyE'&&!$('tour').hidden)$('tour').click()
  keys[e.code]=1;keyStart=performance.now();flag=true
  if(e.code.startsWith('Arrow'))e.preventDefault()
 })
 addEventListener('keyup',e=>{if(!waiting&&keys[e.code]&&keyStart>last)update(Math.min(.178,(performance.now()-keyStart)/1000));delete keys[e.code]})
 addEventListener('blur',clearKeys)
 // Suppress stale movement and a large first delta on return from the VR reference.
 document.addEventListener('visibilitychange',()=>{
  clearKeys();last=performance.now();lastDraw=0;flag=true
 })
 btn.addEventListener('pointerdown',e=>{btn.setPointerCapture(e.pointerId);look=[e.pointerId,e.clientX,e.clientY]})
 btn.addEventListener('pointermove',e=>{
  if(look&&look[0]===e.pointerId){if(view6){turn6-=(e.clientX-look[1])*.004;tilt6=clamp(tilt6+(e.clientY-look[2])*.002,-.84,.95);look=[e.pointerId,e.clientX,e.clientY];flag=true;return}
   yaw+=(e.clientX-look[1])*(zoom5?.0024:.0051);pitch=clamp(pitch+(e.clientY-look[2])*(zoom5?.0017:.0036),-1.544,1.363);look=[e.pointerId,e.clientX,e.clientY];flag=true}
 })
 btn.onlostpointercapture=()=>look=null
 btn.addEventListener('wheel',e=>{if(field10){field10=clamp(field10*Math.exp(e.deltaY*.00074),active15?9:17,79)}else if(view6)scale6=clamp(scale6*Math.exp(e.deltaY*.00086),.35,1.55);else dist=clamp(dist+e.deltaY*.0036,1.78,8.87);flag=true;e.preventDefault()},{passive:false})
 const pad=$('walk')
 function joy(e){
  if(touch!==e.pointerId)return
  const b=pad.getBoundingClientRect();sticks.set((e.clientX-b.x-b.width/2)/42,(b.y+b.height/2-e.clientY)/42).clampLength(0,1)
  $('knob').style.transform='translate('+sticks.x*32+'px,'+-sticks.y*32+'px)'
 }
 pad.onpointerdown=e=>{close6();touch=e.pointerId;pad.setPointerCapture(touch);joy(e)};pad.onpointermove=joy
 pad.onlostpointercapture=()=>{touch=null;sticks.set(0,0);$('knob').style.transform='none'}
 function inspect5(){
  close6()
  if(!first)mode()
  zoom5=!zoom5;flag=true
  msg(zoom5?'Cận cảnh  ·  Z để trở về':'Góc nhìn thường',1.3)
 }
 $('inspect').onclick=inspect5
 function update(dt){
  if(view6){$('limit29').hidden=true;lens6();return}
  const lens=field10||(zoom5?23:58)
  if(camera.fov!==lens){camera.fov=damp(camera.fov,lens,18,dt);if(Math.abs(camera.fov-lens)<.06)camera.fov=lens;camera.updateProjectionMatrix();flag=true}
  const strafe=(keys.KeyD||0)-(keys.KeyA||0)+sticks.x
  const ahead=(keys.KeyW||keys.ArrowUp||0)-(keys.KeyS||keys.ArrowDown||0)+sticks.y
  if(highEye24&&(strafe||ahead)){
   close6();flag=true
  }
  yaw+=((keys.ArrowRight||0)-(keys.ArrowLeft||0))*dt*1.83
  const speed=keys.ShiftLeft||keys.ShiftRight||sticks.length()>.92?5.84:2.344
  let factor=speed/Math.max(1,Math.hypot(strafe,ahead))
  let vx=(sin(yaw)*ahead+cos(yaw)*strafe)*factor,vz=(-cos(yaw)*ahead+sin(yaw)*strafe)*factor
  vel.x=damp(vel.x,vx,12.9,dt);vel.y=damp(vel.y,vz,12.9,dt)
  const x0=pos.x,z0=pos.z
  let count=Math.ceil(dt*speed/.071)
  for(let i=0;i<count;i++){
   stepTo(pos.x+vel.x*dt/count,pos.z);stepTo(pos.x,pos.z+vel.y*dt/count)
  }
  const floor=height(pos.x,pos.z)*.01
  blob.position.set(pos.x-.037,Math.max(.06,floor+.022),pos.z-.029);blob.visible=!first
  pos.y=damp(pos.y,floor,23,dt)
  const physical=Math.hypot(pos.x-x0,pos.z-z0)/Math.max(dt,.00001)
  if(physical>.01){
   const dif=Math.atan2(-vel.x,-vel.y)-person.rotation.y;person.rotation.y+=Math.atan2(sin(dif),cos(dif))*(1-Math.exp(-15*dt))
  }
  animate(dt,physical,time)
  let ok=indoor?Math.min(2.36,dist):dist
  if(!first){
   for(let j=.26;j<ok;j+=.136){
    const x=pos.x-sin(yaw)*cos(pitch)*j,z=pos.z+cos(yaw)*cos(pitch)*j
    if(limits.barrier(x,z)||height(x,z)>320||Math.abs(height(x,z)-feet)>75||pos.y+1.46+sin(pitch)*j<.22+floor||(indoor&&1.46+sin(pitch)*j>([15,31,32].includes(indoor[1])?2.15:2.54))){ok=j-.14;break}
   }
  }
  arm=Math.min(ok,damp(arm,ok,11,dt));let r=first?0:arm
  person.visible=!first&&r>.96
  project(floor,indoor,physical,time)
  camera.position.set(pos.x-sin(yaw)*r*cos(pitch),pos.y+(first?1.602:1.47)+r*sin(pitch),pos.z+cos(yaw)*r*cos(pitch))
  if(highEye24)camera.position.fromArray(highEye24)
  camera.rotation.order='YXZ';camera.rotation.set(-pitch+(first?0:.077),-yaw,0,'YXZ')
  if(physical>.012||Math.abs(pos.y-floor)>.007||Math.abs(arm-ok)>.019||keys.ArrowLeft||keys.ArrowRight)flag=true
 }
 let lastDraw=0,lastHud=''
 async function enterZone(task){
  waiting=true
  $('hud').inert=true
  const timer=setTimeout(()=>{$('stream').hidden=false},120)
  try{
   await task
   flag=true;waiting=false;last=performance.now();$('hud').inert=false
  }catch(error){loadError(error)}
  finally{clearTimeout(timer);$('stream').hidden=true}
 }
 function frame(t){
  let dt=clamp((t-last)/1000,0,.19);last=t;time+=dt
  if(!paused&&!waiting&&!document.hidden){
   camera.userData.gardenTime=(camera.userData.gardenTime||0)+Math.min(dt,.08)
   update(dt)
   if(flag||t-lastDraw>(indoor?520:quality===2?64:quality===1?115:200)){
    const task=draw(view6?gaze6:pos,indoor,dt*1000)
    flag=false;lastDraw=t
    if(task)enterZone(task)
   }
   if(t>radTimer){
    const key=[pos.x,pos.z,view6,field10,active].join('|')
    if(lastHud!==key){updateArea();lastHud=key}
    else boundaryInfo()
    mini();radTimer=t+90
   }
  }
  if(t>toastUntil&&$('status').textContent)$('status').textContent=''
  requestAnimationFrame(frame)
 }
 await step(91,'Đang chuẩn bị ánh sáng…')
 let initial=1
 try{const saved=localStorage.getItem('langcu.detail.v8');if(['0','1','2'].includes(saved))initial=+saved}catch{}
 const houseBookmark=/^#nha(?:-(10|[1-9]))?$/.exec(location.hash)
 const requested12=/^#gian-(\d{1,2})$/.exec(location.hash)
 const entry12=requested12&&trail12.includes(+requested12[1])?+requested12[1]:null
 const detailBookmark=/^#chitiet(?:-(10|[1-9]))?$/.exec(location.hash)
 const school13=/^#lop-([1-8])$/.exec(location.hash)
 const exhibit14=/^#det-([1-9]|1[0-2])$/.exec(location.hash)
 const shrine15=/^#den-([1-9]|1[0-6])$/.exec(location.hash)
 const border16=/^#rao-([1-9]|10)$/.exec(location.hash)
 const yard21=/^#san-([1-9]|1[0-9]|2[0-9]|3[0-9]|4[0-9]|5[0-9]|6[0-9]|7[0-3])$/.exec(location.hash)
 const art17=/^#tuong-([1-9]|1[0-9]|2[0-6])$/.exec(location.hash)
 graphics(yard21||art17||border16||shrine15||exhibit14||school13||entry12!==null||detailBookmark||houseBookmark||['#ho-sao','#cao','#cay'].includes(location.hash)?2:initial,false)
 if(yard21)inspect15(0,yardViews[+yard21[1]-1]);else if(art17)inspect15(0,sculptureViews[+art17[1]-1]);else if(border16)inspect15(10,gardenViews[+border16[1]-1]);else if(shrine15)inspect15(+shrine15[1]-1);else if(exhibit14)inspect14(+exhibit14[1]-1);else if(school13)inspect13(+school13[1]-1);else if(entry12!==null)exhibit12(entry12);else if(detailBookmark){closeup10=Number(detailBookmark[1]||1)-2;detail10()}else if(location.hash==='#ho-sao'){jump(1);next6()}else if(location.hash==='#cay'){jump(4);first=true;$('aim').hidden=false;pitch=-.258}else if((houseBookmark&&Number(houseBookmark[1])>8)||(requested12&&entry12===null)){jump(4);warn()}else if(houseBookmark){houseIndex=Number(houseBookmark[1]||1)-2;nextHouse()}else jump(0)
 update(.016);mini()
 const initialZone=draw(view6?gaze6:pos,indoor)
 if(initialZone){
  await step(94,'Đang chuẩn bị khung hình đầu tiên…')
  await initialZone
 }
 await step(100,'Đã sẵn sàng')
 $('hud').inert=false;$('loading').hidden=true;msg(view6?'P đổi góc · Lăn chuột thu phóng · Esc đi bộ':touchMode.matches?'Dùng cần để đi, vuốt để nhìn quanh':'WASD để đi · Shift để chạy · Kéo chuột để xoay',3.6)
 requestAnimationFrame(frame)
}
main().catch(loadError)
