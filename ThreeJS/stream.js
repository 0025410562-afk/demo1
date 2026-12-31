// Keep classic script packs usable from both file:// and a GitHub Pages subdirectory.
function script(name,global){
 if(window[global])return Promise.resolve()
 return new Promise((resolve,reject)=>{
  const node=document.createElement('script')
  node.src=name
  node.onload=()=>window[global]?resolve():node.onerror()
  node.onerror=()=>reject(new Error('Không nạp được '+name))
  document.head.append(node)
 })
}

// Preload just outside the original display range. Never let the camera show
// unfinished surfaces, even on a bookmark, a map jump or a change of quality.
function zone(x,z,range,prepare){
 let ready=false,task
 return (eye,q)=>{
  if(ready)return
  const d=(eye.x-x)**2+(eye.z-z)**2
  const radius=range(q)
  if(d>(radius+10)**2)return
  if(!task){
   task=prepare().then(()=>{ready=true})
   // Speculative downloads may fail while the user is still walking away.
   task.catch(()=>{task=null})
  }
  if(d<=radius*radius)return task
 }
}
export function streamInteriors(prepareTemple,prepareGallery){
 const temple=zone(-6.74,-43.53,q=>38*[.76,1,1.23][q],async()=>{
  await script('DenTho15.js','DEN15')
  await prepareTemple(window.DEN15)
  delete window.DEN15
 })
 // Includes the 15.8 m exhibit visibility radius plus the extents of all five displays.
 const gallery=zone(-89.46,-52.07,()=>32,async()=>{
  await Promise.all([script('LopHoc13.js','G13'),script('DetVai14.js','G14')])
  await prepareGallery()
  delete window.G13
  delete window.G14
 })
 return (eye,q)=>temple(eye,q)||gallery(eye,q)
}
