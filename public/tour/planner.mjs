export const models=[
 ['single','싱글 침대',100,200,83,'침실'],['ss','슈퍼싱글',110,200,86,'침실'],['queen','퀸 침대',150,200,88,'침실'],
 ['pc','컴퓨터 책상',120,60,124,'업무'],['desk','원목 책상',100,50,75,'업무'],['chair','사무 의자',55,55,91,'업무'],
 ['drawer','4단 서랍장',75,42,87,'수납'],['side','협탁',40,38,48,'수납'],['closet','옷장',100,58,196,'수납'],
 ['shelf','책장',75,30,156,'수납'],['sofa','2인 소파',155,78,83,'생활'],['dining','식탁',110,70,74,'생활'],
 ['table','낮은 테이블',85,46,38,'생활'],['lamp','플로어 램프',34,34,157,'생활'],['plant','화분',38,38,114,'생활']
].map(([kind,title,w,d,h,group])=>({kind,title,w:w/100,d:d/100,h:h/100,group}))
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),limit=(x,l,r)=>Math.min(r,Math.max(l,x))
export const shape=p=>p.r%2?{...p,w:p.d,d:p.w}:p
export const forward=p=>[{x:0,z:1},{x:1,z:0},{x:0,z:-1},{x:-1,z:0}][p.r]
export const hits=(a,b,margin=0)=>Math.abs(a.x-b.x)<(a.w+b.w)*.5+margin-1e-6&&Math.abs(a.z-b.z)<(a.d+b.d)*.5+margin-1e-6
const inside=(q,p,g)=>Math.abs(q.x-p.x)<p.w*.5+g&&Math.abs(q.z-p.z)<p.d*.5+g
const contains=(z,p)=>p.x-p.w/2>=z.x1-.0001&&p.x+p.w/2<=z.x2+.0001&&p.z-p.d/2>=z.z1-.0001&&p.z+p.d/2<=z.z2+.0001
export const verticalFit=(h,p)=>(p.h||0)<=(h.ceiling||2.3)-.015&&!h.overhead?.some(b=>p.h>b.y-.014&&hits(p,b,.015))
export function isValid(home,p,placed=[],manual=false){
 const q=shape(p)
 return verticalFit(home,q)&&home.zones.some(z=>contains(z,q))&&!home.blocks.some(b=>hits(q,b,.014))&&!home.reserves.some(b=>hits(q,b,manual?-.032:.005))&&!placed.some(o=>o.id!==p.id&&hits(q,shape(o),.014))
}
export function navigation(home,placed=[],pad=.144,step=.084){
 const {X,start,end,D,W}=home
 const obs=[...home.blocks,...placed.map(shape)]
 const test=(x,z,g=pad)=>(!home.inside||home.inside(x,z,g))&&x>=-X+g&&x<=X-g&&z>=start+g&&z<=end-g&&!obs.some(b=>Math.abs(x-b.x)<b.w/2+g&&Math.abs(z-b.z)<b.d/2+g)
 const direct=(p,q)=>{let n=Math.ceil(dist(p,q)/.037);for(let i=1;i<=n;i++)if(!test(p.x+(q.x-p.x)*i/n,p.z+(q.z-p.z)*i/n))return false;return true}
 let cells,N=Math.ceil(W/step)+1,M=Math.ceil(D/step)+1
 const at=i=>({x:-X+i%N*step,z:start+Math.floor(i/N)*step})
 function build(){
   if(cells)return
   cells=[]
   for(let i=0;i<N*M;i++){const p=at(i);if(test(p.x,p.z))cells[i]=p}
 }
 function index(p,reachable=null){
   build()
   let id=-1,d=Infinity
   for(let i=0;i<cells.length;i++)if(cells[i]&&(!reachable||reachable[i]>=0)){
     const q=cells[i],v=(q.x-p.x)**2+(q.z-p.z)**2
     if(v<d){d=v;id=i}
   }
   return id
 }
 function nearest(x,z){return test(x,z)?{x,z}:cellsAfter({x,z})}
 let accessible
 function station(p){
   if(!accessible)accessible=flood(index(home.marks[0]))
   const idx=index(p,accessible)
   if(idx<0)return nearest(p.x,p.z)
   return test(p.x,p.z)&&direct(cells[idx],p)?{x:p.x,z:p.z}:cells[idx]
 }
 function cellsAfter(p){const i=index(p);return cells[i]||home.marks[0]}
 function flood(start,stop){
   build()
   let prev=new Int32Array(N*M).fill(-1),queue=[start];prev[start]=start
   for(let k=0;k<queue.length;k++){
     const i=queue[k];if(i===stop)break
     for(let d of [1,-1,N,-N]){
       const j=i+d;if(cells[j]&&prev[j]===-1){queue.push(j);prev[j]=i}
     }
   }
   return prev
 }
 function route(a,b){
   if(direct(a,b))return [b]
   let from=index(a),to=index(b)
   if(from<0||to<0)return []
   let prev=flood(from,to)
   if(prev[to]<0)return []
   let arr=[b]
   for(let i=to;i!==from;i=prev[i])arr.unshift(cells[i])
   arr.unshift(cells[from])
   let result=[],last=a
   while(arr.length){
    let i=arr.length-1
    while(i>0&&!direct(last,arr[i]))i--
    if(i===0&&!direct(last,arr[i]))return []
    last=arr[i];result.push(last);arr.splice(0,i+1)
   }
   return result
 }
 function connected(points){
   let from=index(points[0]),prev=flood(from)
   return from>=0&&points.every(p=>{let id=index(p,prev);return id>=0&&dist(cells[id],p)<.48})
 }
 return {test,direct,nearest,route,connected,station}
}
export function canWalk(home,items){
 const nav=navigation(home,items,.195,.121)
 return nav.connected(home.marks)
}
function zoneSamples(h,item,others,preference=0){
 if(item.h>(h.ceiling||2.3)-.015)return []
 const out=[],kind=item.kind,bed=item.group==='침실',work=kind==='pc'||kind==='desk'
 const avoid=others.filter(o=>o.id!==item.id).map(shape)
 for(let r=0;r<4;r++){
  const q=shape({...item,r}),f=forward(q)
  for(const z of h.zones){
    const x0=z.x1+q.w/2+.012,x1=z.x2-q.w/2-.012,z0=z.z1+q.d/2+.012,z1=z.z2-q.d/2-.012
    if(x1<x0||z1<z0)continue
    let nx=Math.max(1,Math.ceil((x1-x0)/.143)),nz=Math.max(1,Math.ceil((z1-z0)/.143))
    let xs=[x0,x1],zs=[z0,z1]
    for(let i=1;i<nx;i++)xs.push(x0+i*(x1-x0)/nx)
    for(let j=1;j<nz;j++)zs.push(z0+j*(z1-z0)/nz)
    for(const b of [...h.blocks,...avoid,...h.reserves]){
      for(let s of [-1,1]){
       let x=b.x+s*((q.w+b.w)*.5+.04),v=b.z+s*((q.d+b.d)*.5+.04)
       if(x>x0&&x<x1)xs.push(x)
       if(v>z0&&v<z1)zs.push(v)
      }
    }
    const uniq=arr=>Array.from(new Set(arr.map(n=>Math.round(n*1000)/1000)))
    xs=uniq(xs);zs=uniq(zs)
    for(let i=0;i<xs.length;i++)for(let j=0;j<zs.length;j++){
      const x=xs[i],v=zs[j]
      if(i>=2&&j>=2&&i<nx+1&&j<nz+1&&(i%3||j%3))continue
      const p={x,z:v,w:q.w,d:q.d,h:item.h}
      if(!verticalFit(h,p))continue
      if(h.blocks.some(b=>hits(p,b,.025))||h.reserves.some(b=>hits(p,b,.012))||avoid.some(b=>hits(p,b,.035)))continue
      const margin=[v-z0,x-x0,z1-v,x1-x][r],front=[z1-v,x1-x,v-z0,x-x0][r]
      const daylight=Math.min(...h.portals.map(t=>dist(t,p)))
      const edge=Math.min(x-x0,x1-x,v-z0,z1-v)
      const c=work?.53:bed?.1:['drawer','closet','shelf'].includes(kind)?.39:.22
      const sweep={x:x+f.x*(q.w+c)/2,z:v+f.z*(q.d+c)/2,w:f.x?c:q.w*.76,d:f.z?c:q.d*.76}
      let blocked=front<c||h.blocks.concat(avoid).some(b=>hits(sweep,b,0))
      if(blocked&&(work||kind==='closet'||kind==='drawer'||kind==='shelf'))continue
      let score=2.5*Math.exp(-Math.max(0,margin)*5)+1.4*Math.exp(-Math.max(0,edge)*4)-Number(blocked)*3
      if(bed){
       score+=z.type==='침실'?7:z.type==='거실'?-4:0
       score+=Math.min(2.5,(h.front-v)*.6)+1.5*(r%2===0)+1.7*(r===0)
       if(h.heim&&v>0)score-=5
      }
      if(daylight<1&&item.h>1.38)score-=7
      if(work)score+=Math.max(0,3-daylight)*(preference===1?3:1.24)
      if(kind==='chair'||kind==='side'||kind==='table'){
       const link=others.find(o=>kind==='chair'?['pc','desk','dining'].includes(o.kind):kind==='side'?o.group==='침실':o.kind==='sofa')
       if(link){
        let dir=forward(link),near=kind==='side'?link:{x:link.x+dir.x*(link.d*.5+.359),z:link.z+dir.z*(link.d*.5+.359)}
        score+=Math.max(0,3-dist(near,p))*3.8+(kind!=='side'&&(link.r+2)%4===r?1.8:0)
       }
      }
      if(preference===1&&bed)score+=1.25*(x>0)+.65*(r===2)
      if(preference===1&&!work&&item.h<1.38)score+=Math.max(0,2.2-daylight)*.64
      if(preference===2)score+=Math.abs(x)*2+Math.min(.9,margin<.15?1:0)+(r%2?2:0)+Math.min(2.3,Math.hypot(Math.max(0,Math.abs(x-(z.x1+z.x2)/2)-q.w/2),Math.max(0,Math.abs(v-(z.z1+z.z2)/2)-q.d/2)))*1.4
      const center=(z.x1+z.x2)*.5
      score+=.9*Math.min(1,Math.abs(x-center))+.25*Math.sin(x*8+v*2+r*3+preference)
      if(preference===0)score+=.88*(x<center)
      out.push({x,z:v,r,score})
    }
  }
 }
 return out.sort((a,b)=>b.score-a.score)
}
export function fitOne(h,item,others,prefer=0,near=null,alternative=null,avoid=[]){
 let options=zoneSamples(h,item,others,prefer)
 if(near)options.sort((a,b)=>(dist(a,near)+.3*(a.r!==item.r))-(dist(b,near)+.3*(b.r!==item.r)))
 else if(alternative)options.sort((a,b)=>b.score-a.score+Math.min(1.4,dist(b,alternative))*2.3-Math.min(1.4,dist(a,alternative))*2.3)
 let used=new Set()
 for(let p of options){
   if(avoid.some(q=>dist(p,q)<.39&&(p.r%2===q.r%2||Math.abs(item.w-item.d)<.21)))continue
   const k=Math.round(p.x*7)+'_'+Math.round(p.z*7)+'_'+p.r
   if(used.has(k))continue
   used.add(k)
   if(used.size>128)break
   const obj={...item,r:p.r,x:p.x,z:p.z}
   if(canWalk(h,[...others,obj]))return obj
 }
 return null
}
export function suggest(h,list,style=0){
 let locked=list.filter(i=>i.locked),best=null
 const size=p=>p.w*p.d+(p.group==='침실'?3:['desk','pc'].includes(p.kind)?1:0)
 for(let i=0;i<3;i++){
  const remaining=list.filter(v=>!v.locked).sort((a,b)=>size(b)-size(a)),placed=[...locked],unfit=[]
  if(i===1&&remaining.length>1)[remaining[0],remaining[1]]=[remaining[1],remaining[0]]
  for(const p of remaining){
   const q=fitOne(h,p,placed,(style+i)%3,null,style===0&&i===0?null:p)
   if(q)placed.push(q);else unfit.push(p)
  }
  if(!best||placed.length>best.placed.length)best={placed,unfit}
  if(!unfit.length)break
 }
 return best
}
const samePlan=(a,b)=>a.every(p=>{
 const q=b.find(i=>i.id===p.id)
 return q&&dist(p,q)<.36&&(p.r%2===q.r%2||Math.abs(p.w-p.d)<.21)
})
export function comparePlans(h,items){
 const options=[]
 if(!items.some(p=>!p.locked))return options
 for(let style=0;style<3;style++){
  let a=suggest(h,items,style)
  const previous=options.map(o=>o.placed)
  if(a.unfit.length||previous.some(v=>samePlan(a.placed,v))){
   const base=a.unfit.length?items:a.placed
   let found=false
   const weight=p=>p.w*p.d+(style===1&&['desk','pc'].includes(p.kind)?5:0)
   const free=base.filter(p=>!p.locked).sort((p,q)=>weight(q)-weight(p))
   for(let p of free){
    const rest=base.filter(q=>q.id!==p.id)
    const avoid=previous.filter(v=>samePlan(rest,v)).map(v=>v.find(o=>o.id===p.id))
    if(a.unfit.length)avoid.push(p)
    const q=fitOne(h,p,rest,style,null,null,avoid)
    if(!q)continue
    const next=[...rest,q]
    if(!previous.some(v=>samePlan(next,v))){a={placed:next,unfit:[]};found=true;break}
   }
   if(!found)continue
  }
  options.push({...a,style})
 }
 return options
}
