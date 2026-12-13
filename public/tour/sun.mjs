import {photoMode} from './photo-match.mjs'
import {compass,exposure,toClock,facing} from './solar.mjs'
import {isValid,canWalk} from './planner.mjs'
import {smallPhoto} from './product-assets.mjs'
const $=id=>document.getElementById(id)
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
const dayKR=()=>new Date(Date.now()+9*36e5).toISOString().slice(0,10)
const city={서울:[37.56,126.98],인천:[37.46,126.7],수원:[37.26,127.02],대전:[36.35,127.38],부산:[35.18,129.07],광주:[35.16,126.85],대구:[35.87,128.60],울산:[35.54,129.31],제주:[33.5,126.53],춘천:[37.88,127.73],강릉:[37.75,128.87],전주:[35.82,127.15],청주:[36.64,127.49]}
const sid=h=>'rw-sun-1-'+h.id
function tablePos(h,v){
 const b=h.blocks.find(v=>v.mat==='table')
 if(!b)return
 b.w=.654-v;b.x=h.X-.94+v*.5;h.fixture.slide=v
}
export function fixtureSetup(h){
 h.fixture={slide:0,curtain:h.doryong?.34:0}
 const coord=h.heim?[37.48,126.96]:h.modern?[37.49,127.01]:h.lat>32&&h.lat<40&&h.lng>123&&h.lng<132?[h.lat,h.lng]:city[Object.keys(city).find(k=>h.location?.includes(k))]||city.서울
 const bearing=h.heim?180:h.modern?225:compass(h.roomDirection)
 h.site={coord,bearing,source:h.generic?!!h.lat:true}
 h.defaults={lat:coord[0],lng:coord[1],date:dayKR(),minutes:h.modern||h.doryong?870:690,orientation:bearing??180,reference:h.heim?'side':'end',enabled:true,cover:1,transmission:h.modern?.78:.94,block:0}
 let prev={}
 try{prev=JSON.parse(localStorage.getItem(sid(h))||'{}')}catch{}
 h.cfg={...h.defaults,...prev.cfg}
 if(h.modern){
  tablePos(h,clamp(prev.slide||0,0,.51))
  h.fixture.curtain=clamp(prev.curtain||0,0,1)
 }
 if(h.doryong)h.fixture.curtain=clamp(prev.curtain??.34,0,1)
 if(h.modern||h.doryong)h.cfg.cover=1-.97*h.fixture.curtain
 h.sun=exposure(h,h.cfg);h.sunDirty=true
}
export function sunControls({home,mode,wake,ed,changed,toast,go,toggleLight,light,nearestPhoto,pics,picture,relocate,poses,enter}){
 const h=home,cfg=h.cfg,heim=h.heim,mod=h.modern
 const area=document.createElement('section');area.id='sunPanel';area.hidden=true
 const scenes=heim?'<div class="sRow"><button id="showSide">도로 쪽 창</button><button id="showEnd">침실 끝창</button></div><button id="viewOriginal" class="flatLink">실제 전망 사진</button>':''
 const fixture=h.doryong?'<div class="sliderRow"><label for="curtain">사선 창 롤블라인드</label><output id="curtainTxt"></output></div><input id="curtain" type="range" min="0" max="100" step="1"><p>네이버 35B 평면도에 맞춘 침실과 ㄷ자 주방입니다. 사진은 참고용이며 붙박이 수납장과 주방 아일랜드는 고정했어요.</p>':heim?'<button id="drawerBtn" class="bigBtn"></button><p>사진 속 행거 안 서랍을 분리할 수 있다고 가정합니다. 고정 여부는 현장에서 확인하세요.</p>':mod?'<div class="sliderRow"><label for="deskSlide">주방 보조 식탁</label><output id="tableTxt"></output></div><input id="deskSlide" type="range" min="0" max="51" step="1" aria-label="보조 식탁 밀어 넣기"><div class="sliderRow"><label for="curtain">커튼</label><output id="curtainTxt"></output></div><input id="curtain" type="range" min="0" max="100" step="1"><p>보조 식탁은 바퀴와 레일을 따라 움직인다고 가정했어요. 이동 가능 길이는 추정치입니다.</p>':''
 area.innerHTML='<div class="sRow titleRow"><strong>채광과 공간</strong><button id="sunClose" aria-label="채광 창 닫기">×</button></div>'+
 '<div class="sRow" id="sTabs"><button id="dayTab" class="act">시간별 채광</button><button id="roomTab">'+(h.generic?'창밖 보기':'기존 가구와 전망')+'</button></div>'+
 '<section id="dayBody"><div class="sRow"><b id="clockKR"></b><input id="solarDate" type="date" min="1980-01-01" max="2100-12-31" aria-label="채광 날짜"></div>'+
 '<div id="sChart" aria-label="시간대별로 창에 닿는 직사광 추정치"></div><input type="range" id="minutes" min="0" max="1435" step="5" aria-label="한국 시각">'+
 '<div class="sRow" id="spanSun"></div><div class="sRow timing"><button id="early">오전</button><button id="midday">정오</button><button id="late">오후</button><button id="playSun">재생</button></div>'+
 '<div id="rayResult"></div><div id="sunFacts"></div><div class="sRow"><button id="onlyDay"></button><button id="simSwitch"></button></div>'+
 '<div id="directionSource"></div><div class="sRow"><label>기준 창 방향<select id="sOrient" aria-label="기준 창 방향"></select></label><label>위치<select id="sWhere" aria-label="태양 위치를 계산할 지역"></select></label></div>'+
 (heim?'<select id="refWall" aria-label="안방 기준 창"><option value="side">도로 쪽 측면 창 기준</option><option value="end">침실 끝창 기준</option></select>':'')+
 '<details id="moreSky"><summary>각도 · 유리 · 앞 건물 보정</summary><div class="sliderRow">창 방위각 <output id="angleLabel"></output></div><input id="azimuth" aria-label="창 방위각" type="range" min="0" max="359" step="1">'+
 '<div class="sliderRow">앞 건물 가림각 <output id="coverLabel"></output></div><input id="obstruct" type="range" min="0" max="75" aria-label="맞은편 건물 가림각">'+
 '<div class="sliderRow">유리 투과율 <output id="glassLabel"></output></div><input id="glass" type="range" min="0" max="100" aria-label="유리 투과율">'+
 '<div class="sRow"><label>위도<input id="latN" type="number" min="32" max="40" step=".01"></label><label>경도<input id="lngE" type="number" min="123" max="132" step=".01"></label></div>'+
 '<p>맑은 날과 수평 지평선을 가정합니다. 앞 건물의 높이와 거리, 유리 특성은 현장에 맞게 조정하세요. 막대는 창에 닿는 빛의 상대량이며 실측 조도가 아닙니다.</p><a href="https://gml.noaa.gov/grad/solcalc/solareqns.PDF" rel="noreferrer" target="_blank">NOAA 태양 위치 계산식</a></details>'+
 '<button id="resetDay" class="flatLink">기본 설정 복원</button></section>'+
 '<section id="roomBody" hidden>'+fixture+(!h.generic?'<button class="bigBtn" id="fixtureDoor">'+(heim||h.doryong?'중문':'욕실 문')+' 열고 닫기</button>':'')+
 '<b class="sHead">창밖 풍경</b>'+scenes+'<p>'+(heim?'이 예시의 창에는 기본 하늘색을 적용했어요. 시간에 따른 밝기와 색은 추정입니다.':h.doryong?'중층으로만 안내된 매물입니다. 호실 전망은 확인되지 않아 밝은 유리로 표현했습니다.':mod?'불투명한 창으로 외부 풍경이 보이지 않아요. 직접 찍은 사진을 넣어 창밖을 비교할 수 있습니다.':'직접 찍은 사진을 창에 맞춰 보세요. 외부 풍경 정보가 없으면 유리만 표현합니다.')+'</p>'+
 (!heim?'<div class="sRow"><button id="attachView">전망 사진 넣기</button><button id="clearView">원래 유리</button></div><input type="file" accept="image/png,image/jpeg,image/webp" hidden id="addView">':'')+
 '<p>붙박이장, 벽걸이 가전, 주방과 욕실 설비는 고정했습니다.</p></section>'
 $('app').append(area)
 const labels=['북','북동','동','남동','남','남서','서','북서']
 for(let i=0;i<8;i++)$('sOrient').add(new Option(labels[i]+'향',i*45))
 $('sOrient').add(new Option('직접 설정','other'))
 $('sWhere').add(new Option(h.site.source?'매물 지역':'기본 지역','base'))
 for(const k in city)$('sWhere').add(new Option(k,k))
 $('sWhere').add(new Option('직접 입력','custom'))
 const tab=day=>{$('roomBody').hidden=day;$('dayBody').hidden=!day;$('dayTab').classList.toggle('act',day);$('roomTab').classList.toggle('act',!day)}
 let timer=null,shotId=0
 function stop(){clearInterval(timer);timer=null;$('playSun').textContent='재생'}
 function store(){try{localStorage.setItem(sid(h),JSON.stringify({cfg,slide:h.fixture.slide,curtain:h.fixture.curtain}))}catch{}}
 function paint(save=true){
   if(!cfg.date||!Number.isFinite(Date.parse(cfg.date)))cfg.date=dayKR()
   if(mod||h.doryong)cfg.cover=1-.97*h.fixture.curtain
   const t=exposure(h,cfg)
   h.sun=t;h.sunDirty=true;wake()
   if(save&&!timer)store()
   $('minutes').value=cfg.minutes;$('solarDate').value=cfg.date;$('clockKR').textContent=toClock(cfg.minutes)
   $('spanSun').innerHTML='<span>일출 '+toClock(t.rise)+'</span><small>한국 시각</small><span>일몰 '+toClock(t.set)+'</span>'
   $('sChart').replaceChildren()
   for(let m=0;m<1440;m+=20){
    const s=exposure(h,cfg,m),bar=document.createElement('i')
    bar.style.height=2+s.sky*8+Math.min(38,40*s.strength)+'px'
    bar.style.background=Math.abs(m-cfg.minutes)<=10?'#03634e':s.strength>.01?'#e9aa54':s.sky>.05?'#90b7c8':'#abb6b4'
    bar.title=toClock(m);$('sChart').append(bar)
   }
   $('rayResult').textContent=!cfg.enabled?'기본 조명 사용 중':t.height<=0?'해가 진 시간대':cfg.cover<.1?'커튼에 가려져 있어요':cfg.block>t.height?'앞 건물에 가림':t.direct<=.01?'직사광이 거의 없는 각도':(heim?(t.side>t.front?'도로 쪽 창':'침실 끝창'):h.doryong?'침실 사선 창':'거실 창')+'으로 햇빛이 들어와요'
   $('sunFacts').textContent='태양 고도 '+t.height.toFixed(1)+'° · 방위각 '+Math.round(t.az)+'° ('+facing(t.az)+')'
   $('onlyDay').textContent=light()?'실내등 끄기':'실내등 켜기';$('simSwitch').textContent=cfg.enabled?'채광 끄기':'채광 켜기'
   $('sOrient').value=cfg.orientation%45===0?cfg.orientation:'other'
   $('sWhere').value=cfg.lat===h.site.coord[0]&&cfg.lng===h.site.coord[1]?'base':Object.keys(city).find(k=>city[k][0]===cfg.lat&&city[k][1]===cfg.lng)||'custom'
   $('directionSource').textContent=(h.site.bearing!=null?'매물상 '+(h.directionCriterion||(h.generic?'창':'안방'))+' 기준 '+facing(h.site.bearing)+'향':'방향 미확인 · 남향 가정')+(heim?' · 기준 창 추정':h.doryong?' · 사선 창에 적용':h.generic&&!h.site.source?' · 위치 확인 필요':'')+'  /  현재 '+cfg.orientation+'°'
   if(heim)$('refWall').value=cfg.reference
   $('latN').value=cfg.lat;$('lngE').value=cfg.lng
   $('azimuth').value=cfg.orientation;$('angleLabel').textContent=cfg.orientation+'°'
   $('obstruct').value=cfg.block;$('coverLabel').textContent=cfg.block+'°'
   $('glass').value=cfg.transmission*100;$('glassLabel').textContent=Math.round(cfg.transmission*100)+'%'
   if(mod){
    $('deskSlide').value=Math.round(h.fixture.slide*100);$('tableTxt').textContent='약 '+Math.round(65.4-h.fixture.slide*100)+'cm 돌출'
    $('curtain').value=Math.round(h.fixture.curtain*100);$('curtainTxt').textContent=$('curtain').value+'% 닫음'
   }
   if(h.doryong){$('curtain').value=Math.round(h.fixture.curtain*100);$('curtainTxt').textContent=$('curtain').value+'% 닫음'}
   if(heim)$('drawerBtn').textContent=h.drawerOut?'행거에 서랍 되돌리기':'행거 서랍 분리해서 옮기기'
 }
 function close(){
   area.hidden=true;stop();store();$('sunStudy').setAttribute('aria-pressed','false');document.body.classList.remove('withSun');wake()
 }
 function open(day=true){
   if(mode()==='photo')enter('walk')
   endCompare();tab(day);area.hidden=false;$('sunStudy').setAttribute('aria-pressed','true');document.body.classList.add('withSun');paint(false)
 }
 function set(key,val){cfg[key]=val;cfg.enabled=true;paint()}
 $('sunStudy').onclick=()=>area.hidden?open():close()
 $('sunClose').onclick=close;$('dayTab').onclick=()=>tab(true);$('roomTab').onclick=()=>{stop();tab(false);paint(false)}
 $('minutes').oninput=e=>{stop();set('minutes',+e.target.value)}
 $('sChart').onclick=e=>{stop();const b=$('sChart').getBoundingClientRect();set('minutes',clamp(Math.round((e.clientX-b.x)*288/b.width)*5,0,1435))}
 $('solarDate').onchange=e=>{if(e.target.value&&e.target.validity.valid)set('date',e.target.value)}
 $('sOrient').onchange=e=>{if(e.target.value==='other'){$('moreSky').open=true;$('azimuth').focus()}else set('orientation',+e.target.value)}
 $('sWhere').onchange=e=>{
  if(e.target.value==='custom'){$('moreSky').open=true;$('latN').focus();return}
  ;[cfg.lat,cfg.lng]=city[e.target.value]||h.site.coord;paint()
 }
 for(let [key,id,l,r] of [['lat','latN',32,40],['lng','lngE',123,132]])$(id).onchange=e=>set(key,clamp(+e.target.value,l,r))
 if(heim)$('refWall').onchange=e=>set('reference',e.target.value)
 for(let [key,id,scale] of [['orientation','azimuth',1],['block','obstruct',1],['transmission','glass',.01]])$(id).oninput=e=>set(key,+e.target.value*scale)
 for(let [id,m] of [['early',540],['midday',720],['late',960]])$(id).onclick=()=>{stop();set('minutes',m)}
 $('playSun').onclick=()=>{
   if(timer){stop();store();return}
   const t=exposure(h,cfg)
   const a=clamp(Math.floor(t.rise/15)*15-15,0,1425),b=Math.ceil(t.set/15)*15+30
   set('minutes',a);$('playSun').textContent='멈춤'
   timer=setInterval(()=>{const m=cfg.minutes+15;set('minutes',m);if(m>=b){stop();store()}},184)
 }
 $('onlyDay').onclick=()=>{toggleLight();paint(false)}
 $('light').addEventListener('click',()=>{$('onlyDay').textContent=light()?'실내등 끄기':'실내등 켜기'})
 $('simSwitch').onclick=()=>{cfg.enabled=!cfg.enabled;paint()}
 $('resetDay').onclick=()=>{stop();Object.assign(cfg,h.defaults);if(mod||h.doryong)h.fixture.curtain=h.doryong?.34:0;paint()}
 if($('fixtureDoor'))$('fixtureDoor').onclick=()=>$('slide').click()
 if(heim){
   $('drawerBtn').onclick=()=>{
    if(ed.comparing)ed.cancel()
    if(!ed.detach()){toast('서랍을 옮길 공간이 부족합니다.');return}
    enter('edit');paint();close();toast(h.drawerOut?'서랍을 분리했어요. 드래그해서 옮기세요.':'서랍을 행거 안으로 되돌렸어요.')
   }
   $('showSide').onclick=()=>{relocate(poses[10]);close()}
   $('showEnd').onclick=()=>{relocate(poses[9]);close()}
   $('viewOriginal').hidden=!pics.length; $('viewOriginal').onclick=()=>{close();$('lookout').click()}
 }else{
  $('attachView').onclick=()=>$('addView').click()
  $('addView').onchange=async e=>{
   const f=e.target.files[0];if(!f)return
   try{
    const photo=await smallPhoto(f),im=new Image();im.src=photo;await im.decode()
    h.sightline(im);wake();toast('이 세션에 직접 올린 전망 사진을 적용했어요.')
   }catch{toast('사진을 열지 못했습니다.')}
   e.target.value=''
  }
  $('clearView').onclick=()=>{h.sightline(null);wake()}
 }
 function slide(v){
   if(ed.comparing)ed.cancel()
   const prev=h.fixture.slide;tablePos(h,v)
   if(!ed.items().every(p=>isValid(h,p,ed.items(),true))||!canWalk(h,ed.items())){
     tablePos(h,prev);toast('가구나 통로와 겹쳐 식탁을 꺼낼 수 없어요.')
   }
   changed(ed.items());paint()
 }
 if(mod){
  $('deskSlide').oninput=e=>slide(+e.target.value/100)
 }
 if(mod||h.doryong){
  $('curtain').oninput=e=>{h.fixture.curtain=+e.target.value*.01;paint()}
 }
 const {show:showCompare,end:endCompare,wrap}=photoMode({home:h,pics,nearestPhoto,relocate,poses,picture,wake,close,ed,enter})
 window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.querySelector('dialog[open]')&&(!wrap.hidden||!area.hidden)){e.stopImmediatePropagation();endCompare();close()}},true)
 const pickup=cast=>{
  if(!h.interactive?.length)return false
  const first=cast.intersectObjects(h.interactive.filter(x=>x.visible))[0]
  if(!first)return false
  if(mode()==='walk'&&first.distance>3.8)return false
  if(first.object.name==='roller'){h.fixture.curtain=h.fixture.curtain>.65?0:1;paint()}
  if(first.object.name==='worktop')slide(h.fixture.slide>.2?0:.51)
  open(false);return true
 }
 return {open,pickup,showCompare,changeMode:m=>{endCompare();if(m==='photo')close();if(heim)$('drawerBtn').textContent=h.drawerOut?'행거에 서랍 되돌리기':'행거 서랍 분리해서 옮기기'}}
}
