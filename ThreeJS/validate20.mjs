import {sculptures17} from './art17.js'
import * as T from 'three'
import fs from 'node:fs'
import vm from 'node:vm'
import zlib from 'node:zlib'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const scope={window:{}}
const file=fs.existsSync('../Choi3D/KhongGian.js')?'../Choi3D/KhongGian.js':'v8/KhongGian.js'
vm.runInNewContext(fs.readFileSync(file,'utf8'),scope)
const grid=zlib.inflateSync(Buffer.from(scope.window.LC.grid,'base64'))
const at=(x,y)=>grid[Math.round((184-y)*10)*4000+Math.round((184+x)*10)]
let root,seq=[],name
const noop=()=>{}
sculptures17({wood:new T.MeshStandardMaterial(),china:new T.MeshStandardMaterial(),leaf:new T.MeshStandardMaterial(),glass:new T.MeshPhongMaterial({transparent:true}),getRoot:()=>root,group(n){root=new T.Group();name=n},box:noop,contact:noop,sign:noop,finish(){
 const g=root.children[0].geometry
 for(const a of Object.values(g.attributes))if(!a.array.every(Number.isFinite))throw Error('invalid '+name)
 if(g.index.array.some(i=>i>=g.attributes.position.count))throw Error('out of bounds')
 g.computeBoundingBox()
 let b=g.boundingBox
 const atDist=[0,6.35,36].map(x=>{
  const pos=g.boundingSphere.center.clone().applyQuaternion(root.quaternion).add(root.position)
  root.userData.sculptLOD({fov:58,position:new T.Vector3(x+pos.x,2,-pos.y)},2)
  if(g.drawRange.start+g.drawRange.count>g.index.count||!g.drawRange.count)throw Error('invalid range')
  return g.drawRange.count/3
 })
 if(!(atDist[0]>atDist[1]&&atDist[1]>atDist[2]))throw Error('LOD '+name)
 console.log(name,atDist,b.min.toArray().map(x=>x.toFixed(3)),b.max.toArray().map(x=>x.toFixed(3)))
 seq.push(name)
}})
if(seq.length!==21)throw Error(seq.length+' stations')
for(let [x,y,r] of [[-30.4775,104.725,.86],[-30.4775,115.077,.26],[-30.4775,117,.55],[-27.65,119.464,.27],[-33.303,119.464,.27],[56.575,26.718,.6],[-4.953,41.51,.165],[-4.953,45.53,.165]]){
 if(at(x,y)<254)throw Error('Walkable object centre at '+x+' '+y)
}
