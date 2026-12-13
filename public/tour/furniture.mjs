import {renderAsset} from './product-assets.mjs'
import * as T from './three.mjs'
import {models,shape} from './planner.mjs'
const wood=0xc0936a,oat=0xeadfce,steel=0x414444,ivory=0xf6f5ee,dark=0x222a2f
let mats=new Map(),geos=new Map(),shadowTex=null
function material(color){
 if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color,roughness:.78,metalness:color===steel?.28:.025}))
 return mats.get(color)
}
const geo=(k,fn)=>{if(!geos.has(k))geos.set(k,fn());return geos.get(k)}
function rounded(w,h,d,r){
 r=Math.min(r,w*.47,h*.47,d*.47)
 let g=new T.BoxGeometry(w,h,d,7,7,7),p=g.attributes.position,n=g.attributes.normal,v=new T.Vector3()
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i)
  const x=T.MathUtils.clamp(v.x,-w/2+r,w/2-r),y=T.MathUtils.clamp(v.y,-h/2+r,h/2-r),z=T.MathUtils.clamp(v.z,-d/2+r,d/2-r)
  v.sub(new T.Vector3(x,y,z)).normalize()
  n.setXYZ(i,v.x,v.y,v.z);p.setXYZ(i,x+r*v.x,y+r*v.y,z+r*v.z)
 }
 return g
}
export function makePiece(p,preview=false){
 const {w,d,h,kind}=p.product?p:models.find(v=>v.kind===p.kind),g=p.product?renderAsset(p):new T.Group()
 function mesh(geometry,col,x,y,z){
  let m=new T.Mesh(geometry,material(col));m.position.set(x,y,z);m.userData.pid=p.id;g.add(m);return m
 }
 function B(x,y,z,l,b,t,c,r=0){
  const key=[l,b,t,r].join('_')
  return mesh(geo(key,()=>r?rounded(l,b,t,r):new T.BoxGeometry(l,b,t)),c,x,y,z)
 }
 function C(x,y,z,r,height,c,rt=r){
  return mesh(geo('c'+[r,height,rt].join(':'),()=>new T.CylinderGeometry(rt,r,height,28)),c,x,y,z)
 }
 function ball(x,y,z,a,b,c,col){
   let s=mesh(geo('sphere',()=>new T.SphereGeometry(1,20,14)),col,x,y,z);s.scale.set(a,b,c);return s
 }
 const accent=[0x648d84,0xa1afc7,0xc69474,0x9d9490][p.finish||0],timber=[wood,0x7f634e,0xe1bf94,0xbcb9b2][p.finish||0]
 const legs=(y,c=timber,rad=.026,wx=w*.425,dz=d*.413)=>{for(let s of [-1,1])for(let t of [-1,1])C(wx*s,y/2,dz*t,rad,y,c,rad*1.2)}
 if(p.product){}else if(['single','ss','queen'].includes(kind)){
   legs(.14,timber,.043)
   B(0,.19,0,w,.188,d,timber,.033)
   B(0,h*.53,-d*.476,w,h*.936,.085,timber,.043)
   B(0,.356,.032,w-.023,.214,d-.095,ivory,.079)
   B(0,.47,.297,w,.122,d-.609,0xf1e8d9,.056)
   B(0,.519,.616,w+.002,.091,.524,accent,.031)
   for(let i=0;i<6;i++)B(0,.566,.787+i*.013,w-.033,.003,.006,0xd4e0d4)
   B(0,.538,-.323,w-.024,.07,.174,0xfaf6ed,.033)
   const n=kind==='queen'?2:1
   for(let j=0;j<n;j++){const x=n===1?0:(j-.5)*.662
    B(x,.542,-.693,.64,.147,.397,ivory,.073).rotation.x=.131
    B(x,.63,-.714,.462,.14,.322,accent,.067).rotation.x=.27
   }
 }else if(kind==='desk'||kind==='pc'||kind==='dining'){
   const top=kind==='pc'?.748:h
   B(0,top-.023,0,w,.046,d,timber,.015)
   if(kind==='pc'){
     for(let s of [-1,1]){
       for(let j of [-1,1])B(s*(w/2-.058),.362,j*(d/2-.049),.046,.704,.038,steel,.008)
       B(s*(w/2-.058),.032,0,.049,.043,d-.066,steel)
     }
     B(0,.554,-.252,w-.086,.057,.035,steel)
     B(-.088,.764,-.124,.217,.026,.154,steel,.009)
     B(-.088,.91,-.14,.055,.316,.042,steel)
     B(-.088,1.044,-.122,.642,.386,.042,dark,.018)
     B(-.088,1.049,-.098,.612,.336,.007,0x326676,.003)
     B(-.021,1.071,-.091,.39,.193,.003,0x639d9d)
     B(-.13,.999,-.088,.359,.147,.002,0xaccdc0)
     B(-.095,.758,.12,.588,.009,.246,0x454f51,.004)
     B(-.156,.773,.127,.342,.024,.123,0xbfc2bd,.009)
     for(let j=0;j<4;j++)B(-.158,.788,.092+j*.025,.308,.003,.012,0x777f80)
     ball(.116,.777,.121,.032,.016,.048,ivory)
     B(.435,.942,-.073,.183,.389,.37,dark,.012)
     B(.435,.944,.116,.159,.363,.018,steel,.009)
     for(let y of [.869,1.003]){
       C(.435,y,.132,.059,.012,0x233039).rotation.x=Math.PI/2
       C(.435,y,.139,.045,.013,0x568781).rotation.x=Math.PI/2
     }
   }else{
     legs(top-.026,timber,.031)
     if(kind==='desk'){
       B(-.293,.776,-.1,.23,.049,.22,accent,.01)
       B(-.277,.814,-.09,.205,.027,.214,ivory)
     }
   }
 }else if(kind==='chair'){
   C(0,.219,0,.044,.36,steel)
   for(let j=0;j<5;j++){
     const a=j*Math.PI*.4
     B(.105*Math.sin(a),.073,.105*Math.cos(a),.038,.029,.237,steel,.013).rotation.y=a
     ball(.208*Math.sin(a),.038,.208*Math.cos(a),.036,.036,.036,dark)
   }
   B(0,.433,0,.494,.106,.466,accent,.047)
   B(0,.692,-.204,.453,.465,.085,steel,.04).rotation.x=-.14
   B(0,.708,-.172,.393,.35,.071,accent,.035).rotation.x=-.14
   for(let s of [-1,1]){B(s*.241,.524,0,.025,.188,.042,steel);B(s*.241,.612,.019,.051,.032,.248,steel,.013)}
 }else if(['closet','drawer','shelf','side'].includes(kind)){
   legs(.084,steel,.021)
   B(0,(h+.076)/2,-.019,w,h-.076,d-.038,timber,.016)
   B(0,h-.022,0,w,.044,d,timber,.009)
   if(kind==='closet'){
    for(let s of [-1,1]){
     B(s*w*.25,h/2+.029, d*.469,w*.483,h-.142,.044,ivory,.009)
     B(s*.045,1.022,d*.508,.012,.226,.02,steel,.003)
    }
   }else if(kind==='shelf'){
    for(let i=0;i<4;i++){
     let y=.281+i*.348
     B(0,y,d*.39,w-.061,.311,.048,0x765946)
     for(let j=0;j<5;j++)B(-.273+j*.055+(i%2)*.295,y-.046,d*.461,.048,.215+(j%3)*.027,.057,[oat,0x8c9ea1,accent,ivory,timber][j])
    }
   }else{
    for(let i=0,n=kind==='drawer'?4:2;i<n;i++){
     let dy=(h-.123)/n,y=.08+(i+.5)*dy
     B(0,y,d*.433,w-.035,dy-.009,.041,i%2?0xeee7db:ivory,.007)
     B(0,y+.019,d*.497,.133,.014,.021,steel,.007)
    }
   }
 }else if(kind==='sofa'){
   legs(.124,timber,.042)
   B(0,.254,0,w,.302,d,accent,.074)
   B(0,.558,-.281,w,.55,.212,accent,.096)
   for(let s of [-1,1]){
     B(s*.697,.386,.037,.155,.478,.705,accent,.073)
     B(s*.305,.429,.098,.605,.16,.548,oat,.074)
     B(s*.324,.631,-.145,.577,.369,.148,accent,.073).rotation.x=-.171
   }
   B(.443,.665,.063,.294,.259,.142,ivory,.065).rotation.z=-.28
 }else if(kind==='table'){legs(.354,timber,.025);B(0,.353,0,w,.052,d,timber,.024);B(-.11,.401,-.05,.22,.033,.232,accent)}
 else if(kind==='lamp'){
   C(0,.025,0,.161,.047,steel);C(0,.743,0,.014,1.435,0xc3a064)
   C(0,1.43,0,.169,.273,0xf6ddaf,.111);ball(0,1.303,0,.071,.081,.071,ivory)
 }else if(kind==='plant'){
   C(0,.169,0,.124,.338,0xc38d71,.172);C(0,.341,0,.174,.027,oat)
   C(0,.355,0,.157,.009,0x49362b)
   for(let i=0;i<13;i++){
     let a=i*2.39996,y=.43+.043*i
     C(.046*Math.sin(a),(.33+y)/2,.047*Math.cos(a),.006,y-.31,0x566749)
     const leaf=ball(.087*Math.sin(a),y+.062,.089*Math.cos(a),.059,.126,.019,[0x527954,0x71935a,0x326356][i%3])
     leaf.rotation.order='YXZ';leaf.rotation.y=a;leaf.rotation.x=.61+i%3*.227
   }
 }
 if(!preview){
  if(!shadowTex){
    const c=document.createElement('canvas');c.width=c.height=160
    const ctx=c.getContext('2d');ctx.filter='blur(12px)';ctx.fillStyle='#000';ctx.fillRect(24,24,112,112)
    shadowTex=new T.CanvasTexture(c)
  }
  let sh=new T.Mesh(geo('shadow',()=>new T.PlaneGeometry(1,1)),new T.MeshBasicMaterial({map:shadowTex,transparent:true,opacity:.32,depthWrite:false}))
  sh.rotation.x=-Math.PI/2;sh.position.y=.009;sh.scale.set(w*1.5,d*1.5,1);sh.userData.shadow=true;g.add(sh)
 }
 g.scale.set(p.w/w,p.h/h,p.d/d);g.position.set(p.x,0,p.z);g.rotation.y=p.r*Math.PI/2;g.userData.pid=p.id
 return g
}
export function rig(scene){
 const hemi=new T.HemisphereLight(0xfff9ee,0xe1d5c6,1.68),sun=new T.DirectionalLight(0xfff6e6,1.87)
 sun.position.set(-3,7,-3);scene.add(hemi,sun)
 const fill=new T.DirectionalLight(0xefeced,.78);fill.position.set(3,4,6);scene.add(fill)
 return (lamp,sky)=>{let t=sky?.enabled?sky.sky:1
  hemi.intensity=.14+t*.83+lamp*.71;sun.intensity=t*1.24+.63*lamp;fill.intensity=.24*t+.54*lamp
 }
}
export function thumbnails(renderer){
 let scene=new T.Scene();rig(scene)
 const camera=new T.OrthographicCamera(-1,1,1,-1,.01,15)
 let canvas=document.createElement('canvas');canvas.width=198;canvas.height=129
 const ctx=canvas.getContext('2d')
 const prevSize=renderer.getSize(new T.Vector2()),prevDP=renderer.getPixelRatio()
 renderer.setPixelRatio(1);renderer.setSize(198,129,false)
 const result={}
 for(let p of models){
  let g=makePiece({...p,x:0,z:0,r:0},true)
  scene.add(g)
  const z=(p.h*.9+(p.w*.51+p.d*.83)*.45)*.566,span=Math.max(z,(p.w*.83+p.d*.55)*.4)*1.09
  camera.left=-span*1.534;camera.right=-camera.left;camera.top=span;camera.bottom=-span
  camera.position.set(2.46,p.h*.5+2.35,4.3);camera.lookAt(0,p.h*.5,0);camera.updateProjectionMatrix()
  renderer.render(scene,camera);ctx.clearRect(0,0,198,129);ctx.drawImage(renderer.domElement,0,0)
  result[p.kind]=canvas.toDataURL('image/png');scene.remove(g)
 }
 renderer.setPixelRatio(prevDP);renderer.setSize(prevSize.x,prevSize.y,false)
 return result
}
