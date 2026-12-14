import {localize,productTitle} from './locale.mjs'
import * as T from './three.mjs'
import {models,fitOne} from './planner.mjs'
import {library,productDB,generate,pictureSrc,keepTemplate,smallPhoto,swatch,loadModel} from './product-assets.mjs'
import {dimensions,webLink,kindOf} from './product.mjs'
import {colorGuess} from './product-geometry.mjs'
import {rig} from './furniture.mjs'
const $=id=>document.getElementById(id)
const display=v=>Math.round(v*100)/100
const dims=p=>[p.w,p.d,p.h].map(v=>v?display(v):'–').join(' × ')+' cm'
const kindLabel={single:'침대',desk:'책상',drawer:'서랍장',chair:'의자',shelf:'선반·책장',closet:'옷장',sofa:'소파',table:'테이블',dining:'식탁',side:'협탁',lamp:'조명',object:'기타'}
const cats=['전체','침대','책상','의자','소파','수납','테이블','내 제품']
const compact=s=>s.toLowerCase().replace(/[\s.,/-]/g,'')
const cmIds=['pw','pd','ph'],keys=['w','d','h']
// Missing catalog photos get a category symbol, distinct from a product rendering.
const symbols={
 single:'M5 37V11h3v13h35v13M5 31h38M11 24v-6h10v6M23 24v-5h17l3 5',
 desk:'M4 18h40v4H4zM7 22v17m34-17v17M28 22v15h13M28 29h13M33 25h3M33 33h3',
 drawer:'M11 7h26v33H11zM11 18h26M11 29h26M21 12h6M21 23h6M21 34h6M14 40v2m20-2v2',
 sofa:'M9 23v-7q0-5 5-5h20q5 0 5 5v7M9 37v3m30-3v3M11 26h26M24 11v15M5 37V24q0-3 3-3t3 3v7h26v-7q0-3 3-3t3 3v13z',
 chair:'M16 9q0-3 4-3h8q4 0 4 3l-2 15H18zM13 29q0-2 2-2h18q2 0 2 2v3H13zM24 32v7M15 42l9-3 9 3M10 20h4v6m24-6h-4v6',
 shelf:'M10 5h28v38H10zM10 17h28M10 30h28M15 10v7M19 9v8M23 10l3 7M27 30v-8h7v8M14 38h10',
 closet:'M10 5h28v38H10zM24 5v38M20 21v6M28 21v6',
 table:'M5 17h38v5H5zM8 22v16h3V22m26 0v16h3V22',
 side:'M12 13h24v16H12zM12 29v10m24-10v10M22 21h4',
 object:'M24 5 42 15v18L24 43 6 33V15zM6 15l18 10 18-10M24 25v18'
}
function symbol(pic,kind){
 const ns='http://www.w3.org/2000/svg'
 const svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path')
 svg.setAttribute('viewBox','0 0 48 48');svg.setAttribute('aria-hidden','true')
 path.setAttribute('d',Object.hasOwn(symbols,kind)?symbols[kind]:symbols.object)
 path.setAttribute('stroke','currentColor');path.setAttribute('fill','none')
 svg.append(path);pic.replaceChildren(svg)
}


const layout='<section id="shopTop"><div><b>실제 제품 찾기</b><small id="subtitle"></small></div><button id="closeShop" aria-label="제품 창 닫기">×</button></section>'+
 '<div id="shopBody"><section id="resultsSide"><form id="searchForm"><input type="search" id="pfind" aria-label="제품명 또는 상품 주소" placeholder="제품명, 품번 또는 상품 주소"><button class="primary" id="find">검색</button></form>'+
 '<div id="categoryStrip"></div><div id="shopRow"><span id="found"></span><button id="sampleP">3D 예시</button><button id="searchHan">한샘몰 검색</button></div><div id="cards"></div>'+
 '<div class="importBar"><button id="custom">사진 · 치수 입력</button><button id="bring3d">GLB 가져오기</button></div></section>'+
 '<section id="modelSide"><div id="previewTop"><button id="backList">목록</button><span id="quality"></span><button id="showImage">제품 사진</button></div>'+
 '<div id="modelStage"><canvas id="turntable" aria-label="제품을 드래그해 회전"></canvas><img hidden id="refPic" alt="상품 참고 사진"><span id="modelTip">드래그해 돌려보기</span></div>'+
 '<div id="productInfo"><div class="nameRow"><b id="pname"></b><a id="sourceP" target="_blank" rel="noreferrer">상품 페이지</a></div><span id="productNotes"></span>'+
 '<div class="dimRow"><label>가로<input id="pw" inputmode="decimal" type="number" step="any"></label><label>깊이<input id="pd" type="number" inputmode="decimal" step="any"></label><label>높이<input id="ph" inputmode="decimal" type="number" step="any"></label><label>단위<select id="punit"><option value="1">cm</option><option value=".1">mm</option><option value="2.54">인치</option><option value="100">m</option></select></label></div>'+
 '<details id="editDetails"><summary>제품 정보 · 사진 · 모델 설정</summary><div class="prodFields"><input id="pLabel" aria-label="이름" placeholder="제품 이름" maxlength="85"><select id="pType" aria-label="종류"></select></div>'+
 '<textarea id="specText" aria-label="제품 설명" placeholder="규격 붙여넣기  예) W1200 × D600 × H740 mm"></textarea>'+
 '<div class="prodFields"><select id="pMode" aria-label="재구성 방식"><option value="shape">종류·치수로 모델링</option><option value="photo">사진 윤곽으로 입체화</option><option value="glb">원본 GLB</option></select><label>색상 <input id="pColor" type="color" aria-label="제품 색상"></label><button id="file3dBtn">GLB 선택</button></div>'+
 '<div id="photoFields"><button id="pFrontBtn">정면 사진</button><button id="pSideBtn">오른쪽 사진</button><button id="storePhoto">상품 사진 사용</button></div><p id="photoGuide">단색 배경에서 정면과 우측면을 곧게 찍은 사진의 윤곽을 교차해 외형을 추정해요. 정면만 쓰면 같은 두께로 돌출돼요.</p>'+
 '<input type="file" hidden id="pFront" accept="image/jpeg,image/png,image/webp"><input type="file" hidden id="pSide" accept="image/jpeg,image/png,image/webp"><input type="file" hidden id="pGlb" accept=".glb"></details>'+
 '<div id="otherPhotos"></div><div id="pStatus" role="status"></div></div>'+
 '<div id="pAction"><button id="saveP">내 제품 저장</button><button class="primary" id="putP">집에 배치</button></div></section></div>'
async function post(body){
 const r=await fetch('/api/products',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(16000)})
 if(!r.headers.get('content-type')?.includes('application/json'))throw Error('쇼핑몰 정보를 확인할 수 없어요.')
 const j=await r.json()
 if(j.error)throw Error(j.error)
 return j
}
async function downloadGLB(url){
 const r=await fetch(url,{credentials:'same-origin',signal:AbortSignal.timeout(45000)})
 if(!r.ok||Number(r.headers.get('content-length'))>24*1024*1024)throw Error('모델을 열 수 없어요. 24MB 이하 GLB를 선택해 주세요.')
 return r.arrayBuffer()
}
function viewer(){
 const canvas=$('turntable'),scene=new T.Scene(),cam=new T.OrthographicCamera(-2,2,2,-2,.01,100)
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true})
 renderer.setPixelRatio(Math.min(2,devicePixelRatio||1))
 rig(scene)
 const shadow=document.createElement('canvas');shadow.width=shadow.height=256
 const c=shadow.getContext('2d'),a=c.createRadialGradient(128,128,8,128,128,128)
 a.addColorStop(0,'#162620a0');a.addColorStop(.57,'#16262072');a.addColorStop(1,'#16262000')
 c.fillStyle=a;c.fillRect(0,0,256,256)
 const plane=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:new T.CanvasTexture(shadow),transparent:true,opacity:.53,depthWrite:false}))
 plane.rotation.x=-Math.PI/2;scene.add(plane)
 let item,yaw=.51,tilt=.348,bounds,drag
 function draw(){
  if(!item||!canvas.clientWidth||!canvas.clientHeight||!$('shop').open)return
  const w=canvas.clientWidth,h=canvas.clientHeight,ratio=w/h,ex=bounds.x*Math.abs(Math.cos(yaw))+bounds.z*Math.abs(Math.sin(yaw)),ez=bounds.z*Math.abs(Math.cos(yaw))+bounds.x*Math.abs(Math.sin(yaw))
  const span=Math.max((bounds.y*Math.cos(tilt)+ez*Math.sin(tilt))*.625,ex/ratio*.6,.04)
  cam.left=-span*ratio;cam.right=-cam.left;cam.top=span;cam.bottom=-span
  cam.position.set(9*Math.sin(yaw)*Math.cos(tilt),9*Math.sin(tilt)+bounds.y/2,9*Math.cos(yaw)*Math.cos(tilt));cam.lookAt(0,bounds.y/2,0);cam.updateProjectionMatrix()
  renderer.setSize(w,h,false);renderer.render(scene,cam)
 }
 new ResizeObserver(draw).observe(canvas)
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]}
 canvas.onpointermove=e=>{if(!drag)return;yaw-=(e.clientX-drag[0])*.014;tilt=Math.min(1.5,Math.max(.025,tilt+(e.clientY-drag[1])*.01));drag=[e.clientX,e.clientY];draw()}
 canvas.onlostpointercapture=()=>drag=null
 return (unit,p)=>{
  if(item)scene.remove(item)
  item=unit?.clone(true)
  if(!item){renderer.clear();return}
  bounds=new T.Vector3(p.w/100,p.h/100,p.d/100)
  item.scale.multiply(bounds);scene.add(item);plane.scale.set(bounds.x*1.63,bounds.z*1.63,1);plane.position.y=-.004
  draw()
 }
}
export function shop({home,items,place,toast}){
 const modal=document.createElement('dialog');modal.id='shop';modal.innerHTML=layout;document.body.append(modal)
 const status=(s,e=false)=>{$('pStatus').textContent=localize(s);$('pStatus').classList.toggle('bad',e)}
 const find=$('pfind')
 const cardFor=new WeakMap()
 let currentProduct
 function markProduct(p){
   currentProduct=p
   for(const b of $('cards').querySelectorAll('.cardP'))b.setAttribute('aria-pressed',cardFor.get(b)===p)
 }
 let catalog=[],shown=[],category='전체',sel={},version=0,currentUnit=1,thumbView,activeModel,trial,ready=false,timer,batch=18
 const example={name:'Sheen Chair · 벨벳 의자',kind:'chair',brand:'Wayfair · 3D 예시',url:'https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/SheenChair',glb:'/tour/products/example.glb',example:true}
 function photo(url){
   const e=$('refPic')
   if(url){e.hidden=false;e.src=pictureSrc(url);$('modelTip').textContent='제품 참고 사진';$('showImage').textContent='3D 모델'}
   else{e.hidden=true;$('modelTip').textContent=activeModel?'드래그해 돌려보기':'제품 치수를 입력해 주세요';$('showImage').textContent='제품 사진'}
 }
 function fields(){
  const unit=+$('punit').value
  for(let i=0;i<3;i++)$(cmIds[i]).value=sel[keys[i]]?Math.round(sel[keys[i]]/unit*10000)/10000:''
 }
 function inputDims(){for(let i=0;i<3;i++)sel[keys[i]]=Math.round((+$(cmIds[i]).value||0)*currentUnit*100)/100}
 function nameLabel(){
   $('pname').textContent=sel.name||'직접 추가하는 제품'
   const source=$('sourceP'),url=webLink(sel.url)
   if(source.getAttribute('href')!==url){
     const link=source.cloneNode(true)
     if(url)link.href=url
     else link.removeAttribute('href')
     link.hidden=!url
     source.replaceWith(link)
   }
   $('quality').textContent=sel.mode==='glb'?(sel.example?'GLB · 샘플':'GLB · 원본 형상'):sel.mode==='photo'?(sel.side?'사진 2장 · 윤곽 추정':'정면 · 윤곽 추정'):sel.ref?'상품 치수 · 외형 재구성':'치수 · 외형 추정'
   $('productNotes').textContent=[sel.brand,sel.sku,sel.note].filter(Boolean).join(' · ')
   $('showImage').hidden=!(sel.thumb||sel.image||sel.front);$('storePhoto').hidden=!(sel.thumb||sel.image)
   $('pMode').value=sel.mode;$('pMode').querySelector('[value="glb"]').disabled=!sel.bytes
   $('pColor').disabled=sel.mode==='glb'
   $('pFrontBtn').textContent=sel.front?'정면 변경':'정면 사진';$('pSideBtn').textContent=sel.side?'우측면 제거':'오른쪽 사진'
 }
 function lockUI(){
  ready=false;trial=null;$('saveP').disabled=true;$('putP').disabled=true
 }
 const asItem=()=>{const base=models.find(p=>p.kind===sel.kind)||{group:'생활'}
  return {...base,title:sel.name||kindLabel[sel.kind]||'내 제품',kind:sel.kind,product:sel.uid||'preview',w:sel.w/100,h:sel.h/100,d:sel.d/100,id:-1,r:0,x:0,z:0}}
 async function update(draw=true,note=''){
   const v=++version;lockUI();nameLabel()
   try{
    if(!keys.every(k=>sel[k]>=2&&sel[k]<=600)){
      activeModel=null;thumbView?.(null);photo(sel.thumb||sel.image||sel.front)
      status(note||'가로·깊이·높이를 확인해 주세요. 각 변은 2~600cm까지 입력할 수 있어요.',true);return
    }
    if(sel.mode==='photo'&&!sel.front){$('editDetails').open=true;status('정면 사진을 먼저 선택해 주세요.',true);return}
    if(draw||!activeModel){
     const gen=await generate(sel)
     if(v!==version)return
     activeModel=gen.unit
    }
    thumbView??=viewer();thumbView(activeModel,sel);photo()
    const item=asItem();trial=fitOne(home,item,items());ready=true
    $('saveP').disabled=false;$('putP').disabled=!trial
    const reason=item.h>home.ceiling-.015?'예상 천장 높이 '+display(home.ceiling*100)+'cm를 고려하면 높이가 맞지 않아요.':'현재 배치에서 벽·가구·통로를 피해 놓을 자리가 없어요.'
    status((note?note+' ':'')+(trial?'배치 가능 · 바닥 '+(item.d*item.w).toFixed(2)+'㎡ · 천장까지 약 '+display((home.ceiling-item.h)*100)+'cm':reason),!trial)
    if(sel.mode==='glb')$('modelTip').textContent='원본 비율 확인 · 드래그해 회전'
   }catch(e){if(v===version)status(/[가-힣]/.test(e.message)?e.message:'이 모델은 열 수 없어요. 사진이나 치수로 진행해 주세요.',true)}
 }
 function choose(p){
  sel={...p,name:productTitle(p),mode:p.mode||'shape',kind:p.kind||'object',color:p.color||colorGuess(p.name||'')}
  currentUnit=1;$('punit').value='1';fields();$('pLabel').value=sel.name||'';$('pType').value=sel.kind;$('pColor').value=sel.color
  $('specText').value='';$('editDetails').open=!(p.w&&p.h&&p.d);$('otherPhotos').replaceChildren()
  const photos=Array.from(new Set([p.sizeImage,...(p.images||[])].filter(Boolean)))
  for(const src of photos){
    const b=document.createElement('button');b.type='button';b.title='참고 사진 열기'
    if(src===p.sizeImage){
     const a=document.createElement('a');a.href=src;a.textContent='제품 사이즈표 보기';a.target='_blank';a.rel='noreferrer';$('otherPhotos').append(a);continue
    }
    const img=new Image();img.alt='제품 사진';img.loading='lazy';img.src=pictureSrc(src);img.onerror=()=>b.remove()
    b.append(img);b.onclick=()=>{sel.image=src;sel.thumb='';photo(src)};$('otherPhotos').append(b)
  }
  nameLabel()
 }
 async function getModel(bytes,title,base={}){
   const v=++version;lockUI();status('3D 파일의 실제 외곽을 계산하고 있어요…')
   const result=await loadModel(bytes)
   if(v!==version)return
   const [w,d,h]=result.dims
   activeModel=result.unit
   choose({...base,kind:base.kind||kindOf(title),name:title,mode:'glb',bytes,w:base.w||w,d:base.d||d,h:base.h||h,note:'모델 원본 '+[w,d,h].join(' × ')+' cm'})
   await update(false)
 }
 async function select(p,fetchPage=true){
  markProduct(p)
  clearTimeout(timer)
  const v=++version;modal.classList.add('selected');$('modelSide').scrollTop=0;activeModel=null;thumbView?.(null);lockUI()
  choose(p);photo(p.thumb||p.image||p.front)
  status('제품 치수를 읽고 있어요…')
  try{
   if(document.documentElement.hasAttribute('data-demo')&&p.url&&!p.w&&!p.glb&&!p.uid){
     $('editDetails').open=true
     await update(true,document.documentElement.lang==='ko'?'실제 제품 치수를 입력해 주세요.':'Enter the product dimensions. Live lookup is available locally.')
     return
   }
   if(p.url&&!p.w&&!p.glb&&!p.uid&&fetchPage){
    const info=await post({url:p.url})
    if(v!==version)return
    p={...p,...info};choose(p);photo(p.image)
    if(!p.ref&&p.image&&sel.color==='#b49572'){
      const token=v;swatch(p.image).then(c=>{if(token===version&&!sel.uid){sel.color=c;$('pColor').value=c;update()}}).catch(()=>{})
    }
   }
   if(p.glb&&!p.bytes){
    status('3D 모델과 재질을 불러오고 있어요…')
    const bytes=await downloadGLB(p.glb)
    if(v!==version)return
    await getModel(bytes,p.name||'내 GLB 제품',p);return
   }
   await update()
  }catch(e){
    if(v!==version&&p.glb===undefined)return
    $('editDetails').open=true
    await update(true,/[가-힣]/.test(e.message)?e.message:'상품 정보를 읽을 수 없어요. 사진이나 규격을 입력해 주세요.')
  }
 }
 function cards(reset=true){
   if(reset){$('cards').replaceChildren();$('cards').scrollTop=0;batch=18}
   for(const p of shown.slice(reset?0:batch-18,batch)){
    const b=document.createElement('button');b.className='cardP'
    cardFor.set(b,p);b.setAttribute('aria-pressed',p===currentProduct)
    const url=p.preview||p.thumb||p.image||p.front
    const pic=document.createElement('span');pic.className='picP'
    const img=new Image();img.alt='';img.loading='lazy';img.decoding='async'
    if(url){
     img.src=url.startsWith('https://www.ikea.com/')?url.split('?')[0]+'?f=xs':url
     img.onerror=()=>{
       const backup=p.thumb&&p.thumb!==url?p.thumb:url.startsWith('https:')?pictureSrc(url):''
       if(backup&&!img.dataset.tried){img.dataset.tried='1';img.src=backup}
       else symbol(pic,p.kind)
     }
     pic.append(img)
    }else symbol(pic,p.kind)
    b.append(pic);const label=document.createElement('b');label.textContent=productTitle(p)
    const info=document.createElement('small');info.textContent=p.w&&p.h&&p.d?dims(p):(p.brand||'IKEA')+' · '+(kindLabel[p.kind]||p.category||'가구')
    b.title=label.textContent+' · '+localize(info.textContent)
    b.append(label,info);b.onclick=()=>select(p);$('cards').append(b)
   }
   if(shown.length>batch){let more=document.createElement('button');more.id='moreCards';more.textContent='다음 제품 보기';more.onclick=()=>{more.remove();batch+=18;cards(false)};$('cards').append(more)}
   if(!shown.length){
    const empty=document.createElement('p');empty.className='emptyP'
    empty.textContent=document.documentElement.hasAttribute('data-demo')?
      (document.documentElement.lang==='ko'?'검색 결과가 없어요. 제품명이나 품번을 확인하거나 치수를 직접 입력하세요.':'No matches. Try another name or SKU, or enter dimensions below.'):
      localize('일치하는 제품이 없어요. 한샘몰 검색, 상품 링크 또는 직접 입력을 이용해 보세요.')
    $('cards').append(empty)
   }
 }
 function filter(){
  let q=find.value.trim(),terms=q.toLowerCase().split(/\s+/).map(compact)
  for(let b of $('categoryStrip').children)b.classList.toggle('on',b.dataset.category===category)
  let source=category==='내 제품'?[...library.values()].reverse():catalog
  shown=source.filter(p=>(category==='전체'||category==='내 제품'||(category==='수납'?['shelf','drawer','closet','side'].includes(p.kind):category==='테이블'?['dining','table','side'].includes(p.kind):kindLabel[p.kind]===category))&&terms.every(t=>compact([p.name,p.brand,p.sku,p.url,p.category,kindLabel[p.kind],localize(kindLabel[p.kind]),p.kind,productTitle(p)].join(' ')).includes(t)))
  $('found').textContent=(category==='내 제품'?'저장한 제품':'이케아 코리아')+' '+shown.length+'개'
  cards()
 }
 for(let k of cats){let b=document.createElement('button');b.dataset.category=k;b.textContent=localize(k);b.onclick=()=>{category=k;if(/^https?:/.test(find.value))find.value='';filter()};$('categoryStrip').append(b)}
 for(let [k,t] of Object.entries(kindLabel))$('pType').add(new Option(t,k))
 $('searchForm').onsubmit=e=>{
  e.preventDefault();let term=find.value.trim()
  if(/^https?:|^www\./i.test(term)){
    let link=webLink(term.replace(/^www\./,'https://www.'))
    if(!link){$('found').textContent='https 주소를 확인해 주세요.';return}
    const target=new URL(link)
    const match=catalog.find(p=>p.url?.split('?')[0].replace(/\/$/,'')===link.split('?')[0].replace(/\/$/,''))
    if(match)return select(match)
    const model=/\.glb$/i.test(target.pathname)
    select({url:link,name:model?target.pathname.split('/').pop().replace(/\.glb$/i,''):'',glb:model?link:''})
  }else{filter();if(shown.length)select(shown[0])}
 }
 find.oninput=()=>{if(!/^https?:|^www\./i.test(find.value)){if(category==='내 제품'&&!library.size)category='전체';filter()}}
 $('searchHan').onclick=async()=>{
  const q=find.value.trim()||category
  if(q.length<2||q==='전체'||q==='내 제품'||q.startsWith('http')){$('found').textContent='상품명을 먼저 입력하세요.';return}
  $('found').textContent='한샘몰에서 검색 중…';$('searchHan').disabled=true
  try{const data=await post({query:q});if((find.value.trim()||category)!==q)return;shown=data.items;$('found').textContent='한샘몰 '+shown.length+'개';cards()}catch{$('found').textContent='한샘몰을 읽지 못했어요.'}finally{$('searchHan').disabled=false}
 }
 $('showImage').onclick=()=>photo($('refPic').hidden?(sel.thumb||sel.image||sel.front):null)
 $('custom').onclick=()=>{const link=webLink(find.value);select({name:link?'':find.value.trim().slice(0,75),url:link,kind:kindOf(find.value)},false)}

 $('pGlb').onchange=async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return
  const p=e.target.dataset.attach==='1'?sel:{}
  modal.classList.add('selected')
  try{if(f.size>24*1024*1024)throw Error('24MB 이하의 GLB 파일만 열 수 있어요.');await getModel(await f.arrayBuffer(),p.name||f.name.replace(/\.glb$/i,''),p)}
  catch(err){status(/[가-힣]/.test(err.message)?err.message:'GLB를 열 수 없어요. 내장 텍스처를 확인해 주세요.',true)}
 }
 $('file3dBtn').onclick=()=>{$('pGlb').dataset.attach='1';$('pGlb').click()}
 $('bring3d').onclick=()=>{$('pGlb').dataset.attach='0';$('pGlb').click()}
 async function setPic(src,key){
  try{
   const v=await smallPhoto(src);sel[key]=v;sel.mode='photo'
   if(key==='front'){sel.color=await swatch(v);$('pColor').value=sel.color}
   await update()
  }catch{status('사진을 불러올 수 없어요. 밝은 단색 배경의 제품 사진을 선택하세요.',true)}
 }
 $('storePhoto').onclick=()=>setPic(sel.thumb||sel.image,'front')
 for(const key of ['Front','Side']){
  $('p'+key+'Btn').onclick=()=>{if(key==='Side'&&sel.side){delete sel.side;update();return}$('p'+key).click()}
  $('p'+key).onchange=e=>{const f=e.target.files[0];e.target.value='';if(f&&f.size<18000000)setPic(f,key.toLowerCase());else if(f)status('18MB 이하의 사진을 사용해 주세요.',true)}
 }
 $('pLabel').onchange=()=>{sel.name=$('pLabel').value.trim().slice(0,85);if(sel.kind==='object'){sel.kind=kindOf(sel.name);$('pType').value=sel.kind}update(sel.mode==='shape')}
 $('pType').onchange=e=>{sel.kind=e.target.value;update(sel.mode==='shape')}
 $('pColor').onchange=e=>{sel.color=e.target.value;update()}
 $('pMode').onchange=e=>{sel.mode=e.target.value;update()}
 $('specText').oninput=e=>{
   const d=dimensions(e.target.value)
   if(!Object.keys(d).length)return
   Object.assign(sel,d);fields();update(sel.mode==='shape')
 }
 $('punit').onchange=e=>{currentUnit=+e.target.value;fields()}
 for(const k of cmIds)$(k).oninput=()=>{lockUI();clearTimeout(timer);inputDims();timer=setTimeout(()=>update(sel.mode==='shape'),210)}
 async function finish(add){
  if(!ready||!activeModel||add&&!trial)return
  const seat=trial,asset=activeModel
  const p={...sel,uid:crypto.randomUUID(),name:sel.name||kindLabel[sel.kind]||'내 제품'}
  const match=sel.uid&&library.get(sel.uid)
  if(match&&['name','w','d','h','color','kind','mode','front','side','bytes'].every(k=>p[k]===match[k]))p.uid=match.uid
  lockUI()
  try{await productDB('put',p)}catch{await update(false);status('저장하지 못했어요. 브라우저의 저장 공간과 권한을 확인해 주세요.',true);return}
  library.set(p.uid,p);keepTemplate(p.uid,asset);sel=p
  if(add){
   const item={...asItem(),...seat,product:p.uid,title:p.name}
   if(place(item)){modal.close();toast('제품을 배치했어요. 끌어서 옮겨 보세요.');return}
   await update(false,'현재 공간을 다시 확인해 주세요.');return
  }
  find.value='';category='내 제품';filter();modal.classList.remove('selected')
  await update(false,'이 브라우저의 내 제품에 저장했어요.')
 }
 $('putP').onclick=()=>finish(true);$('saveP').onclick=()=>finish(false)
 $('closeShop').onclick=()=>modal.close()
 $('backList').onclick=()=>modal.classList.remove('selected')
 modal.onclose=()=>{version++;clearTimeout(timer)}
 $('openShop').onclick=async()=>{
  modal.showModal();modal.classList.remove('selected')
  if(document.documentElement.hasAttribute('data-demo'))$('searchHan').hidden=true
  $('subtitle').textContent=home.name+' · 전용 '+home.area+'㎡'
  if(!catalog.length){
    try{catalog=await (await fetch('/tour/products/catalog.json')).json()}catch{$('found').textContent='목록을 열지 못했어요.'}
    $('sampleP').onclick=()=>select(example)
  }
  category='전체';find.value='';filter()
  if(catalog[0]&&modal.open){let init=select(catalog[0]);modal.classList.remove('selected');await init}
 }
 return {open:()=>$('openShop').click()}
}
