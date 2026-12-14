import * as T from './three.mjs'
import {presets} from './photo-match.mjs'
import {buildProduct,measure} from './product-geometry.mjs'
export const library=new Map()
const prepared=new Map()
export function productDB(op,row){
 return new Promise((resolve,reject)=>{
   const request=indexedDB.open('roomwalk-products',1)
   request.onupgradeneeded=()=>request.result.createObjectStore('products',{keyPath:'uid'})
   request.onerror=()=>reject(request.error)
   request.onsuccess=()=>{
    const db=request.result,tx=db.transaction('products',op==='put'?'readwrite':'readonly')
    let r=tx.objectStore('products')[op](row)
    tx.oncomplete=()=>{db.close();resolve(r.result)}
    tx.onabort=()=>{db.close();reject(tx.error)}
   }
 })
}
export async function restoreProducts(){
 try{for(const p of await productDB('getAll'))library.set(p.uid,p)}catch{}
}
export function pictureSrc(url){
 if(!url)return ''
 if(url.startsWith('https:'))return '/api/product-image?src='+encodeURIComponent(url)
 return /^(?:blob:|data:image\/)/.test(url)||url.startsWith('/tour/products/')?url:''
}
export async function smallPhoto(input){
 const src=typeof input==='string'?pictureSrc(input):URL.createObjectURL(input)
 try{
  const im=new Image()
  await new Promise((ok,no)=>{im.onload=ok;im.onerror=no;im.src=src})
  const c=document.createElement('canvas'),r=Math.min(1,960/Math.max(im.width,im.height))
  c.width=Math.round(im.width*r);c.height=Math.round(im.height*r)
  const ctx=c.getContext('2d')
  ctx.drawImage(im,0,0,c.width,c.height)
  const transparent=ctx.getImageData(0,0,1,1).data[3]<240
  return c.toDataURL(transparent?'image/png':'image/jpeg',.9)
 }finally{if(typeof input!=='string')URL.revokeObjectURL(src)}
}
async function extract(src){
 const im=new Image()
 await new Promise((ok,no)=>{im.onload=ok;im.onerror=()=>no(Error('사진을 읽을 수 없습니다.'));im.src=pictureSrc(src)})
 const c=document.createElement('canvas'),n=168;c.width=c.height=n
 const ctx=c.getContext('2d',{willReadFrequently:true})
 ctx.drawImage(im,0,0,n,n)
 const a=ctx.getImageData(0,0,n,n).data,base=[0,0,0,0]
 for(const i of [0,n-1,n*(n-1),n*n-1])for(let j=0;j<4;j++)base[j]+=a[i*4+j]/4
 let x0=n,y0=n,x1=0,y1=0,total=0
 const mask=new Uint8Array(n*n),sum=[0,0,0]
 for(let i=0;i<n*n;i++){
  const j=i*4,x=i%n,y=Math.floor(i/n)
  const dif=Math.hypot(a[j]-base[0],a[j+1]-base[1],a[j+2]-base[2])
  if(a[j+3]<90||(base[3]>200&&dif<18))continue
  x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1)
  mask[i]=1;total++
  for(let k=0;k<3;k++)sum[k]+=a[j+k]
 }
 if(total<80)throw Error('제품 윤곽을 찾지 못했어요. 단색 배경의 사진을 선택해 주세요.')
 const color='#'+sum.map(v=>Math.min(247,Math.round(v/total*1.045)).toString(16).padStart(2,'0')).join('')
 const tex=new T.Texture(im);tex.colorSpace=T.SRGBColorSpace;tex.needsUpdate=true
 function spans(y){
  const k=Math.min(n-1,Math.floor(y0+y*(y1+1-y0))),width=x1-x0+1
  const pieces=[]
  for(let x=x0;x<=x1;){
   if(!mask[k*n+x]){x++;continue}
   const l=x
   while(x<=x1&&(mask[k*n+x]||x<x1&&mask[k*n+x+1]))x++
   if(x-l>=2)pieces.push([l-x0,x-x0].map(v=>v/width))
  }
  return pieces.slice(0,14)
 }
 return {spans,color,tex,u:t=>(x0+t*(x1+1-x0))/n,v:t=>1-(y0+t*(y1+1-y0))/n}
}
export async function swatch(src){const info=await extract(src);info.tex.dispose();return info.color}
// Orthographic silhouette intersection by horizontal strips. Front and right images
// are normalized separately to the physical bounding box supplied by the user.
async function contours(row){
 const a=await extract(row.front),b=row.side?await extract(row.side):null
 const mesh=new T.Group(),parts=Array.from({length:3},()=>({pts:[],uv:[],idx:[]}))
 function quad(i,corners,side=false){
  const stream=parts[i],off=stream.pts.length/3,src=i===1?b:a
  for(const [x,y,z] of corners){
   stream.pts.push(x-.5,1-y,.5-z)
   stream.uv.push(src.u(side?z:x),src.v(y))
  }
  stream.idx.push(off,off+1,off+2,off+2,off+3,off)
 }
 const count=144
 for(let k=0;k<count;k++){
   const t=k/count,m=(k+.5)/count,u=(k+1)/count,front=a.spans(m),depth=b?b.spans(m):[[0,1]]
   for(const [l,r] of front)for(const [z,f] of depth){
    quad(0,[[l,t,z],[l,u,z],[r,u,z],[r,t,z]])
    quad(0,[[r,t,f],[r,u,f],[l,u,f],[l,t,f]])
    for(let x of [l,r])quad(b?1:2,[[x,t,z],[x,t,f],[x,u,f],[x,u,z]],true)
    for(let y of [t,u])quad(2,[[l,y,z],[r,y,z],[r,y,f],[l,y,f]])
   }
 }
 parts.forEach(({pts,uv,idx},i)=>{
  if(!pts.length)return
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
  const m=new T.MeshStandardMaterial({color:i===2?row.color||a.color:0xffffff,map:i===2?null:i===1?b.tex:a.tex,side:T.DoubleSide,roughness:.74,alphaTest:.24})
  mesh.add(new T.Mesh(g,m))
 })
 if(!mesh.children.length)throw Error('두 사진의 윤곽이 겹치지 않아요. 사진을 확인해 주세요.')
 return measure(mesh)
}
let decoder
export async function loadModel(bytes){
 if(bytes.byteLength>24*1024*1024)throw Error('24MB 이하의 GLB를 사용해 주세요.')
 const dv=new DataView(bytes)
 if(dv.byteLength<20||dv.getUint32(0,true)!==0x46546c67||dv.getUint32(4,true)!==2||dv.getUint32(8,true)!==dv.byteLength)throw Error('정상적인 GLB 2.0 파일이 필요해요.')
 const json=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,dv.getUint32(12,true))))
 for(let asset of [...(json.buffers||[]),...(json.images||[])])if(asset.uri&&!/^data:(image\/(png|jpeg|webp)|application\/octet-stream);base64,/i.test(asset.uri))throw Error('텍스처를 파일 안에 포함한 GLB를 사용해 주세요.')
 if((json.nodes||[]).length>6000||(json.accessors||[]).reduce((s,v)=>s+v.count,0)>18000000)throw Error('모델이 너무 복잡해요. 파일을 가볍게 줄여 주세요.')
 const {GLTFLoader,DRACOLoader,MeshoptDecoder}=await import('./loader.mjs')
 const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
 if(json.extensionsUsed?.includes('KHR_draco_mesh_compression')){
  decoder??=new DRACOLoader().setDecoderPath('/tour/products/').setWorkerLimit(2)
  loader.setDRACOLoader(decoder)
 }
 const model=await loader.parseAsync(bytes.slice(0),'')
 const remove=[];model.scene.traverse(n=>{if(n.isLight||n.isCamera)remove.push(n)})
 remove.forEach(v=>v.removeFromParent())
 return measure(model.scene)
}
export async function generate(row){
 let result
 if(row.mode==='glb')result=await loadModel(row.bytes)
 else if(row.mode==='photo')result=await contours(row)
 else result=measure(buildProduct(row))
 return result
}
export const keepTemplate=(uid,template)=>prepared.set(uid,template)
export async function preload(items){
 await Promise.allSettled([...new Set(items.map(v=>v.product).filter(Boolean))].map(async key=>{
  const p=library.get(key)
  if(p&&!prepared.has(key))prepared.set(key,(await generate(p)).unit)
 }))
}
export function renderAsset(p){
 let template=prepared.get(p.product)
 if(!template){
   const row=library.get(p.product)||presets.find(v=>'catalog:'+v.ref===p.product)||(p.product==='heim3'?{w:67.5,h:58,d:52.1,kind:'drawer',name:'MALM 3단',color:'#f4f1eb'}:null)||{kind:p.kind,name:p.title,w:p.w*100,d:p.d*100,h:p.h*100}
   template=measure(buildProduct(row)).unit;prepared.set(p.product,template)
 }
 const g=new T.Group()
 const m=template.clone(true)
 m.scale.multiply(new T.Vector3(p.w,p.h,p.d))
 g.add(m);g.userData.pid=p.id
 g.traverse(n=>{if(n.isMesh){n.userData.pid=p.id;n.castShadow=true;n.receiveShadow=true}})
 return g
}
