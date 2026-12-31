// Keep the visitor at the surveyed coordinate. Move only the numbered
// labels, with a small leader back to the exact spot on a narrow map.
export function mapPins(poster,user){
 const items=Array.from(poster.querySelectorAll('button'),button=>{
  const link=document.createElement('span')
  link.className='leader'
  poster.insertBefore(link,user)
  return {button,link,u:parseFloat(button.style.left)/100,v:parseFloat(button.style.top)/100}
 })
 function layout(){
  const width=poster.clientWidth,height=poster.clientHeight
  if(!width||!height)return
  const r=items[0].button.offsetWidth*.5
  const points=items.map(({u,v})=>({x:u*width,y:v*height,r}))
  points.push({x:parseFloat(user.style.left)*width/100,y:parseFloat(user.style.top)*height/100,r:10,fixed:true})
  for(let pass=0;pass<24;pass++){
   for(let i=0;i<items.length;i++){
    const a=points[i]
    for(let j=i+1;j<points.length;j++){
     const b=points[j],dx=b.x-a.x,dy=b.y-a.y
     const distance=Math.hypot(dx,dy),overlap=a.r+b.r+4-distance
     if(overlap<=0)continue
     const shift=b.fixed?overlap:overlap*.5
     const x=distance?shift*dx/distance:shift,y=distance?shift*dy/distance:0
     a.x-=x;a.y-=y
     if(!b.fixed){b.x+=x;b.y+=y}
    }
   }
  }
  items.forEach(({button,link,u,v},i)=>{
   const {x,y}=points[i],dx=x-u*width,dy=y-v*height
   button.style.left=x+'px';button.style.top=y+'px'
   const d=Math.hypot(dx,dy)
   link.hidden=d<=r
   if(!link.hidden)Object.assign(link.style,{left:u*100+'%',top:v*100+'%',width:d+'px',transform:'rotate('+Math.atan2(dy,dx)+'rad)'})
  })
 }
 new ResizeObserver(layout).observe(poster)
 return layout
}
