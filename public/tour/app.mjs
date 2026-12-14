import {installLanguage,localize,planImage} from './locale.mjs'
import {preload,restoreProducts} from './product-assets.mjs'
import {shop} from './shop.mjs'
import {sunControls,fixtureSetup} from './sun.mjs'
import {world,T} from './room.mjs'
import {editor} from './editor.mjs'
import {navigation,dist,shape} from './planner.mjs'
import {bootstrap,safe,picture} from './library.mjs'
import {installReview} from './review.mjs'
import {furnished} from './stage.mjs'
installLanguage()
const $=id=>document.getElementById(id),PI=Math.PI,clamp=(x,a,b)=>Math.min(Math.max(x,a),b),angle=x=>Math.atan2(Math.sin(x),Math.cos(x))
const icons={
 ruler:'M3 16 16 3l5 5L8 21ZM6 13l2 2M9 10l3 3M12 7l2 2M15 4l3 3',
 search:'M15 15L21 21M18 10.5A7.5 7.5 0 1 1 3 10.5A7.5 7.5 0 0 1 18 10.5',
 chair:'M5 11V6Q5 3 8 3H16Q19 3 19 6V11M5 19V22M19 19V22M2 11Q2 9 4 9T6 11V14H18V11Q18 9 20 9T22 11V17Q22 19 20 19H4Q2 19 2 17Z',
 trash:'M3 6H21M5 6L6 21H18L19 6M9 6V3H15V6M10 10V17M14 10V17',
 undo:'M8 4 3 9 8 14M3 9H15A6 6 0 0 1 15 21H10',
 rotate:'M4 9A9 9 0 1 1 4 16M4 3V9H10M9 12H15V17H9Z',
 spark:'M10 4Q11 12 18 13Q11 14 10 22Q9 14 2 13Q9 12 10 4ZM18 2V8M15 5H21',
 lock:'M5 10H19V21H5ZM8 10V7A4 4 0 1 1 16 7V10M12 14V17',
 unlock:'M5 10H19V21H5ZM8 10V7A4 4 0 1 1 16 7M12 14V17',
 paint:'M21 12A9 9 0 1 0 10 21Q13 21 12 18T15 15H18Q21 15 21 12ZM7 10H8M10 7H11M14 7H15M16 10H17',
 cube:'M3 17V7L12 2L21 7V17L12 22L3 17ZM3 7L12 12L21 7M12 12V22M6.2 18.7V12.2L9.2 13.8V20.3',
 eye:'M2 12Q12 -2 22 12Q12 26 2 12ZM9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
 walk:'M13 3.6a1.75 1.75 0 1 0 3.5 0 1.75 1.75 0 1 0-3.5 0M6 13V9L12 6.9 16.1 11 20 12M12 7 10.5 14 14 16.8 15 22M10.5 14 8.1 18 4 21',
 iso:'M2 7 12 2 22 7 12 12 2 7ZM2 12 12 17 22 12M2 17 12 22 22 17',
 photo:'M5 3H19Q21 3 21 5V19Q21 21 19 21H5Q3 21 3 19V5Q3 3 5 3M3 17 9 11 14.5 16.5M13 15 16 12 21 17M14 8a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0',
 sun:'M7 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0M12 1.8V4M12 20V22.2M2 12H4M20 12H22M4.7 4.7 6.3 6.3M17.7 17.7 19.3 19.3M4.7 19.3 6.3 17.7M17.7 6.3 19.3 4.7',
 moon:'M20.7 15.1A9.2 9.2 0 0 1 8.9 3.3 9 9 0 1 0 20.7 15.1Z',
 info:'M2.5 12a9.5 9.5 0 1 0 19 0 9.5 9.5 0 1 0-19 0M12 11V16.5M12 7.5V7.8',
 full:'M3 9V3H9M15 3H21V9M3 15V21H9M15 21H21V15',
 exit:'M9 3V9H3M15 3V9H21M9 21V15H3M15 21V15H21',
 close:'M5 5 19 19M5 19 19 5',plus:'M12 4V20M4 12H20',minus:'M4 12H20',
 reset:'M4 11A8 8 0 1 1 5.1 16M4 5V11H10',prev:'M15 5 8 12 15 19',next:'M9 5 16 12 9 19',
 door:'M2 3H22V21H2ZM12 3V21M8.5 11V14M15.5 11V14',
 view:'M3 3H21V21H3ZM3 16 10 9 15 14M13 12 16 9 21 14M16.8 6.5H17',
 plan:'M3 3H21V21H3ZM11 3V10H15M11 15V21M3 10H6',
 up:'M4 12H20M13 5 20 12 13 19'
}
const svg=k=>'<svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'
function icon(el,k,txt=''){el.innerHTML=svg(k)+txt}
for(let el of document.querySelectorAll('[data-icon]'))icon(el,el.dataset.icon,el.innerHTML)
const view=$('view'),dock=$('dock'),map=$('map'),ctx=map.getContext('2d'),joy=$('joy'),modeButtons=[...document.querySelectorAll('[data-mode]')],dialog=$('guide')
const small=()=>innerWidth<=850||matchMedia('(pointer:coarse)').matches
const home=await bootstrap(),{X,start:Z0,end:Z2,mid,front,poses,initial,heim}=home
const dor=!!home.doryong,pics=dor?[planImage]:home.photos,showN=pics.length
const thumbs={}
const stations=home.stations.map((id,i)=>[poses[id-1].label,id,home.generic?i+1:heim&&id===13?2:id])
const photoPose=i=>home.generic?poses[(home.stations[(i-1)%home.stations.length]||1)-1]:poses[i-1]
const pos={...poses[initial-1]}, keys=new Set(), pointers=new Map(), target={...pos}
fixtureSetup(home)
let ed,toolsUI,nav=navigation(home)
const walkable=(x,z)=>nav.test(x,z),nearest=(x,z)=>nav.nearest(x,z),direct=(p,q)=>nav.direct(p,q)
const doorZ=heim||dor?0:front
const nearDoor=(x,z)=>Math.abs(z-doorZ)<.24&&Math.abs(x-(dor?.825:heim?0:home.dwc))<(dor?.541:heim?.68:.39)
function changed(items){
 nav=navigation(home,items)
 home.drawerOut=items.some(p=>p.original)
 Object.assign(pos,nav.station(pos))
}
const toFree=p=>({...p,...nearest(p.x,p.z)})
const editing=()=>mode==='edit'
const overhead=()=>mode==='orbit'||editing()
$('lookout').hidden=!heim||!showN
if(dor){document.body.classList.add('inDor');icon(modeButtons.find(b=>b.dataset.mode==='photo'),'plan','도면');$('next').hidden=$('prev').hidden=true;$('fullphoto').alt='도룡하우스디어반 B동 35B 재구성 평면도';$('brandName').textContent='HouseSim'}
if(!heim&&!dor)icon($('slide'),'door','욕실 문 닫기')
if(!showN)modeButtons.find(b=>b.dataset.mode==='photo').hidden=true
const birdHome=()=>innerWidth/innerHeight<.92?{yaw:-.245,tilt:1.04,scale:1}:{yaw:-1.16,tilt:.82,scale:1}
const orbit=birdHome(),stick={x:0,y:0}
const scene=new T.Scene(),cam=new T.PerspectiveCamera(74,1,.018,44),bird=new T.OrthographicCamera(-4,4,4,-4,.02,60)
let eye=0
let mode='walk',photoID=initial,current=initial,renderer,animateRoom,failed=false,frame=0,last=0,force=true,htimer,ttimer,dragged=false,zoom=0
let shut=0,door=0,lit=1,lamp=1,clearPane=0,clearTarget=0,folded=false
let w=innerWidth,h=innerHeight
const baseFov=()=>clamp(2*Math.atan(1.315/Math.max(1,w/h))*180/PI,64,91)
function toast(msg,ms=1850){
 $('hint').style.opacity=0
 $('toast').textContent=msg;$('toast').classList.add('up')
 clearTimeout(ttimer);ttimer=setTimeout(()=>$('toast').classList.remove('up'),ms)
}
function hint(txt){
 $('hint').textContent=txt;$('hint').style.opacity=1
 clearTimeout(htimer);htimer=setTimeout(()=>$('hint').style.opacity=0,4300)
}
function select(id,scroll=true){
 if(mode!=='photo')current=id
 for(const b of dock.children){
   const active=+b.dataset.id===id
   b.classList.toggle('active',active);b.setAttribute('aria-pressed',active)
   if(active&&scroll)dock.scrollTo({left:b.offsetLeft-(dock.clientWidth-b.offsetWidth)/2,behavior:'instant'})
 }
}
function drawDock(){
 const group=mode==='photo'?pics.map((src,i)=>[home.generic?'매물 사진':photoPose(i+1).label,i+1]):stations
 dock.replaceChildren()
 dock.setAttribute('aria-label',mode==='photo'?'매물 사진 목록':'공간 바로가기')
 for(const [name,id,img=id] of group){
  const b=document.createElement('button');b.dataset.id=id
  const src=(dor||!showN)&&mode!=='photo'?thumbs[id]:pics[img-1]||pics[0]
  if(src){let im=new Image();im.alt='';im.src=picture(src);im.draggable=false;im.onerror=()=>im.remove();b.append(im)}
  if(mode!=='photo'){let label=document.createElement('span');label.textContent=name;b.append(label)}
  b.setAttribute('aria-label',mode==='photo'?id+'번 사진 '+name:name+' 이동')
  b.onclick=()=>mode==='photo'?showPhoto(id):go(id)
  dock.appendChild(b)
 }
 select(mode==='photo'?photoID:current)
}
function nearestPhoto(){
 let best=1,score=Infinity
 if(home.generic)return 1
 for(const p of poses.slice(0,showN)){
  const d=dist(p,pos)+1.19*Math.abs(angle(p.yaw-pos.yaw))+.3*Math.abs(p.pitch-pos.pitch)
  if(d<score){score=d;best=p.id}
 }
 return best
}
function showPhoto(id){
 if(!showN)return
 if(dor){
  $('fullphoto').src=pics[0]
  $('phdesc').innerHTML='<span>35B · 추정 도면</span><button id="back3D">입체도</button><a target="_blank" rel="noreferrer" href="'+home.url+'">네이버 원본 ↗</a>'
  $('back3D').onclick=()=>setMode('orbit')
  return
 }
 photoID=1+(id+showN-1)%showN
 const p=photoPose(photoID)
 $('fullphoto').src=picture(pics[photoID-1]);$('fullphoto').alt=home.source+' '+photoID+'번 매물 사진'
 $('phdesc').innerHTML='<span>'+photoID+' / '+showN+'</span>'+(home.generic?'매물 사진':p.label)+'<button '+(failed?'disabled':'')+'>'+(home.generic?'투어로 돌아가기':'여기서 3D 보기')+'</button>'
 $('phdesc').querySelector('button').onclick=()=>home.generic?setMode('walk'):go(p.id)
 if(mode==='photo')select(photoID)
}
function setMode(m,id){
 if(failed&&m!=='photo')return
 if(m==='photo'&&!showN)return
 if(m==='edit'&&mode!=='edit')Object.assign(orbit,birdHome(),{tilt:1.058})
 toolsUI?.changeMode(m);stopMotion();mode=m;ed?.onMode();document.body.dataset.mode=mode;document.body.classList.remove('clean');$('toast').classList.remove('up')
 modeButtons.forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode))
 $('photo').hidden=m!=='photo';$('spots').hidden=m!=='walk';view.hidden=m==='photo'
 $('hint').style.opacity=0
 if(m==='photo')showPhoto(id||nearestPhoto())
 else if(m==='orbit')hint('드래그해 회전  ·  바닥을 눌러 들어가기')
 else if(m==='walk')hint(small()?'드래그해 둘러보기  ·  스틱으로 이동':'바닥 클릭으로 바로 이동　·　WASD로 걷기')
 drawDock();wake()
}
function region(){
 if(dor){
   if(pos.z<0)return pos.x<-.72?9:Math.cos(pos.yaw)<-.6?4:3
   if(pos.z>4.12&&pos.x<.235)return pos.z>5.42?7:6
   if(pos.z>4.08)return 5
   if(pos.z>2.473&&pos.z<3.57&&Math.sin(pos.yaw)>.53)return 2
   if(pos.z<1.96&&pos.x<.26&&Math.sin(pos.yaw)<-.52)return 8
   return 1
 }
 if(!heim){
   if(pos.z>front-.093)return pos.x>home.b?13:4
   if(home.split&&pos.z<home.rail)return 16+Math.min(home.beds-1,Math.max(0,Math.floor((pos.x+X)*home.beds/(2*X))))
   if(Math.sin(pos.yaw)<-.55&&pos.z>home.unit-1.22)return 10
   if(pos.z<Z0+1.12||Math.cos(pos.yaw)<-.57)return 3
   return 1
 }
 if(pos.z>3.38&&pos.x<.355)return 9
 if(pos.z>3.07||pos.z>2.61&&Math.cos(pos.yaw)<-.4&&pos.x>.31)return 13
 if(pos.z<0)return Math.cos(pos.yaw)<-.4?7:5
 return (Math.sin(pos.yaw)<-.62&&pos.z<2.81)?8:3
}
function stopMotion(){
 keys.clear();stick.x=stick.y=0;joy.firstElementChild.style.transform=''
 pointers.clear();target.yaw=pos.yaw;target.pitch=pos.pitch;target.h=pos.h
}
// Clicks change the camera in one frame. Only explicit walking and zoom inputs move it continuously.
function relocate(p,keepEye=false){
 const crossed=(p.z-doorZ)*(pos.z-doorZ)<=0
 stopMotion()
 if(!keepEye)eye=0
 Object.assign(pos,toFree(p));Object.assign(target,pos)
 if(shut&&(crossed||nearDoor(pos.x,pos.z)||(!heim&&!dor&&pos.z>front&&pos.x>home.b)))toggleDoor(0)
 if(mode!=='walk')setMode('walk')
 select(region());$('hint').style.opacity=0
 wake()
}
function go(id){
 const p=poses[id-1]
 clearTarget=heim&&id===12?1:0
 relocate({...p,...nav.station(p)})
}
function toggleDoor(s){
 shut=s
 if(s&&nearDoor(pos.x,pos.z))Object.assign(pos,nearest(pos.x,doorZ+(pos.z<doorZ?-.26:.26)))
 icon($('slide'),'door',(heim||dor?'중문':'욕실 문')+(s?' 열기':' 닫기'));$('slide').setAttribute('aria-pressed',!!s);wake()
}
function toggleMap(f){
 folded=f;$('floor').classList.toggle('fold',f);$('planToggle').setAttribute('aria-expanded',!f);wake()
}
const factor=Math.min(613/home.D,236/home.W),U=z=>346+(z-mid)*factor,V=x=>149+x*factor
function drawMap(){
 if(folded||editing())return
 const c=ctx
 c.clearRect(0,0,692,298)
 const rect=(x0,z0,x1,z1,color)=>{c.fillStyle=color;c.fillRect(U(z0),V(x0),(z1-z0)*factor,(x1-x0)*factor)}
 const circle=(x,z,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(U(z),V(x),r,0,2*PI);c.fill()}
 if(dor){
   c.beginPath()
   for(let [x,z] of [[-X,-2.79],[-.77,-2.79],[-.434,Z0],[1.345,-2.79],[X,-2.79],[X,Z2],[-X,Z2]])c.lineTo(U(z),V(x))
   c.closePath();c.fillStyle='#eae1d1';c.fill()
   rect(-X,front,.23,Z2,'#adbdbf')
   c.beginPath();c.moveTo(U(Z0+.07),V(-.29));c.lineTo(U(-2.88),V(1.19));c.strokeStyle='#43a0bd';c.lineWidth=5;c.stroke()
   for(let b of home.blocks)if(b.mat!=='void')rect(b.x-b.w/2,b.z-b.d/2,b.x+b.w/2,b.z+b.d/2,b.mat==='wall'?'#425957':'#91a4a0')
   if(door>.02)rect(.29-1.03*(1-door),-.04,1.33-1.03*(1-door),.04,'#445351')
 }else{
 rect(-X-.068,Z0-.068,X+.068,Z2+.068,'#fff')
 rect(-X,Z0,X,Z2,'#dcdedc')
 rect(heim?-X:home.b,front,heim?.1:X,Z2,'#adbdbf')
 for(const b of home.blocks)rect(b.x-b.w*.5,b.z-b.d*.5,b.x+b.w*.5,b.z+b.d*.5,b.mat==='wall'?'#465451':'#929c9d')
 if(door>.15)rect((heim?0:home.dwc)-(heim?.68:.36),doorZ-.045,(heim?0:home.dwc)+(heim?.68:.36),doorZ+.045,'#3b4244')
 for(let o of home.portals){
  if(o.z===Z0||o.z<Z0+.02)rect(o.x-.63,Z0-.071,o.x+.63,Z0+.051,'#68b3cb')
  else rect(-X-.068,o.z-.71,-X+.071,o.z+.71,'#68b3cb')
 }
 }
 for(let p of ed?.items()||[]){
   const q=shape(p);rect(q.x-q.w/2,q.z-q.d/2,q.x+q.w/2,q.z+q.d/2,'#638a7d')
 }
 c.save();c.beginPath();c.rect(U(Z0),V(-X),(Z2-Z0)*factor,2*X*factor);c.clip()
 c.translate(U(pos.z),V(pos.x));c.rotate(PI+pos.yaw)
 const grad=c.createRadialGradient(0,0,6,0,0,164);grad.addColorStop(0,'#006651da');grad.addColorStop(.95,'#19896700')
 const a=Math.atan(Math.tan(cam.fov*PI/360)*cam.aspect)*.89
 c.fillStyle=grad;c.beginPath();c.moveTo(0,0);c.arc(0,0,164,-a,a);c.fill()
 c.restore()
 circle(pos.x,pos.z,22,'#145e51');circle(pos.x,pos.z,16,'#a8ffdd')
}
function mapClick(e){
 const b=map.getBoundingClientRect(),x=((e.clientY-b.top)*298/b.height-149)/factor,z=((e.clientX-b.left)*692/b.width-346)/factor+mid
 const p=nearest(x,z)
 clearTarget=0
 relocate({...p,yaw:entryYaw(p),pitch:-.12,h:1.31})
 if(small())toggleMap(true)
}
map.onclick=mapClick
function entryYaw(p){
 if(dor)return p.z<-.7?Math.PI:p.z>4&&p.x<.2?1.33:0
 if(!heim&&p.z>front-.25&&p.x>home.b)return Math.PI
 if(heim&&p.z>3.35&&p.x<.24)return 2.21
 return p.z<mid-.71?Math.PI:0
}
const spots=(dor?[["침실",.801,-.654,3],["거실",.814,.754,1],["주방",-.51,2.983,2],["현관",.867,5.875,5],["욕실",.413,5.02,6]]:heim?[
 ['침실',-.16,-1.24,5],['거실',-.12,1.93,3],['욕실',-.28,3.56,9],['현관',.586,3.68,13]
]:[['창가',-.15,Z0+.85,3],['현관',home.entry,front+.514,4],['욕실',home.dwc,front-.18,13]]).map(([label,x,z,id])=>{
 const b=document.createElement('button')
 b.innerHTML='<span class="tag">'+label+'</span><span class="hoop"></span>'
 b.onclick=()=>go(id);b.setAttribute('aria-label',label+' 둘러보기');$('spots').append(b)
 return {b,x,z,id}
})
function updateSpots(){
 const v=new T.Vector3()
 for(const p of spots){
   let ok=p.id===5?pos.z>.42:p.id===3?pos.z<-.45||pos.z>3.28:p.id===9?pos.z>3.25&&pos.x>.36:pos.z<2.37&&pos.z>.36||pos.x<-.44&&pos.z>3.3
   if(dor)ok=dist(p,pos)>1.4&&dist(p,pos)<5.5&&region()!==p.id
   else if(!heim)ok=p.id===3?pos.z>Z0+2.4:p.id===4?pos.z<home.unit&&pos.x<0:pos.z<home.unit&&pos.x>=0
   if(dist(pos,p)<1||shut&&(pos.z-doorZ)*(p.z-doorZ)<0||!direct(pos,p))ok=false
   if(ok){
    v.set(p.x,.035,p.z).project(cam)
    const left=(v.x+1)*w/2,top=(1-v.y)*h/2-23
    ok=v.z<1&&v.z>0&&left>54&&left<w-70&&top>(small()?160:100)&&top<h-(small()?155:144)
    if(ok){p.b.style.left=left+'px';p.b.style.top=top+'px'}
   }
   p.b.hidden=!ok
 }
}
const cast=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,1,0),0)
function walkClick(x,y){
 const v=new T.Vector3()
 cast.setFromCamera({x:x/w*2-1,y:1-y/h*2},mode==='walk'?cam:bird)
 if(toolsUI?.pickup(cast))return
 if(!cast.ray.intersectPlane(plane,v))return
 if(mode==='orbit'){
   if(Math.abs(v.x)>X+.09||v.z>Z2+.08||v.z< Z0-.09)return
   const p=nearest(v.x,v.z)
   relocate({...p,yaw:entryYaw(p),pitch:-.158,h:1.31})
 }else{
   const origin={x:pos.x,z:pos.z}
   let t=dist(origin,v)
   if(t<.06)return
   let dest=origin
   // Stop at first wall. Floor picking cannot jump through a partition or worktop.
   for(let i=.025;i<t+.026&&i<22;i+=.025){
     const p={x:origin.x+(v.x-origin.x)*i/t,z:origin.z+(v.z-origin.z)*i/t}
     if(!walkable(p.x,p.z))break
     dest=p
   }
   if(dist(origin,dest)>.08)relocate({...pos,...dest},true)
 }
}
function changeZoom(f){
 if(overhead())orbit.scale=clamp(orbit.scale*Math.exp(f*.012),.65,3.3)
 else zoom=clamp(zoom+f,baseFov()-106,baseFov()-34)
 wake()
}
function pinchDist(){return dist(...[...pointers.values()].slice(0,2))}
function spatial(e){
 cast.setFromCamera({x:e.clientX/w*2-1,y:1-e.clientY/h*2},bird)
 return cast.ray.intersectPlane(plane,new T.Vector3())
}
let picked=false
view.onpointerdown=e=>{
 if(e.button!==0)return
 $('hint').style.opacity=0;view.setPointerCapture(e.pointerId)
 pointers.set(e.pointerId,{x:e.clientX,z:e.clientY,sx:e.clientX,sy:e.clientY})
 dragged=pointers.size>1
 if(editing()){
  if(pointers.size>1){ed.release(true);picked=false}
  else {const pt=spatial(e);picked=ed.pick(cast,pt)}
 }
}
view.onpointermove=e=>{
 let p=pointers.get(e.pointerId)
 if(!p)return
 const dx=e.clientX-p.x,dy=e.clientY-p.z,n=pointers.size,prev=n===2?pinchDist():0
 p.x=e.clientX;p.z=e.clientY
 if(Math.hypot(p.x-p.sx,p.z-p.sy)>5)dragged=true
 if(n>1){if(n===2&&prev>4)changeZoom(74*Math.log(Math.max(.36,pinchDist()/prev)));return}
 if(!dragged)return
 if(editing()&&ed.dragging){ed.dragTo(spatial(e));return}
 if(mode==='walk'){
   const k=cam.fov*PI/180/h*(e.pointerType==='mouse'?1.5:1.65)
   target.yaw+=dx*k;target.pitch=clamp(target.pitch+dy*k,-1.5,1.5)
   pos.yaw=target.yaw;pos.pitch=target.pitch
 }else{
   orbit.yaw-=dx*.007;orbit.tilt=clamp(orbit.tilt+dy*.006,.19,1.56)
 }
 wake()
}
view.onpointercancel=e=>{pointers.delete(e.pointerId);if(editing())ed.release(true)}
view.onpointerup=e=>{
 if(!pointers.has(e.pointerId))return
 const start=pointers.get(e.pointerId)
 if(editing()){
  if(ed.dragging)ed.release(false)
  else if(!picked&&!dragged&&!toolsUI?.pickup(cast))ed.emptyTap()
  pointers.delete(e.pointerId);return
 }
 if(pointers.size===1&&!dragged&&Math.hypot(start.sx-e.clientX,start.sy-e.clientY)<=6)walkClick(e.clientX,e.clientY)
 pointers.delete(e.pointerId)
}
view.onwheel=e=>{e.preventDefault();changeZoom(-clamp(e.deltaY*(e.deltaMode?16:1),-130,130)*.066)}
view.oncontextmenu=e=>e.preventDefault()
function joystick(e){
 const b=joy.getBoundingClientRect(),x=(e.clientX-b.x)/b.width-.5,y=(e.clientY-b.y)/b.height-.5,l=Math.max(.36,Math.hypot(x,y))
 stick.x=x/l;stick.y=y/l
 joy.firstElementChild.style.transform='translate('+stick.x*30+'px,'+stick.y*30+'px)';wake()
}
joy.onpointerdown=e=>{joy.setPointerCapture(e.pointerId);$('hint').style.opacity=0;joystick(e)}
joy.onpointermove=e=>{if(joy.hasPointerCapture(e.pointerId))joystick(e)}
joy.onlostpointercapture=()=>{stick.x=stick.y=0;joy.firstElementChild.style.transform=''}
const keyList=['ArrowUp','ArrowLeft','ArrowRight','ArrowDown','KeyA','KeyW','KeyS','KeyD','KeyQ','KeyE']
window.addEventListener('keydown',e=>{
 if(document.querySelector('dialog[open]')||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return
 if(editing()&&e.key==='Escape'&&ed.comparing){ed.cancel();return}
 if(editing()&&(e.metaKey||e.ctrlKey)&&e.code==='KeyZ'){e.preventDefault();ed.undo();return}
 if(e.ctrlKey||e.metaKey||e.altKey)return
 if(e.key==='Escape'&&document.body.classList.contains('clean')){document.body.classList.remove('clean');return}
 if(e.key==='Escape'&&mode!=='walk'){setMode('walk');return}
 if(!keyList.includes(e.code))return
 e.preventDefault()
 if(mode==='photo'){
   if(e.code==='ArrowRight')showPhoto(photoID+1)
   if(e.code==='ArrowLeft')showPhoto(photoID-1)
   return
 }
 keys.add(e.code);$('hint').style.opacity=0;wake()
})
window.addEventListener('keyup',e=>keys.delete(e.code))
window.addEventListener('blur',stopMotion)
let startSwipe
$('photo').onpointerdown=e=>{startSwipe=e.target===$('photo')?e.clientX:null}
$('photo').onpointerup=e=>{
 if(startSwipe==null)return
 if(Math.abs(startSwipe-e.clientX)>48)showPhoto(photoID+Math.sign(startSwipe-e.clientX))
 else if(e.target===$('photo'))document.body.classList.toggle('clean')
 startSwipe=null
}
$('prev').onclick=()=>showPhoto(photoID-1);$('next').onclick=()=>showPhoto(photoID+1)
$('help').onclick=()=>{stopMotion();dialog.showModal()};$('closeHelp').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog){let b=dialog.getBoundingClientRect();if(e.clientX<b.x||e.clientX>b.right||e.clientY<b.y||e.clientY>b.bottom)dialog.close()}}
$('slide').onclick=()=>toggleDoor(1-shut)
$('light').onclick=()=>{
 lamp=1-lamp;icon($('light'),lamp?'sun':'moon')
 $('light').setAttribute('aria-pressed',!!lamp);$('light').title=lamp?'조명 끄기':'조명 켜기';$('light').setAttribute('aria-label',$('light').title);wake()
}
$('lookout').onclick=()=>setMode('photo',pos.z>=0?12:pos.x<-.45&&Math.sin(pos.yaw)>.45?11:10)
$('planToggle').onclick=()=>toggleMap(!folded)
$('zin').onclick=()=>changeZoom(9);$('zout').onclick=()=>changeZoom(-9)
$('eye').onclick=()=>{
 if(mode!=='walk')return
 eye=(eye+1)%3
 pos.h=target.h=[1.33,1.61,1.08][eye]
 toast('눈높이 '+Math.round(pos.h*100)+'cm');wake()
}
$('reset').onclick=()=>{
 if(mode==='walk'){zoom=0;clearTarget=0;toggleDoor(0);relocate(poses[initial-1])}
 else Object.assign(orbit,birdHome())
 wake()
}
if(!document.fullscreenEnabled&&!document.webkitFullscreenEnabled)$('expand').hidden=true
$('expand').onclick=async()=>{
 try{
 if(document.fullscreenElement||document.webkitFullscreenElement)await (document.exitFullscreen??document.webkitExitFullscreen).call(document)
 else await (document.documentElement.requestFullscreen??document.documentElement.webkitRequestFullscreen).call(document.documentElement)
 }catch{toast('브라우저의 전체 화면 기능을 사용해 주세요')}
}
function screenStatus(){
 const on=document.fullscreenElement||document.webkitFullscreenElement;icon($('expand'),on?'exit':'full')
 $('expand').title=on?'전체 화면 해제':'전체 화면';$('expand').setAttribute('aria-label',$('expand').title);resize()
}
document.addEventListener('fullscreenchange',screenStatus);document.addEventListener('webkitfullscreenchange',screenStatus)
for(const b of modeButtons)b.onclick=()=>{if(b.dataset.mode!==mode)setMode(b.dataset.mode)}
const key=(...names)=>names.some(k=>keys.has(k))?1:0
function movement(dt){
 const fw=key('ArrowUp','KeyW')-key('ArrowDown','KeyS')-stick.y,side=key('ArrowRight','KeyD')-key('ArrowLeft','KeyA')+stick.x
 const turn=key('KeyQ')-key('KeyE')
 if(overhead()){
   orbit.yaw+=dt*(turn-side)*1.4;orbit.tilt=clamp(orbit.tilt+dt*fw,.19,1.56);return
 }
 if(turn){target.yaw+=turn*dt*1.96}
 if(fw||side){
   const k=dt*1.52/Math.max(Math.hypot(fw,side),1),s=Math.sin(pos.yaw),c=Math.cos(pos.yaw)
   let x=pos.x+(side*c-fw*s)*k,z=pos.z-(fw*c+side*s)*k
   if(walkable(x,pos.z))pos.x=x
   if(walkable(pos.x,z)){
     if(nearDoor(pos.x,z)&&shut)toggleDoor(0)
     if(!nearDoor(pos.x,z)||Math.abs(z-doorZ)>.124||door<.52)pos.z=z
   }
 }
 pos.yaw=target.yaw;pos.pitch=target.pitch;pos.h=target.h
}
function draw(){
 let over=overhead()
 cam.aspect=w/h;cam.fov=clamp(baseFov()-zoom,32,106)
 if(home.photoRatio&&document.body.classList.contains('withMatch')){
  const original=home.photoRatio
  cam.fov=2*Math.atan((home.anchor?.[6]??(original<1?.835:.667))*Math.max(1,original*h/w))*180/Math.PI
 }
 cam.updateProjectionMatrix()
 if(document.body.classList.contains('withSun')&&w<=720&&h>555)cam.setViewOffset(w,h,0,h*.185,w,h)
 else if(cam.view?.enabled)cam.clearViewOffset()
 cam.position.set(pos.x,pos.h,pos.z)
 cam.rotation.set(pos.pitch,pos.yaw,0,'YXZ')
 if(home.anchor){const [x,y,z,yaw,pitch,roll]=home.anchor;cam.position.set(x,y,z);cam.rotation.set(pitch,yaw,roll,'YXZ')}
 cam.updateMatrixWorld()
 if(over){
   const {yaw,tilt,scale}=orbit,ratio=w/h
   const dx=Math.abs(Math.sin(yaw)),dz=Math.abs(Math.cos(yaw))
   const ex=home.X+.12,ez=home.D/2+.14
   const extX=(dx*ez+dz*ex),extY=(dz*ez+dx*ex)*Math.sin(tilt)+1.235*Math.cos(tilt)
   const edit=editing(),mobile=w<=795,land=h<=555
   const panelWidth=edit?(land?228:!mobile?Math.max(276,Math.min(331,w*.32)):0):0
   const openSun=document.body.classList.contains('withSun'),bottomSky=openSun&&w<=720&&!land
   const left=bottomSky?0:panelWidth?panelWidth+16:0,right=openSun&&!bottomSky?(land?279:342):edit?52:0
   const topInset=edit?(land?55:w<990?121:89):0
   const bottomInset=bottomSky?h*.50:edit?(mobile&&!land?(ed?.comparing?Math.min(266,h*.38):Math.min(332,h*.34+96)):land?91:148):0
   const availW=Math.max(250,w-left-right),availH=Math.max(135,h-topInset-bottomInset)
   const span=(edit||openSun)?Math.max(extY*h/availH*1.095,extX*w/availW/ratio*1.094)/scale:Math.max(extY*(small()?1.5:1.35),extX/ratio*1.155)/scale
   const shiftX=(edit||openSun)?(left-right)/w:0,shiftY=(edit||openSun)?(bottomInset-topInset)/h:0
   bird.left=-span*ratio*(1+shiftX);bird.right=span*ratio*(1-shiftX);bird.top=span*(1-shiftY);bird.bottom=-span*(1+shiftY)
   const rad=Math.max(14,home.D*1.8)
   bird.position.set(rad*Math.sin(yaw)*Math.cos(tilt),1.06+rad*Math.sin(tilt),mid+rad*Math.cos(yaw)*Math.cos(tilt))
   bird.lookAt(0,1.06,mid);bird.updateProjectionMatrix();bird.updateMatrixWorld()
 }
 const camera=over?bird:cam
 ed?.light(home.composite?1:lit,home.composite?null:home.sun)
 animateRoom(over,camera.position,door,lit,clearPane,renderer,camera)
 renderer.render(scene,camera)
 const note=dor?'네이버 35B 평면도 기반 · 치수 추정':home.generic?'면적 기반 추정 · 실측 필요':!showN?'예시 공간 · 치수 추정':!heim?'사진 기반 3D 재구성':!over&&region()===9?'사진 기반 3D · 욕실 입구 추정':!over&&region()===13?'사진 기반 3D · 현관 구조 추정':'사진 기반 3D 재구성'
 const displayNote=localize(note)
 if($('note').textContent!==displayNote)$('note').textContent=displayNote
 if(!over){
  updateSpots()
  if($('eye').getAttribute('aria-pressed')!==String(eye!==0))$('eye').setAttribute('aria-pressed',eye!==0)
  if(region()!==current)select(region(),false)
 }
 drawMap()
}
function wake(){force=true;if(!frame&&animateRoom)frame=requestAnimationFrame(loop)}
function loop(t){
 frame=0
 if(mode==='photo'||failed)return
 const dt=clamp((t-last)/1000,.002,.045);last=t
 movement(dt)
 const approach=(v,goal,speed)=>Math.abs(goal-v)<=dt*speed?goal:v+dt*speed*Math.sign(goal-v)
 door=approach(door,shut,2.15);lit=approach(lit,lamp,3.5);clearPane=approach(clearPane,clearTarget,2)
 draw();force=false
 if(keys.size||stick.x||stick.y||door!==shut||lit!==lamp||clearPane!==clearTarget)wake()
}
function resize(){
 const collapse=innerWidth<=1110||innerHeight<=575||small()
 if((w<=1110||h<=575)!==collapse)toggleMap(collapse)
 if((w/h<.92)!==(innerWidth/innerHeight<.92))Object.assign(orbit,birdHome())
 w=innerWidth;h=innerHeight
 if(renderer){
   renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.85,Math.sqrt(3900000/(w*h))))
   renderer.setSize(w,h,false)
 }
 wake()
}
window.addEventListener('resize',resize)
function fallback(e){
 console.error(e);failed=true
 modeButtons.filter(b=>b.dataset.mode!=='photo').forEach(b=>{b.disabled=true})
 if(showN)setMode('photo',1);toast('3D를 지원하는 브라우저에서 실내 투어를 열어 주세요',9000)
}
toggleMap(innerWidth<=1110||innerHeight<=575||small())
setMode('walk')
try{
 renderer=new T.WebGLRenderer({canvas:view,alpha:true,antialias:true,powerPreference:'high-performance'})
 renderer.debug.onShaderError=(gl,p,vs,fs)=>{throw new Error(gl.getShaderInfoLog(vs)+' '+gl.getShaderInfoLog(fs))}
 view.addEventListener('webglcontextrestored',()=>{resize();wake()})
 await restoreProducts()
 try{await preload(JSON.parse(localStorage.getItem('roomwalk-v3-'+home.id)||'[]'))}catch{}
 animateRoom=await world(scene,home)
 ed=editor({home,scene,wake,changed,mode:()=>mode,toast,enter:setMode,svg,icon,top:()=>{
   if(orbit.tilt>1.561)Object.assign(orbit,birdHome())
   else Object.assign(orbit,{yaw:w/(h-(w<=795?280:0))>1.37?-Math.PI/2:0,tilt:1.57072,scale:1})
   icon($('topView'),'plan',orbit.tilt>1.561?'입체로 보기':'위에서 보기')
   wake()
 }})
 ed.init(renderer)
 if(dor||!showN){
  const box=document.createElement('canvas');box.width=202;box.height=144
  const cx=box.getContext('2d'),shot=new T.PerspectiveCamera(72,202/144,.015,38)
  renderer.setPixelRatio(1);renderer.setSize(202,144,false)
  for(let p of poses){
    shot.position.set(p.x,p.h,p.z);shot.rotation.set(p.pitch,p.yaw,0,'YXZ')
    shot.updateMatrixWorld(true)
    animateRoom(false,shot.position,0,1,0,renderer,shot)
    renderer.render(scene,shot);cx.drawImage(view,0,0)
    thumbs[p.id]=box.toDataURL('image/jpeg',.88)
  }
  drawDock()
 }
 const store=shop({home,items:ed.items,place:ed.placeProduct,toast})
 toolsUI=sunControls({home,mode:()=>mode,enter:setMode,wake,ed,changed,toast,go,icon,svg,toggleLight:()=>$('light').click(),light:()=>lamp,nearestPhoto,showPhoto,pics,picture,relocate,poses,view})
 const qs=new URLSearchParams(location.search)
 if(qs.has('furnished')&&!home.generic&&!ed.items().length){
    ed.useLayout(furnished(home),false)
 }
 const roomNumber=Number(qs.get('room'))
 if(Number.isInteger(roomNumber)&&roomNumber>0&&poses[roomNumber-1])go(roomNumber)
 if(qs.has('overview'))setMode('orbit')
 if(qs.has('add'))$('add').click()
 installReview(home,ed,setMode,toast)
 if(qs.has('edit')||qs.has('compare'))setMode('edit')
 if(qs.has('products')){setMode('edit');store.open()}
 else if(qs.has('compare'))ed.advise()
 if(qs.has('sun')){setMode('orbit');toolsUI.open()}
 if(dor&&qs.has('plan'))setMode('photo',1)
 if(!home.generic&&!dor&&showN)for(let k of ['match','stage','showroom'])if(qs.has(k))toolsUI.showCompare(clamp(Math.round(Number(qs.get(k)))||initial,1,heim?9:15),({match:'model',stage:'user',showroom:'kit'})[k])
 resize();draw()
}catch(e){fallback(e)}
$('loading').hidden=true
