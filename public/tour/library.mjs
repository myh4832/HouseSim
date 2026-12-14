import {planImage} from './locale.mjs'
import {D,naverArticle} from './naver.mjs'
import {catalog,configure,H,M} from './homes.mjs'
import {netArea,countRooms} from './measure.mjs'
const $=id=>document.getElementById(id)
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
export const safe=s=>String(s??'').replace(/[<>&"']/g,l=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[l]))
export const picture=src=>src?.startsWith('https://')?'/api/image?src='+encodeURIComponent(src):src||''
function dbOp(action,value){
 return new Promise((ok,no)=>{
 const req=indexedDB.open('roomwalk-library',1)
 req.onupgradeneeded=()=>req.result.createObjectStore('homes',{keyPath:'id'})
 req.onerror=()=>no(req.error)
 req.onsuccess=()=>{
  const db=req.result,tx=db.transaction('homes',action==='getAll'?'readonly':'readwrite'),s=tx.objectStore('homes')
  const q=action==='getAll'?s.getAll():s[action](value)
  tx.oncomplete=()=>{ok(q.result);db.close()};tx.onabort=()=>no(tx.error)
 }
 })
}
const hash=s=>[...s].reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,7).toString(36)
const zigId=url=>{try{let u=new URL(url);return /(^|\.)zigbang\.com$/.test(u.hostname)?u.pathname.match(/\/(?:items|officetel|oneroom|apt|villa|room)\/(\d{5,12})(?:\/|$)/)?.[1]:null}catch{return null}}
function navigate(id,edit=false){
 const u=new URL(location.href);u.search='';u.hash='';u.searchParams.set('home',id);if(edit)u.searchParams.set('edit','1')
 if(u.href===location.href)location.reload();else location.assign(u.href)
}
const imageAt=(src)=>new Promise((resolve,reject)=>{
 const im=new Image(),timer=setTimeout(()=>reject(Error()),7900)
 im.onload=()=>{clearTimeout(timer);resolve(im)}
 im.onerror=()=>{clearTimeout(timer);reject(Error())};im.src=picture(src)
})
async function compressed(file){
 const url=URL.createObjectURL(file)
 try{
  const im=await imageAt(url),scale=Math.min(1,1280/Math.max(im.width,im.height)),c=document.createElement('canvas')
  c.width=im.width*scale;c.height=im.height*scale
  c.getContext('2d').drawImage(im,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.83)
 }finally{URL.revokeObjectURL(url)}
}
// Extract a floor swatch and high-contrast verticals in a normalized camera image.
// Long opposite lines give a wall-span prior. Area fixes the scale, not camera metadata.
export async function analyze(src){
 let im=await imageAt(src),c=document.createElement('canvas');c.width=160;c.height=120
 const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(im,0,0,160,120)
 const rgb=ctx.getImageData(0,0,160,120).data,pixel=(x,y,k=0)=>rgb[(y*160+x)*4+k]
 const lum=(x,y)=>(pixel(x,y)*.29+pixel(x,y,1)*.59+pixel(x,y,2)*.12)
 let features=[],swatch=[[],[],[]],bright=new Array(160).fill(0),right=0,left=160,low=0
 for(let x=2;x<158;x++){
   let strength=0
   for(let y=14;y<93;y++){
     if(Math.abs(lum(x-1,y)-lum(x+1,y))>26&&Math.abs(lum(x,y-1)-lum(x,y+1))<22)strength++
     if(lum(x,y)>208&&pixel(x,y,2)+12>pixel(x,y))bright[x]++
   }
   if(strength>27)features.push(x)
   if(bright[x]>=25){left=Math.min(x,left);right=Math.max(x,right);if(lum(x,82)>200)low++}
   for(let y=91;y<117;y+=2)if(x>28&&x<132&&lum(x,y)>61&&lum(x,y)<246&&Math.abs(pixel(x,y)-pixel(x,y,2))<77)
     for(let i=0;i<3;i++)swatch[i].push(pixel(x,y,i))
 }
 const median=v=>v.sort((a,b)=>a-b)[Math.floor(v.length/2)]
 const tone=swatch.map(v=>clamp((median(v)||174)/223,.44,.98))
 const l=features.find(x=>x>18&&x<70),r=features.reverse().find(x=>x<142&&x>90)
 let win=clamp((right-left)/160,.36,.78)
 return {tone,win,low:low>20,ratio:l&&r?clamp(.345+.5*(r-l)/160,.418,.91):null}
}
async function enrich(o){
 const result=await Promise.allSettled(o.photos.slice(0,5).map(analyze))
 const all=result.filter(r=>r.status==='fulfilled').map(r=>r.value)
 const median=a=>a.sort((x,y)=>x-y)[Math.floor(a.length*.5)]
 const ratio=median(all.map(p=>p.ratio).filter(Boolean))||.55
 const W=clamp(Math.sqrt(o.area*(o.area<40?ratio:Math.max(.79,ratio))),Math.max(2.65,o.area/19),Math.min(o.area/4.7,15))
 o.width=o.width||+W.toFixed(2);o.analyzed=all.length
 if(all.length){
   o.tint=[0,1,2].map(i=>median(all.map(v=>v.tone[i])))
   o.win=median(all.map(v=>v.win));o.low=all.some(v=>v.low)
 }
 o.desc=(all.length?'사진 '+all.length+'장에서 추출한 바닥색과 창의 밝기, 수직 경계, ':'')+'입력된 면적과 구조를 바탕으로 만든 추정 평면입니다. 주방, 욕실, 창, 벽과 출입구는 규칙에 따라 배치하므로 실제와 다를 수 있습니다. 매물 편집에서 폭과 구조를 보정하세요.'
 return o
}
function validSource(value){
 try{const url=new URL(value);return url.protocol==='https:'&&!url.username&&!url.password?url.href:''}catch{return ''}
}
export async function bootstrap(){
 let entries=await dbOp('getAll').catch(()=>[]),list=[...catalog,...entries]
 const param=new URLSearchParams(location.search)
 const current=list.find(v=>v.id===param.get('home'))||catalog[0]
 const home=configure(current),modal=$('lib'),forms=$('manual'),result=$('importMsg')
 let pending={},photos=[],updating=false
 const msg=s=>{result.textContent=s;result.hidden=!s}
 function render(){
   $('homeList').replaceChildren()
   for(let item of list){
     const line=document.createElement('div');line.className='propLine'
     const btn=document.createElement('button');btn.className='prop';btn.dataset.current=item.id===home.id
     btn.innerHTML='<span class="propPic"></span><span><b>'+safe(item.name)+'</b><small>'+safe([item.source,item.type,item.area+'㎡'].filter(Boolean).join(' · '))+'</small></span><i>'+(item.id===home.id?'보는 중':'열기')+'</i>'
     let src=item.id===D?planImage:item.photos[item.cover-1||0]||item.photos[0]||'/favicon.svg'
     if(src){const im=new Image();im.src=picture(src);im.alt='';im.onerror=()=>im.remove();btn.firstElementChild.append(im)}
     btn.onclick=()=>item.id===home.id?modal.close():navigate(item.id)
     line.append(btn)
     if(![H,M,D].includes(item.id)){
      let edit=document.createElement('button');edit.className='textLink';edit.textContent='수정'
      edit.onclick=()=>{fill(item);forms.open=true;forms.scrollIntoView({block:'nearest'});updating=true}
      line.append(edit)
     }
     $('homeList').append(line)
   }
 }
 function fill(item={}){
  updating=false;pending={...item};photos=item.photos?.slice()||[]
  $('propName').value=item.name||'';$('area').value=item.area||'';$('width').value=item.width||''
  $('copied').value=''
  const rooms=item.rooms||countRooms(item.type)
  $('structure').value=rooms>=3?Math.min(rooms,5)+'룸':rooms===2?'투룸':/분리/.test(item.type)?'분리형 원룸':'오픈형 원룸'
  $('urlInput').value=item.url||'';$('attached').textContent=photos.length?'사진 '+photos.length+'장 선택됨':'';$('upload').value=''
 }
 async function save(o){
   if(!o.area||o.area<12.5||o.area>250)throw Error('추정 모델에는 전용면적 12.5~250㎡가 필요합니다.')
   if(o.width&&(o.width<2.65||o.width>15||o.area/o.width<4.7||o.area/o.width>19))throw Error('현재 모델은 폭 2.65~15m, 길이 4.7~19m 범위에서 조정할 수 있어요.')
   msg('면적과 사진 속 경계를 분석하고 있어요…')
   let data=await enrich(o)
   try{await dbOp('put',data)}catch{throw Error('이 브라우저에 저장할 공간이 부족합니다. 첨부 사진을 줄여 보세요.')}
   navigate(data.id)
 }
 function busy(flag){
  $('extract').disabled=flag;$('createSpace').disabled=flag
  $('extract').textContent=flag?'처리 중…':'3D 투어 만들기'
 }
 async function importURL(){
   let input=$('urlInput').value.trim()
   if(!validSource(input)){msg('https로 시작하는 매물 상세 주소를 넣어 주세요.');return}
   const n=zigId(input),nid=naverArticle(input)
   if(nid===D){if(home.id===D)modal.close();else navigate(D);return}
   if([H,M].includes(n)){if(home.id===n)modal.close();else navigate(n);return}
   const old=list.find(p=>p.id==='zig-'+n||nid&&p.id==='네이버 부동산-'+nid||p.url===input)
   if(old){navigate(old.id);return}
   if(document.documentElement.hasAttribute('data-demo')){
     forms.open=true
     msg(document.documentElement.lang==='ko'?'온라인 데모에서는 아래에 매물 정보를 붙여 넣어 주세요. 링크 자동 가져오기는 로컬 버전에서 지원합니다.':'Paste the listing details below. Importing a new URL requires the local Node app.')
     $('copied').focus();return
   }
   busy(true);msg('공개 매물 정보와 사진을 읽고 있어요…')
   try{
    const url=new URL(input)
    for(let k of ['userNo','stamp','shareUserNo','isShare','share'])url.searchParams.delete(k)
    const res=await fetch('/api/listing',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({url:url.href}),signal:AbortSignal.timeout(18000)})
    const o=await res.json()
    if(o.error){throw Error(o.error)}
    if(o.curated){if(home.id===o.id)modal.close();else navigate(o.id);return}
    fill(o)
    if(o.needsDetails){
      forms.open=true
      msg('네이버 매물 '+o.articleId+' 확인 · 네이버에서 상세 정보가 자동으로 열리지 않아요. 기본 정보의 전용면적·방수·향 부분을 붙여 넣으면 값을 채워요.')
      $('copied').focus()
      return
    }
    if(!o.area)throw Error('매물에 전용면적이 없습니다. 면적을 입력해 주세요.')
    if(!o.type)o.type='원룸 구조 추정'
    await save(o)
   }catch(e){
     forms.open=true
     msg(/[가-힣]/.test(e.message)?e.message:'공개 자료를 읽지 못했습니다. 아래에 보이는 매물 설명이나 사진으로 계속하세요.')
     forms.scrollIntoView({block:'nearest'})
   }finally{busy(false)}
 }
 $('choose').onclick=()=>{fill();msg('');forms.open=false;render();modal.showModal()}
 $('add').onclick=()=>{$('choose').click();$('urlInput').focus()}
 $('closeLib').onclick=()=>modal.close()
 $('extract').onclick=importURL
 $('urlInput').onkeydown=e=>{if(e.key==='Enter')importURL()}
 $('urlInput').oninput=()=>{
   const value=$('urlInput').value
   if(value!==pending.url&&pending.id){fill();$('urlInput').value=value}
   const id=naverArticle(value.trim())
   msg(id===D?'도룡하우스디어반 B동 · 35B · 전용 35.75㎡ · 3D 투어 준비됨':id?'네이버 지도에서 매물 '+id+'을 찾았어요.':'')
 }
 $('copied').oninput=()=>{
   const t=$('copied').value
   const bearing=t.match(/(동남|남동|남서|북동|북서|서남|동북|서북|남|북|동|서)향/)?.[1]
   if(bearing)pending.roomDirection=bearing
   if(/거실\s*기준/.test(t))pending.directionCriterion='거실'
   const addr=t.match(/(?:위치|소재지)\s*([가-힣]+(?:광역시|시|도)\s*[가-힣]+[시군구](?:\s*[가-힣]+[읍면동])?)/)?.[1]
   if(addr)pending.location=addr
   let area=netArea(t)||t.match(/전용(?:면적)?\s*[: ]*\s*(\d+(?:\.\d+)?)/)?.[1]||t.match(/\/\s*(\d+(?:\.\d+)?)\s*(?:㎡|m²)/i)?.[1]
   if(area)$('area').value=area
   if(/분리형/.test(t))$('structure').value='분리형 원룸'
   const count=countRooms(t)
   if(count>1)$('structure').value=count>2?count+'룸':'투룸'
   else if(/오픈형/.test(t))$('structure').value='오픈형 원룸'
 }
 $('upload').onchange=async()=>{
   busy(true)
   try{
    let arr=Array.from($('upload').files).slice(0,18)
    const loaded=[]
    for(let file of arr)if(file.size<18000000){try{loaded.push(await compressed(file))}catch{}}
    photos=loaded;$('attached').textContent='사진 '+photos.length+'장 선택됨'
    if(!photos.length)msg('JPEG, PNG 또는 WebP 사진을 사용해 주세요.')
   }finally{busy(false)}
 }
 $('createSpace').onclick=async()=>{
    busy(true)
    try{
     let url=validSource($('urlInput').value),id=updating||pending.articleId?pending.id:'local-'+hash(Date.now()+' '+url)
     await save({...pending,id,url,source:pending.source||'직접 입력',name:$('propName').value.trim().slice(0,32)||'내 공간 '+(entries.length+1),type:$('structure').value,area:+$('area').value,width:+$('width').value,rooms:countRooms($('structure').value)||1,photos})
    }catch(e){msg(e.message)}finally{busy(false)}
 }
 $('brandName').textContent='HouseSim'
 $('brandInfo').textContent=home.name+'  ·  '+home.area+'㎡'
 $('choose').title=[home.name,home.location||home.source,home.floor?home.floor.replace(/층$/,'')+'층':'','전용 '+home.area+'㎡','매물 변경'].filter(Boolean).join('  ·  ')
 $('choose').setAttribute('aria-label','HouseSim · '+home.name+' · 매물 변경')
 document.title='HouseSim · '+home.name
 $('guideTitle').textContent=home.name;$('location').textContent=[home.source,home.location,home.floor?home.floor.replace(/층$/,'')+'층':'',home.type].filter(Boolean).join(' · ')
 $('facts').innerHTML='<span>전용면적<b>'+safe(home.area)+'㎡</b></span><span>'+(home.doryong?'거실 방향<b>남서향':'사진<b>'+home.photos.length+'장')+'</b></span><span>구조<b>'+(home.doryong?'평면도 기반':home.generic?'자동 추정':home.photos.length?'사진 재구성':'3D 예시')+'</b></span>'
 $('method').textContent=home.desc
 $('sourceLink').hidden=!validSource(home.url);$('sourceLink').href=validSource(home.url)
 return home
}
