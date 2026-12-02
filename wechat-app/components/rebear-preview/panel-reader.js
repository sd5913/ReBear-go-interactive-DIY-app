'use strict'

// Identify cloth panels by continuous position + UV edges, so duplicated
// vertices at normal boundaries cannot turn one panel into small fragments.
function readPanelModel(buffer, panels, baseColor = [.67,.76,.83]) {
  const view = new DataView(buffer)
  if (view.getUint32(0, true) !== 0x46546c67 || view.getUint32(4, true) !== 2) throw new Error('Invalid panel GLB')
  const length = view.getUint32(12, true)
  const doc = JSON.parse(decodeURIComponent(Array.from(new Uint8Array(buffer, 20, length), b => '%' + b.toString(16).padStart(2, '0')).join('')))
  const base = length + 28
  function attribute(index) {
    const a = doc.accessors[index], v = doc.bufferViews[a.bufferView]
    const width = {SCALAR: 1, VEC2: 2, VEC3: 3}[a.type]
    const bytes = {5121: 1, 5123: 2, 5125: 4, 5126: 4}[a.componentType]
    const read = {5121: 'getUint8', 5123: 'getUint16', 5125: 'getUint32', 5126: 'getFloat32'}[a.componentType]
    if (!width || !read) throw new Error('Unsupported panel GLB attribute')
    const start = base + (v.byteOffset || 0) + (a.byteOffset || 0), stride = v.byteStride || width * bytes
    return Array.from({length: a.count * width}, (_, i) => view[read](start + Math.floor(i / width) * stride + (i % width) * bytes, true))
  }
  function transform(node, p, normal = false) {
    const scale = node.scale || [1, 1, 1], q = node.rotation || [0, 0, 0, 1]
    const v = p.map((x, i) => normal ? x / scale[i] : x * scale[i])
    const [x,y,z] = v, [qx,qy,qz,qw] = q
    const ix=qw*x+qy*z-qz*y, iy=qw*y+qz*x-qx*z, iz=qw*z+qx*y-qy*x, iw=-qx*x-qy*y-qz*z
    const result=[ix*qw-iw*qx-iy*qz+iz*qy,iy*qw-iw*qy-iz*qx+ix*qz,iz*qw-iw*qz-ix*qy+iy*qx]
    return result.map((x,i) => normal ? x / (Math.hypot(...result) || 1) : x + (node.translation || [0,0,0])[i])
  }
  const parts = [], found = new Set()
  for (const node of doc.nodes || []) {
    const expected = panels.filter(p => p.node === node.name)
    if (!expected.length || node.mesh === undefined) continue
    for (const primitive of doc.meshes[node.mesh].primitives) {
      if (primitive.mode !== undefined && primitive.mode !== 4) throw new Error('Model must use triangles')
      const pos=attribute(primitive.attributes.POSITION), normal=attribute(primitive.attributes.NORMAL), uv=attribute(primitive.attributes.TEXCOORD_0)
      const ids=primitive.indices === undefined ? Array.from({length:pos.length/3},(_,i)=>i) : attribute(primitive.indices)
      const parent=Array.from({length:ids.length/3},(_,i)=>i), edges=new Map()
      function root(i){while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i]}return i}
      const key=i=>[...pos.slice(i*3,i*3+3),...uv.slice(i*2,i*2+2)].map(v=>Math.round(v*1e6)).join(',')
      for(let t=0;t<parent.length;t++){
        const tri=ids.slice(t*3,t*3+3)
        for(let j=0;j<3;j++){
          const edge=[key(tri[j]),key(tri[(j+1)%3])].sort().join('|')
          if(edges.has(edge))parent[root(t)]=root(edges.get(edge));else edges.set(edge,t)
        }
      }
      const groups=new Map()
      for(let t=0;t<parent.length;t++){const r=root(t);if(!groups.has(r))groups.set(r,[]);groups.get(r).push(...ids.slice(t*3,t*3+3))}
      for(const indices of groups.values()){
        const bounds=[Infinity,Infinity,-Infinity,-Infinity]
        for(const i of indices){bounds[0]=Math.min(bounds[0],uv[i*2]);bounds[1]=Math.min(bounds[1],uv[i*2+1]);bounds[2]=Math.max(bounds[2],uv[i*2]);bounds[3]=Math.max(bounds[3],uv[i*2+1])}
        const p=expected.find(p=>p.bounds.every((v,i)=>Math.abs(v-bounds[i])<1e-5))
        if(!p || found.has(p.id))throw new Error('Unexpected model UV panel: '+node.name)
        found.add(p.id)
        const textureBounds = p.pieceBounds || bounds
        parts.push({id:p.id,pieceId:p.pieceId||p.id,group:p.group,label:p.label,side:p.id.includes('bottom')?'back':'front',base:baseColor,
          pos:new Float32Array(indices.flatMap(i=>transform(node,pos.slice(i*3,i*3+3)))),
          normal:new Float32Array(indices.flatMap(i=>transform(node,normal.slice(i*3,i*3+3),true))),
          uv:new Float32Array(indices.flatMap(i=>[(uv[i*2]-textureBounds[0])/(textureBounds[2]-textureBounds[0]),(uv[i*2+1]-textureBounds[1])/(textureBounds[3]-textureBounds[1])]))})
      }
    }
  }
  if(found.size!==panels.length)throw new Error('Incomplete panel model')
  const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity]
  for(const p of parts)for(let i=0;i<p.pos.length;i++){lo[i%3]=Math.min(lo[i%3],p.pos[i]);hi[i%3]=Math.max(hi[i%3],p.pos[i])}
  const center=lo.map((v,i)=>(v+hi[i])/2),scale=1.18/Math.max(...hi.map((v,i)=>v-lo[i]))
  for(const p of parts)for(let i=0;i<p.pos.length;i++)p.pos[i]=(p.pos[i]-center[i%3])*scale+(i%3===1?.91:0)
  return parts
}
module.exports = { readPanelModel }
