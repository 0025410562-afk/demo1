// Compact a visible prefix without re-uploading identical transforms.
// Only use with immutable source matrices (one color per matrix).
export function appendInstance(mesh,matrix,color){
 const state=mesh.userData.stable??={order:[],dirty:false}
 const i=mesh.count++
 if(state.order[i]===matrix)return
 state.order[i]=matrix
 state.dirty=true
 mesh.setMatrixAt(i,matrix)
 if(color)mesh.setColorAt(i,color)
}

export function uploadInstances(mesh){
 mesh.visible=!!mesh.count
 if(!mesh.visible)return
 const state=mesh.userData.stable
 if(state&&!state.dirty)return
 if(state)state.dirty=false
 for(const attr of [mesh.instanceMatrix,mesh.instanceColor]){
  if(!attr)continue
  attr.clearUpdateRanges()
  attr.addUpdateRange(0,mesh.count*attr.itemSize)
  attr.needsUpdate=true
 }
}
