import {clearances,encodeLayout,decodeLayout,footprintFit} from './fit.mjs'
import {shape,dist} from './planner.mjs'
import {localize,language} from './locale.mjs'
import {sampleSet} from './photo-match.mjs'

const t=(en,ko)=>language==='ko'?ko:en
const name=p=>localize(p.title)||t('Item','가구')
const cm=n=>Math.round(n*1000)/10
const dirs=[t('Left','왼쪽'),t('Top','위쪽'),t('Right','오른쪽'),t('Bottom','아래쪽')]
const fmt=n=>cm(n)+' cm'
const descriptions=[t('Suggested layout','추천 배치'),t('My layout','내 배치'),t('Shared layout','공유받은 배치'),t('Example','예시')]

function drawSheet(canvas,home,items,selected,side,ruler,points){
  const ctx=canvas.getContext('2d'),W=canvas.width,H=canvas.height
  const k=Math.min((W-120)/home.D,(H-106)/home.W)
  const X=p=>W/2+(p.z-home.mid)*k,Y=p=>H/2-p.x*k
  const rect=(p,fill,edge='#bbcfc5',w=2)=>{
    ctx.beginPath()
    ctx.rect(X(p)-p.d*k/2,Y(p)-p.w*k/2,p.d*k,p.w*k)
    ctx.fillStyle=fill;ctx.fill();ctx.lineWidth=w;ctx.strokeStyle=edge;ctx.stroke()
  }
  const line=(a,b,col,width)=>{
    ctx.beginPath();ctx.moveTo(X(a),Y(a));ctx.lineTo(X(b),Y(b))
    ctx.lineWidth=width;ctx.strokeStyle=col;ctx.stroke()
  }
  const dot=(p,r,color)=>{
    ctx.beginPath();ctx.arc(X(p),Y(p),r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill()
  }
  ctx.fillStyle='#eff4ef';ctx.fillRect(0,0,W,H)
  const outer={x:0,z:home.mid,w:home.W,d:home.D}
  rect(outer,'#fffef9','#315d56',6)
  for(let z=home.start+.5;z<home.end;z+=.5)line({x:-home.X,z},{x:home.X,z},'#eef0e8',2)
  for(let x=-home.X+.5;x<home.X;x+=.5)line({x,z:home.start},{x,z:home.end},'#eef0e8',2)
  for(const p of home.blocks)rect(p,p.mat==='wall'?'#526d67':'#d8e2da','#9fb3a7')
  if(home.doryong){
    const a={x:home.a,z:-2.79},b={x:home.a+.336,z:home.start},d={x:home.b,z:-2.79}
    for(const edge of [a,d]){
      ctx.beginPath();ctx.moveTo(X(edge),Y(edge));ctx.lineTo(X(b),Y(b));ctx.lineTo(X(b),Y(edge));ctx.closePath()
      ctx.fillStyle='#eff4ef';ctx.fill()
    }
    line(a,b,'#41645b',6);line(b,d,'#3682a8',9)
  }else for(const portal of home.portals){
    const front=portal.z<home.start+.1
    rect({...portal,w:front?1.05:.052,d:front?.052:1.05},'#4288a9','#4288a9')
  }
  const shapes=items.map(shape)
  shapes.forEach((p,i)=>{
    const on=selected===i
    rect(p,on?'#b1edc9':'#e1c5a0',on?'#026553':'#977453',4)
    dot(p,19,on?'#075c4b':'#4b4236')
    ctx.textAlign='center';ctx.fillStyle='white';ctx.font='bold 23px system-ui'
    ctx.fillText(String(i+1),X(p),Y(p)+8)
  })
  const gap=items.length?clearances(home,items,selected)[side]:null
  const marks=ruler?points:gap?[gap.from,gap.to]:[]
  if(marks.length===2){
    const [a,b]=marks
    line(a,b,'#fff',11);line(a,b,'#d14a26',5)
    const middle={x:(a.x+b.x)*.5,z:(a.z+b.z)*.5}
    const lx=Math.min(W-96,Math.max(96,X(middle))),ly=Y(middle)>112?Y(middle)-58:Y(middle)+60
    ctx.fillStyle='#163b32';ctx.beginPath();ctx.roundRect(lx-85,ly-25,170,50,24);ctx.fill()
    ctx.fillStyle='white';ctx.textAlign='center';ctx.font='bold 26px system-ui';ctx.fillText(fmt(dist(a,b)),lx,ly+9)
  }
  for(const m of marks){dot(m,10,'#fff');dot(m,7,'#d14a26')}
  ctx.fillStyle='#35574d';ctx.font='600 23px system-ui';ctx.textAlign='center'
  ctx.fillText(home.D.toFixed(2)+' m',W/2,32)
  ctx.save();ctx.translate(W-23,H/2);ctx.rotate(-Math.PI/2);ctx.fillText(home.W.toFixed(2)+' m',0,0);ctx.restore()
  return (clientX,clientY)=>{
    const b=canvas.getBoundingClientRect()
    const p={x:(H/2-H*(clientY-b.top)/b.height)/k,z:home.mid+(W*(clientX-b.left)/b.width-W/2)/k}
    if(Math.abs(p.x)>home.X||p.z<home.start||p.z>home.end||home.inside&&!home.inside(p.x,p.z,0))return null
    return {p,index:shapes.findIndex(v=>Math.abs(v.x-p.x)<=v.w/2&&Math.abs(v.z-p.z)<=v.d/2)}
  }
}

export function installReview(home,editor,enter,toast){
  const modal=document.createElement('dialog')
  modal.id='fitReview';modal.setAttribute('aria-labelledby','fitTitle')
  document.body.append(modal)
  modal.innerHTML='<div class="reviewTop"><div><small id="fitSource"></small><h2 id="fitTitle">'+t('Fit check','치수 확인')+'</h2></div><button id="fitClose" aria-label="'+t('Close','닫기')+'">×</button></div>'+
  '<div class="reviewGrid"><section><div class="fitMode"><button id="fitGaps">'+t('Clearances','가구 여유 폭')+'</button><button id="fitTape">'+t('Tape measure','줄자')+'</button></div>'+
  '<canvas id="fitMap" width="1200" height="600"></canvas><p id="fitHelp"></p></section>'+
  '<section><label for="fitItem">'+t('Furniture','가구')+'</label><select id="fitItem"></select><div id="fitSides"></div><div class="fitActual">'+
  '<label for="fitWidth">'+t('Measured gap on site (cm)','현장 실측 폭 (cm)')+'</label><div><input id="fitWidth" inputmode="decimal" type="number" min="0.1" max="5000" step=".1" placeholder="100"><select id="fitAxis" aria-label="'+t('Compare against','비교 방향')+'"><option>'+t('Width','가로')+'</option><option>'+t('Depth','깊이')+'</option></select></div>'+
  '<output id="fitDelta" aria-live="polite"></output></div></section></div>'+
  '<p class="fitLimit">'+t('Estimated geometry. Gaps use the full edge of each item. Check door swings, drawer travel and delivery access on site.','추정 도면입니다. 각 면 전체의 최소 여유 폭을 계산해요. 문, 서랍의 개폐 폭과 반입 경로는 현장에서 확인하세요.')+'</p>'+
  '<div class="fitButtons"><button id="fitSave">'+t('Save PNG','PNG 저장')+'</button><button id="fitShare">'+t('Copy layout link','배치 링크 복사')+'</button><button id="fitUse"></button></div><p id="fitStatus" role="status"></p><input id="fitCopy" readonly hidden aria-label="Layout URL">'
  const $=k=>modal.querySelector('#fit'+k)
  let items=[],selected=0,source=1,ruler=false,points=[],side=2,coord,token
  function compare(){
    const val=$('Width').valueAsNumber,sel=items[selected],depth=$('Axis').selectedIndex
    const width=sel&&cm(depth?sel.d:sel.w)
    const diff=sel&&footprintFit(val,width)
    $('Delta').dataset.warn=!!(diff<0)
    $('Delta').textContent=diff==null?t('Enter a measurement to compare.','실측값을 넣어 비교하세요.'):
      diff<0?Math.abs(diff)+t(' cm too wide',' cm 부족'):diff===0?t('Exact fit · no margin','여유 폭 0 cm'):diff+t(' cm to spare',' cm 남음')
  }
  function draw(){
    coord=drawSheet($('Map'),home,items,selected,side,ruler,points)
    $('Gaps').setAttribute('aria-pressed',!ruler);$('Tape').setAttribute('aria-pressed',ruler)
    $('Help').textContent=ruler?(points.length===2?fmt(dist(points[0],points[1]))+t(' · Tap to measure again',' · 다시 누르면 새 측정'):points.length?t('Tap the end point.','끝 지점을 누르세요.'):t('Tap two points on the plan.','도면에서 두 지점을 누르세요.')):t('Select a numbered item, then a side.','가구 번호와 확인할 방향을 선택하세요.')
    $('Sides').replaceChildren()
    if(items.length)clearances(home,items,selected).forEach((gap,i)=>{
      const b=document.createElement('button'),n=document.createElement('strong')
      b.textContent=dirs[i];n.textContent=fmt(gap.distance);b.append(n);b.setAttribute('aria-pressed',!ruler&&i===side)
      b.onclick=()=>{side=i;ruler=false;draw()};$('Sides').append(b)
    })
    compare()
  }
  $('Map').onclick=e=>{
    const hit=coord(e.clientX,e.clientY);if(!hit)return
    if(ruler){if(points.length===2)points=[];points.push(hit.p)}
    else if(hit.index>=0){selected=hit.index;$('Item').selectedIndex=selected}
    draw()
  }
  $('Item').onchange=()=>{selected=$('Item').selectedIndex;ruler=false;draw()}
  $('Tape').onclick=()=>{ruler=true;points=[];draw()}
  $('Gaps').onclick=()=>{ruler=false;draw()}
  $('Width').oninput=compare;$('Axis').onchange=compare
  $('Close').onclick=()=>modal.close()
  modal.onclick=e=>{if(e.target===modal){const b=modal.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)modal.close()}}
  $('Share').onclick=async()=>{
    if(!token)return
    const url=new URL(location.pathname,location.origin)
    url.searchParams.set('home',home.id)
    url.hash='layout='+token
    try{await navigator.clipboard.writeText(url.href);$('Status').textContent=t('Copied. Recipients can preview before applying.','복사했어요. 적용하기 전에 미리 볼 수 있어요.')}
    catch{$('Copy').hidden=false;$('Copy').value=url.href;$('Copy').select();$('Status').textContent=t('Copy the selected link.','선택된 주소를 복사하세요.')}
  }
  $('Save').onclick=()=>{
    const page=document.createElement('canvas')
    page.width=1320;page.height=1040+items.length*54
    const c=page.getContext('2d')
    c.fillStyle='#fbfcf6';c.fillRect(0,0,page.width,page.height)
    c.fillStyle='#153932';c.font='800 46px system-ui';c.fillText('HouseSim',60,78)
    c.textAlign='right';c.font='600 28px system-ui';c.fillText(home.area+' m²   /   '+descriptions[source],1260,75)
    c.drawImage($('Map'),60,116)
    c.textAlign='left';c.font='bold 25px system-ui'
    const p=items[selected],readout=ruler&&points.length===2?fmt(dist(...points)):p&&!ruler?dirs[side]+' · '+fmt(clearances(home,items,selected)[side].distance):''
    c.fillText(t('Floor plan','평면도')+'   /   '+readout,60,774)
    c.textAlign='right';c.fillText(t('W × D × H  (cm)','가로 × 깊이 × 높이  (cm)'),1260,774)
    items.forEach((p,i)=>{
      const y=839+i*54
      c.fillStyle=i===selected?'#006a50':'#395049';c.textAlign='left'
      c.font=(i===selected?'bold ':'')+'25px system-ui'
      c.fillText((i+1)+'   '+name(p),60,y,785)
      c.textAlign='right';c.fillText([p.w,p.d,p.h].map(cm).join(' × '),1260,y)
    })
    c.textAlign='left';c.font='22px system-ui'
    if(p&&$('Width').valueAsNumber>0)c.fillText(t('Measured gap','실측 폭')+' '+$('Width').value+' cm  /  '+$('Axis').selectedOptions[0].text+'  /  '+$('Delta').textContent,60,page.height-125)
    c.fillText(t('Dimensions and layout are estimates. Measure on site before buying.','도면과 길이는 추정값입니다. 구매 전 실측하세요.'),60,page.height-58)
    const link=document.createElement('a');link.download='HouseSim-plan.png';link.href=page.toDataURL('image/png');link.click()
  }
  $('Use').onclick=()=>{
    if(source!==1&&items.length)editor.useLayout(items)
    if(source===2&&location.hash.startsWith('#layout='))history.replaceState(null,'',location.pathname+location.search)
    modal.close();enter('edit')
  }
  function open(incoming=null){
    items=incoming||editor.displayed()
    source=incoming?2:editor.comparing?0:1
    if(!items.length){items=sampleSet(home)[0]?.placed||[];source=3}
    token=location.protocol==='file:'?null:encodeLayout(home,items)
    points=[];ruler=!items.length;side=2;selected=0
    $('Source').textContent=descriptions[source]+'   /   '+home.area+' m²'
    $('Item').replaceChildren(...items.map((p,i)=>new Option((i+1)+'. '+name(p)+' · '+cm(p.w)+' × '+cm(p.d)+' cm',i)))
    $('Item').disabled=$('Width').disabled=$('Gaps').disabled=!items.length
    $('Width').value=source===3?'100':'';$('Axis').selectedIndex=0
    $('Copy').hidden=true
    $('Share').hidden=!token
    $('Status').textContent=token?t('Links contain dimensions and positions. Custom models use simple shapes. Photos and private labels stay here.','링크에는 치수와 위치가 포함되며, 사용자 모델은 기본 모양으로 표시돼요. 사진과 개인 이름은 포함되지 않아요.'):t('Save a PNG for custom rooms or large layouts.','내 공간이나 가구가 많은 배치는 PNG로 저장하세요.')
    $('Use').textContent=source===1||!items.length?t('Edit in 3D','3D 편집'):t('Apply in 3D','3D에 적용')
    draw();modal.showModal()
  }
  document.getElementById('fitButton').onclick=()=>open()
  document.getElementById('fitWalk').onclick=()=>open()
  const shared=new URLSearchParams(location.hash.slice(1)).get('layout')
  if(shared){
    const items=decodeLayout(home,shared)
    if(items)open(items)
    else toast(t('This layout could not be verified. Your saved layout is unchanged.','배치를 확인할 수 없어 원래 배치를 유지했어요.'))
  }else if(new URLSearchParams(location.search).has('fit'))open()
  return open
}
