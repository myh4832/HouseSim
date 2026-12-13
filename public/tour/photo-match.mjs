import {fitOne,comparePlans,models} from './planner.mjs'
// Solved from fixed landmarks in the published photographs. Camera position in metres,
// YXZ Euler angles (radians) and tangent of the half vertical field of view.
const shots={
 "m7": [-0.0699,0.71192,1.57636,0.0524,-0.0423,-0.01722,0.46987],
 "m2": [-0.86217,0.8795,1.56801,-0.2273,-0.05722,-0.09914,0.52817],
 "m1": [-0.91304,0.80454,1.54857,-0.21959,0.01757,-0.04682,0.73854],
 "m6": [-0.63457,0.84132,1.54626,-0.03335,-0.03775,-0.03717,0.61846],
 "m8": [-0.494,0.6925,1.54767,-0.04834,-0.04362,-0.02095,0.65078],
 "m3": [-0.54977,0.71677,-2.62179,3.2744,-0.02338,0.04441,0.57095],
 "m9": [-0.56246,0.74169,-2.49236,-2.88245,0.00263,0.05717,0.78506],
 "m10": [-1.18531,1.27606,-1.30042,-2.51948,0.03862,0.0015,0.61157],
 "h5": [-0.53486,1.43371,-0.0568,-0.14659,-0.30516,0.00588,1.11948],
 "h3": [-0.09505,1.05681,2.96375,-0.00453,-0.12898,-0.01062,0.94091],
 "h1": [-0.09025,1.09023,-2.48284,-3.12748,-0.04256,0.00204,0.89336],
 "h8": [-0.56468,1.45435,1.33778,-1.6028,-0.19261,0.00107,0.95731]
}
export const presets=[{"name":"MICKE 미케 책상 - 화이트 105x50 cm","brand":"IKEA","ref":"micke","sku":"803.542.76","w":105,"d":50,"h":75,"thumb":"/tour/products/micke.jpg","kind":"desk","url":"https://www.ikea.com/kr/ko/p/micke-desk-white-80354276/"},{"name":"MALM 말름 높은침대프레임 - 화이트스테인 참나무 무늬목/뢴세트 90x200 cm","brand":"IKEA","ref":"malmoak","sku":"291.572.98","w":105,"d":209,"h":100,"thumb":"/tour/products/malmoak.jpg","kind":"single","url":"https://www.ikea.com/kr/ko/p/malm-bed-frame-high-white-stained-oak-veneer-loenset-s29157298/"},{"name":"ALEX 알렉스 서랍유닛 - 다크그레이 36x70 cm","brand":"IKEA","ref":"alexg","sku":"105.888.96","w":36,"d":58,"h":70,"thumb":"/tour/products/alexg.jpg","kind":"drawer","url":"https://www.ikea.com/kr/ko/p/alex-drawer-unit-dark-grey-10588896/"}]
export const lookup=(h,id)=>shots[h.dir+id]
export function sampleSet(h) {
 const result=[]
 for(let i of [1,0,2]){
  const p=presets[i],row={...models.find(a=>a.kind===p.kind),id:9800+i,x:0,z:0,r:0,title:p.name,product:'catalog:'+p.ref,w:p.w/100,d:p.d/100,h:p.h/100,thumb:p.thumb}
  const q=fitOne(h,row,result)
  if(q)result.push(q)
 }
 return comparePlans(h,result)
}
export function photoMode({home:h,pics,nearestPhoto,relocate,poses,picture,wake,close,ed,enter}){
 const $=id=>document.getElementById(id)
 const wrap=document.createElement('div')
 wrap.id='wipe';wrap.hidden=true
 const backdrop=document.createElement('img')
 backdrop.id='stagePhoto';backdrop.alt='';backdrop.hidden=true
 $('view').before(backdrop)
 wrap.innerHTML='<div id="fitFrame"><img id="matchPic" alt="매물 실내 사진"><div id="wipeHandle"></div><input type="range" min="0" max="100" id="wipePos" aria-label="원본과 시뮬레이션 경계"></div><div id="matchModes"><button id="roomModel">3D 비교</button><button id="stageMode">사진에 배치</button><button id="tryKit">가구 예시</button></div><div id="compareCtl"><button id="prevMatch" aria-label="이전 실내 사진">이전</button><span id="matchLabel"></span><button id="nextMatch" aria-label="다음 실내 사진">다음</button><button id="editMatch">가구 편집</button><button id="finishMatch">닫기</button></div>'
 $('app').append(wrap)
 $('comparePhoto').hidden=h.generic||h.doryong||!pics.length
 let shotId=0,active='model',example,src=''
 const n=h.heim?9:pics.length
 const valid=Array.from({length:n},(_,i)=>i+1).filter(i=>lookup(h,i))
 function resize(){
   if(!h.photoRatio)return
   const w=innerWidth,b=innerHeight,r=h.photoRatio
   $('app').style.setProperty('--px',Math.max(0,(w-b*r)/2)+'px')
   $('app').style.setProperty('--py',Math.max(0,(b-w/r)/2)+'px')
 }
 window.addEventListener('resize',resize)
 function end(){
   if(wrap.hidden)return
   h.photoRatio=0;h.anchor=null;h.composite=false;wrap.hidden=true;backdrop.hidden=true
   if(active==='kit')ed.photoPreview(null)
   document.body.classList.remove('withMatch');wake()
 }
 function show(id,choice=active){
  if(!pics.length||h.generic)return
  if(!ed.items().length&&choice==='user')choice='kit'
  close()
  if(choice!=='model'&&!lookup(h,id))id=valid.reduce((a,b)=>Math.abs(a-id)<=Math.abs(b-id)?a:b)
  id=(id+n-1)%n+1
  relocate(poses[id-1])
  active=choice;shotId=id
  const anchor=lookup(h,id)
  h.anchor=anchor;h.composite=choice!=='model'
  if(active==='kit'){
    example??=sampleSet(h)
    ed.photoPreview((example[h.heim?1:0]||example[0])?.placed||[])
  }else ed.photoPreview(null)
  const image=$('matchPic')
  src=picture(pics[id-1])
  image.onload=()=>{if(shotId===id&&!wrap.hidden&&image.naturalHeight){h.photoRatio=image.naturalWidth/image.naturalHeight;resize();wake()}}
  h.photoRatio=0
  image.src=src
  backdrop.src=src;backdrop.hidden=!h.composite
  const point=choice==='model'?50:12
  $('wipePos').value=point;wrap.style.setProperty('--wipe',point+'%')
  wrap.dataset.active=choice
  $('stageMode').hidden=!ed.items().length
  $('stageMode').textContent='내 가구 합성'
  $('tryKit').textContent='IKEA 예시'
  for(let [id,k] of [['tryKit','kit'],['roomModel','model'],['stageMode','user']])$(id).setAttribute('aria-pressed',k===choice)
  $('matchLabel').textContent='사진 '+shotId+' · '+(choice==='kit'?'말름 · 미케 · 알렉스':choice==='user'?'합성 미리보기':'추정 시점')
  wrap.hidden=false;document.body.classList.add('withMatch')
  if(image.complete)image.onload()
  wake()
 }
 function step(sign){
   const i=valid.indexOf(shotId)
   show(active==='model'?shotId+sign:valid[(i+sign+valid.length)%valid.length])
 }
 $('wipePos').oninput=e=>wrap.style.setProperty('--wipe',e.target.value+'%')
 $('prevMatch').onclick=()=>step(-1);$('nextMatch').onclick=()=>step(1)
 $('comparePhoto').onclick=()=>show(Math.min(n,nearestPhoto()),'model')
 $('stageMode').onclick=()=>show(shotId,'user')
 $('tryKit').onclick=()=>show(shotId,'kit')
 $('roomModel').onclick=()=>show(shotId,'model')
 $('finishMatch').onclick=end
 $('editMatch').onclick=()=>{end();enter('edit')}
 window.addEventListener('keydown',e=>{
   if(wrap.hidden||e.target.tagName==='INPUT'||e.ctrlKey||e.metaKey||e.altKey)return
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){step(e.key==='ArrowLeft'?-1:1);e.stopImmediatePropagation()}
   else if(e.key!=='Escape')e.stopImmediatePropagation()
 },true)
 return {show,end,wrap}
}
