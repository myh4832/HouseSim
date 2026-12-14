import {models,shape,isValid,canWalk} from './planner.mjs'
import {presets} from './photo-match.mjs'

// The sheet puts the window on the left. Each strip spans the ENTIRE side
// of an item, so a cabinet clipping one corner still counts as an obstruction.
export function clearances(home,items,selected){
  const q=shape(items[selected])
  const solids=[...home.blocks,...items.filter((_,i)=>i!==selected).map(shape)]
  const bounds={x:[-home.X,home.X],z:[home.start,home.end]}
  return [['z',-1],['x',1],['z',1],['x',-1]].map(([axis,sign])=>{
    const cross=axis==='x'?'z':'x', size=axis==='x'?'w':'d', span=axis==='x'?'d':'w'
    const lo=q[cross]-q[span]/2,hi=q[cross]+q[span]/2,edge=q[axis]+sign*q[size]/2
    let distance=Math.max(0,sign*(bounds[axis][sign>0?1:0]-edge))
    let contact=q[cross]
    for(const b of solids){
      const u=Math.max(lo,b[cross]-b[span]/2),v=Math.min(hi,b[cross]+b[span]/2)
      if(v-u<1e-6||sign*(b[axis]-edge)+b[size]/2<=0)continue
      const gap=Math.max(0,sign*(b[axis]-edge)-b[size]/2)
      if(gap<distance){distance=gap;contact=(u+v)/2}
    }
    // The 35B bay window has two diagonal edges. Check both corners.
    if(home.inside)for(const c of [lo,hi]){
      const ok=t=>axis==='x'?home.inside(edge+sign*t,c,0):home.inside(c,edge+sign*t,0)
      if(!ok(distance)){
        let l=0,r=distance
        for(let i=0;i<20;i++){let mid=(l+r)/2;if(ok(mid))l=mid;else r=mid}
        distance=l;contact=c
      }
    }
    const point=t=>({[axis]:edge+sign*t,[cross]:contact})
    return {distance,from:point(0),to:point(distance)}
  })
}

export function footprintFit(gapCM,widthCM,bufferCM=0){
  if(![gapCM,widthCM,bufferCM].every(Number.isFinite)||Math.min(gapCM,widthCM)<=0||bufferCM<0)return null
  return Math.round((gapCM-widthCM-bufferCM)*100)/100
}

// A review link carries numeric geometry only. Never include a listing URL,
// customer label, uploaded mesh, image, IDB key, address or storage record.
const known=new Set(['2667337438','studio','split'])
export const shareable=home=>!home.generic&&known.has(String(home.id))
const mm=n=>Math.round(n*1000)
export function encodeLayout(home,items){
  if(!shareable(home)||items.length>40||!items.length)return null
  const rows=items.map(p=>{
    const product=presets.findIndex(a=>'catalog:'+a.ref===p.product)
    const kind=models.findIndex(m=>m.kind===p.kind)
    // Non-catalog models travel as dimensioned surrogates.
    const key=product>=0?-1-product:kind>=0?kind:models.length
    return [key,mm(p.x),mm(p.z),p.r,mm(p.w),mm(p.d),mm(p.h),p.locked?1:0,p.finish||0]
  })
  return 'v1.'+home.id+'.'+rows.map(r=>r.join(',')).join('_')
}
export function decodeLayout(home,token){
  if(typeof token!=='string'||!shareable(home)||token.length>2200)return null
  const prefix='v1.'+home.id+'.'
  if(!token.startsWith(prefix))return null
  const data=token.slice(prefix.length).split('_')
  if(data.length>40)return null
  const items=[]
  for(const row of data){
    if(!/^-?\d{1,5}(,-?\d{1,5}){8}$/.test(row))return null
    const [k,x,z,r,w,d,h,locked,finish]=row.split(',').map(Number)
    if(k < -presets.length||k>models.length||r<0||r>3||locked<0||locked>1||finish<0||finish>3||
      Math.min(w,d,h)<20||Math.max(w,d,h)>6000)return null
    const sku=k<0?presets[-1-k]:null
    const base=sku?models.find(m=>m.kind===sku.kind):models[k]
    const p={...(base||{kind:'object',title:'Custom item',group:'생활',product:'fit-box'}),
      ...(sku?{title:sku.name,product:'catalog:'+sku.ref,thumb:sku.thumb}:{}),
      id:9000+items.length,x:x/1000,z:z/1000,r,w:w/1000,d:d/1000,h:h/1000,locked:!!locked,finish}
    if(!isValid(home,p,items,true))return null
    items.push(p)
  }
  return canWalk(home,items)?items:null
}
