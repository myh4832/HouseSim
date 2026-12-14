import {T,world} from '../tour/room.mjs'
import {catalog,configure} from '../tour/homes.mjs'
import {furnished} from '../tour/stage.mjs'
import {fixtureSetup} from '../tour/sun.mjs'
import {exposure} from '../tour/solar.mjs'
import {makePiece,rig} from '../tour/furniture.mjs'

export async function mount(canvas,markers){
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'})
  renderer.setClearColor(0,0)
  const h=configure(catalog.find(p=>p.id==='2667337438'))
  fixtureSetup(h)
  h.cfg={...h.defaults,date:'2026-12-21',enabled:true,minutes:840,cover:.92}
  h.fixture.curtain=.08
  const scene=new T.Scene(),show=await world(scene,h),light=rig(scene)
  const camera=new T.OrthographicCamera(-7,7,5,-5,.01,100)
  const group=new T.Group()
  for(const item of furnished(h))group.add(makePiece(item))
  scene.add(group)
  const sin=Math.sin,cos=Math.cos,abs=Math.abs
  let yaw=-1.018,tilt=.78,drag=null,mode='furnished',frame=0,dirty=true
  function draw(){
    frame=0
    const width=canvas.clientWidth,height=canvas.clientHeight
    if(!width||!height)return
    const ratio=width/height
    const px=Math.min(devicePixelRatio||1,2,1700/width)
    if(canvas.width!==Math.floor(width*px)||canvas.height!==Math.floor(height*px)){
      renderer.setPixelRatio(px);renderer.setSize(width,height,false)
    }
    const top=mode==='floor'
    const angle=top?-Math.PI/2:yaw,el=top?Math.PI/2-.001:tilt
    const sx=abs(cos(angle))*h.W+abs(sin(angle))*h.D
    const sy=(abs(sin(angle))*h.W+abs(cos(angle))*h.D)*sin(el)+h.ceiling*cos(el)
    const half=Math.max(sx*1.075,sy*ratio*1.08,top?10.7:11.32)*.5
    Object.assign(camera,{left:-half,right:half,top:half/ratio,bottom:-half/ratio})
    camera.position.set(18*sin(angle)*cos(el),1.12+18*sin(el),h.mid+18*cos(angle)*cos(el))
    camera.lookAt(0,1.12,h.mid)
    camera.updateProjectionMatrix();camera.updateMatrixWorld(true)
    group.visible=mode!=='empty'
    if(dirty){h.sun=exposure(h,h.cfg);h.sunDirty=true;light(1,h.sun);dirty=false}
    show(true,camera.position,0,1,0,renderer,camera);renderer.render(scene,camera)
    for(const m of markers){
      const p=new T.Vector3(...m.dataset.at.split(',').map(Number)).project(camera)
      m.style.left=(50+50*p.x)+'%';m.style.top=(50-50*p.y)+'%'
      m.hidden=top||!!drag||abs(yaw+1.018)>.48||mode==='empty'
    }
  }
  const request=()=>{if(!frame)frame=requestAnimationFrame(draw)}
  new ResizeObserver(request).observe(canvas)
  canvas.addEventListener('pointerdown',e=>{
    if(mode==='floor'||e.button!==0)return
    drag={x:e.clientX,y:e.clientY,a:yaw,b:tilt}
    canvas.setPointerCapture(e.pointerId)
  })
  canvas.addEventListener('pointermove',e=>{
    if(!drag)return
    yaw=drag.a-(e.clientX-drag.x)*.009
    tilt=Math.min(1.3,Math.max(.38,drag.b+(e.clientY-drag.y)*.006))
    request()
  })
  canvas.addEventListener('lostpointercapture',()=>{drag=null;request()})
  canvas.addEventListener('keydown',e=>{
    if(!['ArrowRight','ArrowLeft','Home'].includes(e.key))return
    e.preventDefault()
    if(e.key==='Home'){yaw=-1.018;tilt=.78}
    else yaw+=e.key==='ArrowLeft'?-.16:.16
    request()
  })
  draw()
  return next=>{
    if(next==='reset'){yaw=-1.018;tilt=.78}
    else{mode=next;dirty=true}
    request()
  }
}
