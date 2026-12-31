import * as T from 'three'

function leafCloud(seed, num = 16) {
 const v = [], nrm = [], uv = [], rgb = []
 function rand() { return (seed = seed * 16807 % 2147483647) / 2147483647 }
 for (let i = 0; i < num; i++) {
  const a = i * 2.39996
  const z = 1 - 2 * (i + 0.45) / num
  const d = Math.sqrt(Math.max(0, 1 - z * z))
  const u = new T.Vector3(d * Math.cos(a), d * Math.sin(a), z)
  const c = u.clone().multiplyScalar(0.60 + rand() * 0.46)
  const tangent = new T.Vector3(-Math.sin(a), Math.cos(a), 0.08).normalize()
  tangent.applyAxisAngle(u, (rand() - 0.5) * 2.1)
  const w = new T.Vector3().crossVectors(u, tangent).normalize()
  const len=num===6?.98+rand()*.326:.461+rand()*.43
  // Subtle depth AO (darker inside/bottom crown, brighter sunlit upper leaves)
  const ao = 0.62 + 0.34 * (z * 0.5 + 0.5) + 0.16 * (c.length() - 0.5)
  const jit = 0.86 + 0.28 * rand()
  const tone = ao * jit
  for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) {
   const p = c.clone().addScaledVector(tangent, x * len * 0.82).addScaledVector(w, y * len * 0.88).addScaledVector(u, (x * x + y * y) * 0.06 - 0.05)
   v.push(p.x, p.y, p.z)
   // Spherical crown-outward normal for lush volumetric 3D shading!
   const n = p.clone().normalize()
   nrm.push(n.x, n.y, n.z)
   uv.push(0.5 + x * 0.495, 0.5 + y * 0.495)
   // Slight warm tint at upper sunlit crown vs cool shadow depth below
   const warm = 0.5 + 0.5 * z
   rgb.push(tone * (0.94 + 0.16 * warm), tone * (1.02 + 0.08 * warm), tone * (0.86 - 0.06 * warm))
  }
 }
 const geo = new T.BufferGeometry()
 geo.setAttribute('position', new T.Float32BufferAttribute(v, 3))
 geo.setAttribute('normal', new T.Float32BufferAttribute(nrm, 3))
 geo.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
 geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
 return geo
}

export function forest(terrain, loader, arr) {
 const clock = { value: 0 }
 const sunDir = new T.Vector3(24, 44, 19).normalize()

 const batches = [0, 1, 2, 3].map((k) => {
  const tex = loader.load(VL[k===1?'RL_Leaf_TinyB':k===3?'RL_Leaf_BroadA':'canopy'+k])
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  const m = new T.MeshBasicMaterial({ map: tex, vertexColors: true, alphaTest: k%2?.374:.461, side: T.DoubleSide })
  m.onBeforeCompile = shader => {
   shader.uniforms.treeTime = clock
   shader.uniforms.uSun = { value: sunDir }
   shader.vertexShader =
    'uniform float treeTime;\nvarying vec3 vWorldN;\nvarying vec3 vViewPos;\n' +
    shader.vertexShader.replace(
     '#include <begin_vertex>',
     `#include <begin_vertex>
      float sway = (.032*sin(treeTime*1.05 + instanceMatrix[3].y*0.6 + position.z*2.1)
                  + .012*cos(treeTime*2.1 + instanceMatrix[3].x*0.9 + position.x*2.4));
      transformed.x += sway * (0.35 + uv.y * 0.65);
      vec3 localN = normalize(normal);
      vWorldN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * localN);
     `
    ).replace(
     '#include <project_vertex>',
     `#include <project_vertex>
      vViewPos = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;`
    )
   shader.fragmentShader =
    'uniform vec3 uSun;\nvarying vec3 vWorldN;\nvarying vec3 vViewPos;\n' +
    shader.fragmentShader.replace(
     '#include <map_fragment>',
     `#include <map_fragment>
      // Soft volumetric hemisphere + wrapped sunlight + subsurface foliage translucency
      vec3 n = normalize(vWorldN);
      float ndl = dot(n, uSun);
      float wrap = clamp((ndl + 0.55) / 1.55, 0.0, 1.0);
      float hemi = 0.5 + 0.5 * n.y;
      vec3 skyFill = mix(vec3(0.42, 0.50, 0.38), vec3(0.86, 0.94, 0.96), hemi);
      vec3 sunCol = vec3(1.18, 1.12, 0.92);
      vec3 viewDir = normalize(cameraPosition - vViewPos);
      float sss = pow(clamp(dot(-viewDir, uSun), 0.0, 1.0), 3.0) * (1.0 - 0.5 * hemi);
      vec3 light = skyFill * 0.66 + sunCol * wrap * 0.68 + vec3(0.32, 0.42, 0.14) * sss * 0.55;
      // Subtle edge alpha feathering against bright sky
      float radial = length(vMapUv - 0.5);
      diffuseColor.a *= mix(1.0, 0.82, smoothstep(0.36, 0.50, radial));
      float grain8=sin(floor(vViewPos.x*.113)*3.4+floor(vViewPos.z*.113)*8.27);
      float var8=sin(vViewPos.x*.722+vViewPos.z*.361+vViewPos.y*.345);
      float low8=smoothstep(-.5,.89,n.y);
      float sun8=smoothstep(.05,.88,ndl);
      vec3 tone8=mix(vec3(.662,.751,.906),vec3(1.086,.936,.781),.5+.5*grain8);
      diffuseColor.rgb*=tone8*mix(vec3(.459,.554,.743),vec3(1.19,1.23,.957),sun8*.64+.36*low8);
      diffuseColor.rgb*=light*(.85+.16*var8);
      diffuseColor.rgb+=vec3(.006,.013,.015)+sun8*sss*vec3(.029,.04,.018);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.254,.625,.121))),.11);
     `
    )
  }
  const o = new T.InstancedMesh(leafCloud(36392 + 459 * k), m, 1450)
  o.layers.enable(7);o.frustumCulled = false
  o.count = 0
  terrain.add(o)
  return o
 })

 const far = batches.slice(2).map((b, i) => {
  const mesh = new T.InstancedMesh(leafCloud(417 + i * 211, 6), b.material, 1450)
  mesh.layers.enable(7);mesh.frustumCulled = false
  mesh.count = 0
  terrain.add(mesh)
  return mesh
 })

 // Crisp close-range real botanical leaf sprigs for nearby crowns
 const sprigs = ['RL_Leaf_BroadA', 'RL_Leaf_TinyB'].map((atlas, k) => {
  const texture = loader.load(VL[atlas])
  texture.colorSpace = T.SRGBColorSpace
  const mat = new T.MeshBasicMaterial({ map: texture, vertexColors: true, alphaTest: 0.44, side: T.DoubleSide })
  mat.onBeforeCompile = s => {
   s.uniforms.time5 = clock
   s.vertexShader = 'uniform float time5;\n' + s.vertexShader.replace(
    '#include <begin_vertex>',
    `#include <begin_vertex>
     transformed.x += uv.y*uv.y*.032*sin(time5*1.05+instanceMatrix[3].x*.7+position.z*2.);
     transformed.z += uv.y*.020*cos(time5*.64+instanceMatrix[3].y+position.x*2.);`
   )
  }
  const v = [], uv = [], colors = []
  for (let j = 0; j < 26; j++) {
   const a = 2.39996 * j + k * 1.712, z = (j + 0.5) / 13.0 - 1, r = Math.sqrt(Math.max(0, 1 - z * z))
   const n = new T.Vector3(r * Math.cos(a), r * Math.sin(a), z)
   const u = new T.Vector3(-Math.sin(a), Math.cos(a), 0.12 * Math.sin(41 * a))
   const anchor = n.clone().multiplyScalar(0.84 + 0.16 * Math.sin(j * 41))
   const axis = n.clone().add(new T.Vector3(Math.sin(j * 97) * 0.4, Math.cos(j * 58) * 0.4, -0.26)).normalize()
   u.applyAxisAngle(axis, 0.89 * Math.sin(15 * j))
   const length = 0.371 + 0.181 * (0.5 + 0.5 * Math.cos(j * 1.87))
   const green = 0.49 + 0.28 * z + 0.15 * Math.cos(j * 31)
   for (const [l, t] of [[-1, 0], [1, 0], [1, 1], [-1, 0], [1, 1], [-1, 1]]) {
    const p = anchor.clone().addScaledVector(axis, length * t).addScaledVector(u, l * length * 0.46)
    v.push(p.x, p.y, p.z)
    uv.push(0.5 + 0.49 * l, t)
    colors.push(green * 0.78, green * 0.90, green * 0.74)
   }
  }
  const g = new T.BufferGeometry()
  for (const [name, values, size] of [['position', v, 3], ['uv', uv, 2], ['color', colors, 3]]) g.setAttribute(name, new T.Float32BufferAttribute(values, size))
  const mesh = new T.InstancedMesh(g, mat, 480)
  mesh.count = 0
  mesh.frustumCulled = false
  terrain.add(mesh)
  return mesh
 })

 // A reduced occluder follows each crown. The visible leaves keep their cut-out texture.
 const occluder=new T.InstancedMesh(new T.IcosahedronGeometry(.799,0),new T.MeshBasicMaterial({colorWrite:false,depthWrite:false}),1550)
 occluder.castShadow=true;occluder.frustumCulled=false;occluder.count=0;occluder.renderOrder=88;terrain.add(occluder)
 const all = batches.concat(far, sprigs,[occluder])
 const crowns = []
 let count = 0
 function add(x, y, z, w, h, k) {
  const angle = Math.sin(count) * 5
  const mtx = new T.Matrix4().makeRotationZ(angle)
  mtx.scale(new T.Vector3(w, w, h))
  mtx.setPosition(x, y, z)
  crowns.push([x, -y, mtx, k])
  count++
 }
 for (const a of LC.meta) {
  if (a[2] === 'Lòng tán') {
   for (const m of a[5]) {
    const w = Math.hypot(m[0], m[1])
    add(m[12], m[13], m[14], w, Math.abs(m[10]), 2 + count % 2)
   }
  }
 }
 const connected = crowns.length
 for (const [x, y, h, w, l] of LC.trees) {
  if(l>=13)add(x,y,h*.42,w*.54,h*.49,2)
 }
 return function (x, z, fwd, q) {
  clock.value = performance.now() * 0.00127
  for (const b of all) b.count = 0
  const radius = 37 * q
  for (let idx = 0; idx < crowns.length; idx++) {
   const [xx, zz, m, k] = crowns[idx]
   const dx = xx - x, dz = zz - z, dp = fwd.x * dx + fwd.z * dz
   const ds = dx * dx + dz * dz
   if(ds<29*29&&occluder.count<1550)occluder.setMatrixAt(occluder.count++,m)
   if (dp < -8 || Math.abs(fwd.x * dz - fwd.z * dx) > dp * 1.48 + 16) continue
   if (ds > radius * radius) {
    if (idx < connected && ds < (88 * q) ** 2) {
     const b = far[k - 2]
     if (b.count < 1450) b.setMatrixAt(b.count++, m)
    }
    continue
   }
   if (ds < (18.6 * q) ** 2) {
    const o = sprigs[idx % 2]
    if (o.count < 480) o.setMatrixAt(o.count++, m)
   }
   const b = batches[k]
   if (b.count < 1450) b.setMatrixAt(b.count++, m)
  }
  for (const b of all) {
   b.visible = b.count > 0
   if(b.count){
    b.instanceMatrix.clearUpdateRanges();b.instanceMatrix.addUpdateRange(0,b.count*16)
    b.instanceMatrix.needsUpdate = true
   }
  }
 }
}
