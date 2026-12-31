import * as T from 'three'
import assert from 'node:assert/strict'
import {createSanctuaryModel} from './shrine15.js'
import {lotus20, inscription20, radiance20} from './measured20.js'

assert.equal(lotus20.length,1)
assert.ok(lotus20[0].length>50)
assert.ok(inscription20.length>=7)
assert.equal(atob(radiance20).length,6*64*64*3)
const gradient=()=>({addColorStop(){}})
const ctx=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient},{get:(t,p)=>t[p]??(()=>{})})
globalThis.document={createElement:()=>({getContext:()=>ctx})}
globalThis.window={DEN15:{}}
T.TextureLoader.prototype.load=()=>new T.Texture()
const root=new T.Group(),camera=new T.PerspectiveCamera()
const show=createSanctuaryModel(root,{tune:m=>m,native:()=>new T.MeshStandardMaterial()})
camera.position.set(-6.74,2.54,-43.53)
const batches=root.children.filter(g=>g.position.x===-6.74)
const variants=batches.filter(g=>g.userData.setting)
assert.ok(variants.length>=6)
for(const q of [0,1,2]){
 for(const mode of ['photo','tour']){
  camera.userData.offerings=mode;show(camera,q)
  for(const v of variants)assert.equal(v.visible,mode===v.userData.setting,v.name)
 }
}
for(const g of batches){
 const bb=new T.Box3()
 g.traverse(m=>{
  if(!m.isMesh)return
  const geo=m.geometry,vertex=geo.attributes.position
  for(const v of Object.values(geo.attributes)){
   assert.equal(v.count,vertex.count,g.name)
   assert.ok(v.array.every(Number.isFinite),g.name)
  }
  if(geo.index)assert.ok(geo.index.array.every(j=>j<vertex.count),g.name)
  geo.computeBoundingBox()
  m.updateMatrix()
  if(!m.material.name.includes('Tiếp xúc'))bb.union(geo.boundingBox.clone().applyMatrix4(m.matrix))
 })
 const range=[...bb.min.toArray(),...bb.max.toArray()].map(x=>x.toFixed(3))
 if(/^(Quỹ tu bổ|Giá gỗ|Bên tủ|360VR|Ảnh cận)/.test(g.name))console.log(g.name,range.join(' '))
 if(g.name.startsWith('Bên tủ'))assert.ok(bb.min.z>=.8964&&bb.min.x>=-3.312&&bb.max.x<=-2.646&&bb.min.y>=1.804&&bb.max.y<=2.306)
 if(g.name.startsWith('360VR'))assert.ok(bb.min.z>=1.6373&&bb.max.z<2.64)
}
camera.position.set(46,2.54,-31)
show(camera,2)
assert.ok(variants.every(m=>!m.visible))
console.log('OK',batches.length,'interior groups, 3 levels, both settings, distance culling, valid attributes and mesh indices')
