import {localize,language} from './locale.mjs'
import * as T from './three.mjs'
import {models,canWalk,shape,dist,limit,fitOne,isValid,comparePlans} from './planner.mjs'
import {safe} from './library.mjs'
import {library,pictureSrc} from './product-assets.mjs'
import {sampleSet} from './photo-match.mjs'
import {makePiece,thumbnails,rig} from './furniture.mjs'
const $=s=>document.getElementById(s),round=x=>Math.round(x*1000)/10
function floorThumb(h,items){
 const canvas=document.createElement('canvas');canvas.width=240;canvas.height=138;canvas.setAttribute('aria-hidden','true')
 const c=canvas.getContext('2d'),k=Math.min(229/h.D,127/h.W)
 c.translate(120,69);c.scale(k,k);c.lineWidth=3/k
 function box(p,col,outline){
   const {x,z,w,d}=shape(p),rect=[z-h.mid-d/2,-x-w/2,d,w]
   c.fillStyle=col;c.fillRect(...rect)
   if(outline){c.strokeStyle=outline;c.strokeRect(...rect)}
 }
 box({x:0,z:h.mid,w:h.W,d:h.D},'#fff','#8ca39b')
 for(const p of h.blocks)box(p,p.mat==='wall'?'#657e76':'#c4d2cf')
 for(const t of h.portals)box({...t,w:t.z<h.start+.1?1.15:.12,d:t.z<h.start+.1?.12:1.15},'#429dcc')
 for(const p of items)box(p,({'침실':'#3f9e80','업무':'#e5af72','수납':'#688399','생활':'#b28bb0'})[p.group],p.locked?'#233731':'#ffffffc0')
 return canvas
}
export function editor({home,scene,wake,changed,mode,toast,enter,svg,top,icon}){
 let photoSet=null,saved=[],history=[],chosen=null,group='전체',preview=null,options=[],hide=false,drag=null,pool={},pics={},busy=false
 const storeKey='roomwalk-v3-'+home.id
 let n=1
 try{
  for(let v of JSON.parse(localStorage.getItem(storeKey)||'[]')){
    const m=models.find(o=>o.kind===v.kind)
    if(!m&&!v.product||!Number.isFinite(v.x+v.z+v.w+v.d+v.h)||v.w<=0||v.d<=0||v.r<0||v.r>3)continue
    const p={...v,...(v.product?{}:m),w:v.w,d:v.d,h:v.h,id:n++}
    if(isValid(home,p,saved,true)&&canWalk(home,[...saved,p]))saved.push(p)
  }
 }catch{}
 const area=new T.Group();scene.add(area)
 const light=rig(scene),colorGood=0x0d987b,colorBad=0xd55642
 const glow=new T.Mesh(new T.BoxGeometry(1,.018,1),new T.MeshBasicMaterial({color:colorGood,transparent:true,opacity:.34,depthWrite:false}))
 const line=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(1,1,1)),new T.LineBasicMaterial({color:colorGood,transparent:true,opacity:.91,depthTest:false}))
 line.renderOrder=5;glow.renderOrder=1;scene.add(line,glow)
 const output=()=>photoSet??(preview===null?saved:options[preview].placed)
 const find=()=>output().find(p=>p.id===chosen)
 function highlight(p,wrong=false){
  const active=mode()==='edit'&&!hide&&!!p
  line.visible=glow.visible=active
  if(!active)return
  const q=shape(p)
  glow.position.set(q.x,.018,q.z);glow.scale.set(q.w+.073,1,q.d+.073)
  line.position.set(q.x,q.h/2+.012,q.z);line.scale.set(q.w+.021,q.h+.017,q.d+.021)
  for(const e of [line,glow])e.material.color.setHex(wrong?colorBad:colorGood)
 }
 function sync(){
  const active=new Set()
  for(const p of output()){
    const key=[p.id,p.product,p.kind,p.w,p.d,p.h,p.finish].join('-')
    let g=pool[key]
    if(!g){g=pool[key]=makePiece(p);area.add(g)}
    g.position.set(p.x,0,p.z);g.rotation.y=p.r*Math.PI/2;active.add(key)
  }
  for(let k in pool)if(!active.has(k)){
    area.remove(pool[k]);pool[k].children.filter(c=>c.userData.shadow).forEach(c=>c.material.dispose());delete pool[k]
  }
  home.sunDirty=true;home.drawerOut=output().some(p=>p.original)&&!hide;area.visible=!hide;highlight(find());wake()
 }
 function save(next,id=null,record=true){
   if(record){history.push(saved);if(history.length>35)history.shift()}
   saved=next;chosen=id;preview=null;options=[];hide=false;drag=null
   try{localStorage.setItem(storeKey,JSON.stringify(saved))}catch{toast('이 브라우저에서는 배치가 임시로만 유지됩니다.')}
   sync();changed(saved);panel()
 }
 function cancel(clear=true){
   preview=null;options=[];hide=false;drag=null;if(clear)chosen=null
   sync();panel()
 }
 function flash(s){$('editHint').textContent=s}
 function add(kinds){
   let next=[...saved],done=[],miss=[]
   for(let kind of kinds){
    const base=models.find(p=>p.kind===kind)
    const item={...base,id:n++,r:0,x:0,z:0}
    const q=fitOne(home,item,next)
    if(q){next.push(q);done.push(q)}else miss.push(item.title)
   }
   if(done.length)save(next,done.at(-1).id)
   if(miss.length)toast(miss.join(' · ')+' 자리가 부족해요. 다른 가구를 옮겨 보세요.',3200)
 }
 function change(delta,allowLock=false){
   const o=find();if(!o)return
   if(o.locked&&!allowLock){toast('고정을 먼저 해제하세요.');return}
   let p={...o,...delta},others=saved.filter(q=>q.id!==p.id)
   const can=q=>isValid(home,q,others,true)&&canWalk(home,[...others,q])
   if(!can(p)&&!allowLock){
    const sz=shape(p)
    let opts=[]
    for(let z of home.zones){
     const x=limit(p.x,z.x1+sz.w*.5+.014,z.x2-sz.w*.5-.014),v=limit(p.z,z.z1+sz.d*.5+.014,z.z2-sz.d*.5-.014)
     opts.push({...p,x,z:v})
    }
    for(let i=1;i<=9;i++)for(let j=0;j<20;j++)opts.push({...p,x:p.x+.085*i*Math.sin(j*Math.PI/10),z:p.z+.085*i*Math.cos(j*Math.PI/10)})
    let q=opts.sort((a,b)=>dist(a,p)-dist(b,p)).find(q=>dist(q,p)<.95&&can(q))
    if(!q){toast('이 자리에 맞지 않아요. 여유 있는 쪽으로 옮겨 주세요.');panel();return}
    p=q
   }
   save(saved.map(q=>q.id===p.id?p:q),p.id)
 }
 function inspector(){
   let p=find(),box=$('inspector')
   box.hidden=!p||preview!==null||hide
   if(box.hidden)return
   const dim=(title,k)=>'<label>'+title+' <input type="number" step="0.1" min="2" max="600" aria-label="'+title+' cm" data-dim="'+k+'" value="'+round(p[k])+'" '+(p.locked?'disabled':'')+'></label>'
   const button=(action,ico,text,on=false)=>'<button data-act="'+action+'" class="'+(on?'on':'')+'" title="'+text+'" aria-label="'+text+'">'+svg(ico)+'</button>'
   box.innerHTML='<b title="'+safe(p.title)+'">'+safe(p.title)+'</b><div class="size">'+dim('가로','w')+' × '+dim('깊이','d')+(p.product?' × '+dim('높이','h'):'')+' cm</div><div class="editicons">'+button('rotate','rotate','90도 회전')+(p.product?'':button('finish','paint','색상 변경'))+button('lock',p.locked?'lock':'unlock',p.locked?'고정 해제':'위치 고정',p.locked)+button('delete','trash','선택 가구 삭제')+'</div>'
   for(const input of box.querySelectorAll('input')){
    input.onchange=()=>{let k=input.dataset.dim;let val=limit(+input.value||round(p[k]),2,600);if(val/100!==p[k])change({[k]:val/100});else input.value=val}
    input.onkeydown=e=>{if(e.key==='Enter')input.blur()}
   }
   box.querySelector('[data-act=rotate]').onclick=()=>change({r:(p.r+1)%4})
   if(!p.product)box.querySelector('[data-act=finish]').onclick=()=>change({finish:((p.finish||0)+1)%4},true)
   box.querySelector('[data-act=lock]').onclick=()=>change({locked:!p.locked},true)
   box.querySelector('[data-act=delete]').onclick=()=>{if(p.locked){toast('고정을 해제한 뒤 삭제해 주세요.');return}save(saved.filter(i=>i.id!==chosen))}
 }
 function listItems(){
   const basket=group==='배치됨'
   const choices=basket?saved:models.filter(p=>group==='전체'||p.group===group)
   const cats=$('cats')
   for(let el of cats.children)el.classList.toggle('on',el.dataset.category===group)
   const items=$('items'),scroll=items.scrollTop;items.replaceChildren()
   if(!choices.length)items.innerHTML='<p class="noitems">가구를 선택해 추가하세요.</p>'
   for(let p of choices){
    const b=document.createElement('button');b.className='item'+(basket&&chosen===p.id?' picked':'')
    const num=basket?(p.locked?'고정':''):saved.filter(o=>o.kind===p.kind).length
    const entry=library.get(p.product)
    const pic=pictureSrc(p.thumb||entry?.thumb||entry?.image||entry?.front)||pics[p.kind]
    b.innerHTML=(pic?'<img alt="" src="'+safe(pic)+'">':'')+'<b>'+safe(p.title)+'</b><small>'+round(p.w)+' × '+round(p.d)+' cm</small>'+(num?'<i>'+num+'</i>':basket?'':'<i class="more">+</i>')
    b.setAttribute('aria-label',p.title+(basket?' 선택':' 추가'))
    b.onclick=()=>{if(basket){chosen=p.id;hide=false;sync();panel()}else add([p.kind])}
    items.append(b)
   }
   items.scrollTop=scroll
 }
 const names=['동선 중심','창가 활용','넓은 바닥']
 function compare(index){
  preview=index;hide=false;chosen=null;sync();panel()
  flash('미리보기 중 · 적용 전에는 저장되지 않습니다')
 }
 function panel(){
  $('count').textContent=saved.length+'개';$('empty').disabled=!saved.length;$('undo').disabled=!history.length
  $('setup').disabled=saved.length>0&&['single','pc','drawer'].every(k=>saved.some(p=>p.kind===k))
  $('advise').disabled=busy;$('catalog').inert=preview!==null
  icon($('hideItems'),'eye',hide?'가구 보기':'빈집 비교')
  $('compare').hidden=preview===null
  $('studio').classList.toggle('preview',preview!==null)
  if(preview!==null){
   const el=$('compare'),active=options[preview]
   el.innerHTML='<div class="bar"><b>추천 배치 '+options.length+'가지</b><button id="cancelRec" aria-label="추천 취소">'+svg('close')+'</button></div><div class="alts"></div><p></p><button class="primary" id="useRec">이 배치 적용</button>'
   for(let i=0;i<options.length;i++){
     const b=document.createElement('button')
     b.append(floorThumb(home,options[i].placed),names[options[i].style]);b.setAttribute('aria-pressed',i===preview);b.className=i===preview?'on':'';b.onclick=()=>compare(i);el.querySelector('.alts').append(b)
   }
   const desk=active.placed.find(p=>p.kind==='pc'||p.kind==='desk')
   const span=Math.min(...home.portals.map(w=>dist(w,desk||active.placed[0])))
   const caption=el.querySelector('p')
   caption.textContent=['현관과 욕실로 가는 길을 비웠어요.',desk?'책상 중앙에서 창까지 약 '+span.toFixed(1)+'m예요.':'창가와 가구 간격을 고려했어요.','가구를 벽 쪽으로 모아 가운데를 비워요.'][active.style]
   const summary=document.createElement('small')
   summary.textContent=(!saved.length?active.placed.map(p=>p.title).join(' · '):'가구 '+active.placed.length+'개　·　위치 고정 '+saved.filter(v=>v.locked).length+'개')
   caption.append(summary)
   const check=document.createElement('button')
   check.id='fitCompare';check.textContent=language==='ko'?'치수 확인':'Fit check'
   check.onclick=()=>$('fitButton').click();el.insertBefore(check,$('useRec'))
   $('cancelRec').onclick=()=>cancel()
   $('useRec').onclick=()=>{save(active.placed);toast('추천 배치를 저장했습니다')}
  }else{
    flash(hide?'가구를 숨긴 상태입니다':find()?.locked?'선택된 가구는 위치가 고정되어 있습니다':saved.length?'가구를 끌어 이동 · 빈 곳을 드래그해 회전':'가구를 선택해 추가하세요')
    listItems()
  }
  inspector()
 }
 function advise(){
   if(busy)return
   if(saved.length&&saved.every(v=>v.locked)){toast('옮길 가구의 고정을 해제해 주세요.');return}
   busy=true;$('advise').disabled=true;flash('가구와 통로를 확인하는 중…')
   setTimeout(()=>{
    try{
     if(mode()!=='edit')return
     let set=saved.slice()
     if(!set.length&&(!home.generic||home.area>12.5))options=sampleSet(home)
     if(!set.length&&!options.length)for(const kind of ['single','pc','drawer']){
       let p=fitOne(home,{...models.find(m=>m.kind===kind),id:n++,r:0,x:0,z:0},set)
       if(p)set.push(p)
     }
     if(set.length)options=comparePlans(home,set)
     if(!options.length){toast('모든 가구가 들어갈 다른 배치를 찾지 못했습니다.');return}
     compare(0)
    }finally{busy=false;$('advise').disabled=false;if(preview===null)panel()}
   },25)
 }
 function place(p,point){
   const others=saved.filter(q=>q.id!==p.id)
   if(!isValid(home,p,others,true)||!canWalk(home,[...others,p])){
     toast('벽·가구와 겹치거나 통로가 막혀 원위치로 돌렸어요.',2400);sync();return false
   }
   save(saved.map(q=>q.id===p.id?p:q),p.id);return true
 }
 function pick(ray,pt){
   if(hide||preview!==null||!pt)return false
   const hit=ray.intersectObjects(area.children,true).find(hit=>hit.object.userData.pid)
   let p=saved.find(q=>q.id===hit?.object.userData.pid)
   if(!p)return false
   chosen=p.id;highlight(p);panel();wake()
   if(!p.locked)drag={orig:p,ox:p.x-pt.x,oz:p.z-pt.z,moved:false}
   return true
 }
 function dragTo(pt){
  if(!drag||!pt)return
  const p={...drag.orig,x:Math.round((pt.x+drag.ox)*100)/100,z:Math.round((pt.z+drag.oz)*100)/100}
  const obj=area.children.find(c=>c.userData.pid===p.id)
  if(!obj)return
  obj.position.set(p.x,.012,p.z)
  drag.last=p;drag.moved=true;home.sunDirty=true
  const ok=isValid(home,p,saved,true)
  highlight(p,!ok);flash(ok?'놓아서 배치 · 1cm 단위':'여기에는 놓을 수 없어요');wake()
 }
 function release(cancelled){
  if(drag?.moved&&!cancelled)place(drag.last)
  drag=null;sync();panel()
 }
 function emptyTap(){if(preview===null){chosen=null;sync();panel()}}
 function undo(){if(preview!==null){cancel();return}if(history.length)save(history.pop(),null,false)}
 for(let cat of ['전체','침실','업무','수납','생활','배치됨']){
   let b=document.createElement('button');b.dataset.category=cat;b.textContent=localize(cat);b.onclick=()=>{group=cat;listItems();$('items').scrollTo(0,0)};$('cats').append(b)
 }
 $('undo').onclick=undo;$('empty').onclick=()=>{save([]);toast('배치를 비웠어요. 실행 취소로 복원할 수 있어요.')}
 $('setup').onclick=()=>add(['single','pc','drawer'].filter(k=>!saved.some(p=>p.kind===k)))
 $('advise').onclick=advise
 $('hideItems').onclick=()=>{hide=!hide;sync();panel()}
 $('visit').onclick=()=>enter('walk')
 $('topView').onclick=top
 $('furnish').onclick=()=>enter('edit')
 sync();changed(saved)
 return {
   init(renderer){pics=thumbnails(renderer);panel()},
   onMode(){if(mode()!=='edit')cancel();else {panel();sync()}},
   placeProduct(p){if(preview!==null)cancel();const q={...p,id:n++};if(!isValid(home,q,saved)||!canWalk(home,[...saved,q]))return false;save([...saved,q],q.id);return true},
   detach(){const old=saved.find(v=>v.original);if(old){save(saved.filter(p=>!p.original));return true}
    const base={...models.find(v=>v.kind==='drawer'),id:n++,title:'기존 행거 3단 서랍',product:'heim3',original:true,w:.675,h:.58,d:.521,x:0,z:0,r:0}
    const q=fitOne(home,base,saved);if(!q)return false;save([...saved,q],q.id);return true},
   photoPreview(p){if(p===null&&!photoSet)return;photoSet=p;sync()},
   dragTo,pick,release,emptyTap,undo,cancel,advise,light,items:()=>saved,
   displayed:()=>output(),
   useLayout(rows,persist=true){
     const next=rows.map(row=>({...row,id:n++}))
     if(persist)save(next)
     else if(!saved.length){saved=next;sync();changed(saved);panel()}
   },
   get comparing(){return preview!==null},
   get dragging(){return !!drag}
 }
}
