import * as T from './three.mjs'
const cache=new Map(),materials=new Map(),textures=new Map()
function grain(type){
 if(textures.has(type))return textures.get(type)
 const n=256,data=new Uint8Array(n*n*4)
 let z=53217
 const rand=()=>((z=Math.imul(1664525,z)+1013904223>>>0)/4294967296)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   let a=x/n*Math.PI*2,b=y/n*Math.PI*2,i=4*(y*n+x),v=0
   if(type==='wood')v=232+7*Math.sin(62*b+3*Math.sin(a)+Math.cos(2*a+b*2))+6*Math.sin(25*b+1.5*Math.cos(2*a))+9*Math.sin(7*b+Math.cos(a*3))+(rand()-.5)*11
   else v=226+6*Math.sin(119*a)+8*Math.cos(122*b)+(rand()-.5)*27
   data[i]=Math.min(255,v+4);data[i+1]=Math.min(255,v);data[i+2]=Math.min(255,v-(type==='wood'?7:1));data[i+3]=255
 }
 const m=new T.DataTexture(data,n,n);m.wrapS=m.wrapT=T.RepeatWrapping;m.repeat.set(type==='wood'?1:4,type==='wood'?1:4)
 m.generateMipmaps=true;m.magFilter=T.LinearFilter;m.minFilter=T.LinearMipMapLinearFilter;m.needsUpdate=true;textures.set(type,m);return m
}
function mat(col,type=''){
 const key=col+'_'+type
 if(materials.has(key))return materials.get(key)
 const m=new T.MeshStandardMaterial({color:col,roughness:type==='metal'?.37:type==='fabric'?.96:.61,metalness:type==='metal'?.44:0})
 if(['wood','fabric'].includes(type)&&typeof document!=='undefined'){m.map=grain(type);m.bumpMap=m.map;m.bumpScale=type==='wood'?.0018:.002}
 materials.set(key,m);return m
}
function bevel(w,h,d,r){
 r=Math.max(0,Math.min(w*.49,h*.49,d*.49,r))
 const key=[w,h,d,r].join(',')
 if(cache.has(key))return cache.get(key)
 const s=r?(r>.02?8:4):1,g=new T.BoxGeometry(w,h,d,s,s,s)
 if(r){
  const p=g.attributes.position,n=g.attributes.normal,a=new T.Vector3()
  for(let i=0;i<p.count;i++){
   a.fromBufferAttribute(p,i)
   const v=[w,h,d].map((v,j)=>T.MathUtils.clamp(a.getComponent(j),r-v/2,v/2-r))
   a.sub(new T.Vector3(...v)).normalize();p.setXYZ(i,v[0]+r*a.x,v[1]+r*a.y,v[2]+r*a.z);n.setXYZ(i,a.x,a.y,a.z)
  }
 }
 cache.set(key,g);return g
}
export function colorGuess(s){
 for(const [key,c] of [[/화이트스테인|white.stained/i,'#e6cfb1'],[/소나무|원목|내추럴|pine|natural/i,'#edc68c'],[/오크|참나무|자작나무|oak|birch/i,'#d8b185'],[/월넛|호두나무|walnut/i,'#896040'],[/다크그레이|dark gr[ae]y/i,'#4f4e50'],[/그레이|회색|gr[ae]y/i,'#787980'],[/블랙|검정|black/i,'#313234'],[/베이지|beige/i,'#cab69d'],[/화이트|흰색|white/i,'#edece8'],[/그린|녹색|green/i,'#536f65'],[/블루|blue/i,'#436079'],[/노란|옐로|yellow/i,'#d4a53e']])if(key.test(s))return c
 return '#b49572'
}
export function buildProduct(o){
 const root=new T.Group()
 const w=o.w/100,d=o.d/100,h=o.h/100,kind=o.kind
 const name=o.name.toLowerCase(),front=d/2,main=o.color||colorGuess(name)
 const oak=/무늬목|소나무|원목|내추럴|오크|참나무|birch|pine|oak|walnut|wood|우드|호두|자작/.test(name)
 const body=mat(main,oak?'wood':''),hot=mat(main,'fabric'),white=mat('#f3ede5','fabric'),metal=mat('#55585b','metal'),foot=mat('#232728'),chrome=mat('#bebfbc','metal'),dark=mat('#28292c'),mid=mat('#a5a4a2')
 const shadow=mat('#484447'),pale=mat('#d5cfc3'),trim=mat('#d0ceca')
 const side=[-1,1]
 function add(geo,m,x,y,z){const a=new T.Mesh(geo,m);a.position.set(x,y,z);root.add(a);return a}
 const B=(x,y,z,a,b,c,m=body,r=.0025)=>add(bevel(Math.max(.001,a),Math.max(.001,b),Math.max(.001,c),r),m,x,y,z)
 const C=(x,y,z,r,b,m=metal,t=r)=>add(new T.CylinderGeometry(t,r,b,28),m,x,y,z)
 const rod=(x0,y0,z0,x1,y1,z1,r,m=metal)=>{const dir=new T.Vector3(x1-x0,y1-y0,z1-z0);const o=C((x0+x1)/2,(y0+y1)/2,(z0+z1)/2,r,dir.length(),m);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());return o}
 const leg4=(x,z,y,r,m=body,square=false)=>{for(let i of side)for(let j of side)if(square)B(i*x,y/2,j*z,2*r,y,2*r,m);else C(i*x,y/2,j*z,r,y,m)}
 const N=(regex,def)=>+(name.match(regex)?.[1]||def)
 function alex(x,ww,dd,hh){
  const f=dd/2
  B(x,hh/2+.005,-.009,ww,hh-.01,dd-.018)
  for(let s of side)B(x+s*(ww/2-.008),hh/2+.005,f-.011,.016,hh-.01,.022)
  B(x,hh/2+.005,f-.017,ww-.032,hh-.024,.002,foot)
  const cuts=[0,.225,.45,.675,.8375,1]
  for(let i=0;i<5;i++){
   const bottom=.014+cuts[i]*(hh-.023),bh=(hh-.023)*(cuts[i+1]-cuts[i])-.003
   const y=bottom+bh/2,sw=ww-.038,gap=sw*.385
   B(x,y-.009,f-.009,sw,bh-.018,.017)
   for(let s of side){
    B(x+s*(sw+gap)/4,bottom+bh-.009,f-.009,(sw-gap)/2,.018,.017)
    for(let j=0;j<6;j++)B(x+s*(gap/2-.0022-j*.0042),bottom+bh-.018+.0014*(5-j),f-.009,.0044,.0028*(6-j),.017,body,.0003)
   }
  }
  for(let s of side)for(let t of side)C(x+s*ww*.405,.005,t*dd*.417,.012,.01,dark)
 }
 if(kind==='single'||kind==='ss'||kind==='queen'){
  const pine=/tarva|타르바/.test(name),fh=pine?.32:h*.38
  for(let s of side){
   B(s*(w*.5-.02),.296,0,.04,.175,d-.069)
   if(pine)for(let j of side)B(s*(w*.5-.025),j<0?h*.5:fh*.5,j*(d/2-.023),.05,j<0?h:fh,.046)
  }
  if(pine){
   for(let i=0;i<4;i++)B(0,h-.046-i*.156,-front+.025,w-.078,.093,.026)
   B(0,.252,front-.023,w-.05,.145,.04)
  }else{
   B(0,h/2,-front+.034,w,h,.068)
   B(0,fh/2,front-.032,w,fh,.064)
  }
  const mw=w-(pine?.079:.127),md=d-(pine?.107:.136)
  B(0,.405,0,mw,.198,md,white,.04)
  for(const y of [.329,.484])B(0,y,0,mw+.002,.006,md+.002,pale,.002)
  for(let i=0;i<15;i++)B(0,.504,-md*.453+i*md*.0644,mw-.039,.004,.009,mat('#e4e0da'),.002)
 }else if(kind==='desk'||kind==='dining'||kind==='pc'){
  const thin=/micke|미케/.test(name),lag=/lagkapten|락캅텐/.test(name),game=/utespelare|우테스펠라레/.test(name)
  const thick=game?.024:thin?.036:.032
  B(0,h-thick/2,0,w,thick,d,body,.005)
  if(thin){
   C(0,h+.0007,-d*.36,.033,.001,trim);C(0,h+.0016,-d*.36,.025,.001,shadow)
   let box=w>.85?.30:.031
   B(-w/2+box*.5,(h-thick)*.5,-.008,box,h-thick,d-.016)
   if(box>.1){
     B(-w/2+box*.5,h-.101,front-.007,box-.03,.113,.014)
     B(-w/2+box*.5,(h-.165)/2+.006,front-.013,box-.027,h-.176,.005,shadow)
     B(-w/2+box*.5,(h-.182)/2+.005,front-.007,box-.031,h-.196,.014)
   }
   B(box/2-.015,h-.093,front-.019,w-box-.045,.102,.03)
   B(box/2-.015,h-.096,-front+.029,w-box-.022,.17,.045)
   for(let s of side)B(w/2-.015,(h-thick)/2,s*(front-.019),.03,h-thick,.035)
   B(w/2-.015,.014,0,.03,.028,d)
   B(w/2-.015,h-.099,0,.03,.16,d)
  }else if(lag){
   alex(-w/2+.181,.36,d-.02,h-.032)
   for(let s of side){C(w/2-.072,(h-thick)/2,s*(front-.074),.022,h-thick,body);C(w/2-.072,.008,s*(front-.074),.022,.016,foot)}
  }else if(game){
   for(let s of side){
    for(let t of side)B(s*w*.388,h*.486,t*d*.275,.036,h*.975,.035,metal).rotation.x=-t*.186
    B(s*w*.388,.211,0,.025,.021,d*.585,metal)
   }
   B(0,h-.006,-.31,w-.012,.018,.156,metal);B(0,h-.14,-d*.29,w-.43,.021,.164,dark)
  }else{
   leg4(w*.44,d*.424,h-thick,.025,body,true)
   B(0,h-.083,-d*.408,w-.12,.115,.022)
  }
 }else if(kind==='shelf'){
  const cube=/kallax|칼락스/.test(name),t=cube?.037:.018
  let base=cube?0:.062,rows=cube?Math.max(1,Math.round(h/.362)):Math.max(2,Math.round(h/.34)),cols=cube?Math.max(1,Math.round(w/.362)):Math.max(1,Math.round(w/.846))
  if(!cube){B(0,h*.5,-front+.005,w-.018,h-.01,.009);B(0,.031,front-.04,w-.02,.062,.025)}
  for(let s of side)B(s*(w-t)/2,h/2,0,t,h,d)
  for(let i=0;i<=rows;i++)B(0,base+t*.5+i*(h-base-t)/rows,0,w-2*t,i>0&&i<rows?.018:t,d)
  for(let i=1;i<cols;i++)B(-w*.5+t+i*(w-t*2)/cols,(h+base)*.5,0,.018,h-base-t,d)
 }else if(kind==='drawer'&&/alex|알렉스/.test(name))alex(0,w,d,h)
 else if(['side','drawer','closet'].includes(kind)){
  const door=kind==='closet',malm=name.includes('malm'),cnt=Math.min(9,door?N(/도어\s*(\d)/,w>1.05?3:2):N(/(\d)\s*(?:칸|단)/,Math.max(1,Math.round(h/.205))))
  B(0,h/2,-.024,w,h,d-.048)
  B(0,h-.013,0,w,.026,d)
  B(0,h*.51,front-.047,w-.02,h-.069,.004,shadow)
  for(let s of side)B(s*(w/2-.01),h*.5-.004,front-.03,.02,h-.01,.031)
  for(let i=0;i<cnt;i++){
   const ww=(w-.045)/(door?cnt:1),hh=(h-.073)/(door?1:cnt),x=door?(i-(cnt-1)/2)*ww:0,y=door?h*.5+.01:.039+(i+.5)*hh
   B(x,y,front-.027,ww-.006,hh-(malm?.014:.004),.022)
   if(!malm)B(x+(door?(i%2?-1:1)*(ww*.5-.036):0),y,front-.011,door?.016:.107,door?.221:.013,.022,chrome)
  }
 }else if(kind==='table'){
   B(0,h-.024,0,w,.048,d)
   leg4(w/2-.028,d/2-.028,h-.048,.025,body,true)
 }else if(kind==='chair'){
   const seat=Math.min(.52,h*.55),markus=/markus|마르쿠스/.test(name)
   for(let j=0;j<5;j++){
     const a=j*2*Math.PI/5,x=Math.sin(a)*w*.435,z=Math.cos(a)*d*.44
     rod(0,.151,0,x,.064,z,.019,dark)
     C(x,.035,z,.032,.045,foot).rotation.z=Math.PI/2
   }
   C(0,seat*.54,0,.036,seat*.84,dark)
   B(0,seat-.052,.025,w*.82,.103,d*.771,hot,.049)
   const ch=h-seat
   B(0,seat+ch*.495,-d*.339,w*.751,ch*.985,.063,hot,.027).rotation.x=-.104
   if(markus){
    for(let j=0;j<16;j++)B((j-7.5)*w*.043,seat+ch*.46,-d*.285,.003,ch*.73,.005,dark).rotation.x=-.103
    B(0,h-.107,-d*.371,w*.76,.203,.126,hot,.048)
    B(0,seat+.155,-d*.246,w*.685,.123,.086,hot,.034)
   }
   for(let s of side){
    const x=s*(w*.5-.02)
    B(x,seat+.147,-.004,.039,.046,.289,dark,.019)
    for(let t of side)rod(x,seat+.149,t*.123,x,seat-.058,t*.066,.015,dark)
   }
 }else if(kind==='sofa'){
   leg4(w*.467,d*.417,.111,.021,chrome)
   B(0,.255,0,w,.29,d,hot,.043)
   B(0,(h+.337)/2,-d*.376,w,h-.337,d*.248,hot,.046)
   for(let s of side)B(s*(w*.5-.095),h*.5+.055,0,.191,h-.11,d,hot,.048)
   for(let j=0,n=/klippan|클리판/.test(name)?1:Math.max(1,Math.round(w/.81));j<n;j++){
    let a=(w-.386)/n;B(a*(j-(n-1)/2),.373,d*.098,a-.004,.111,d*.764,hot,.042)
   }
 }else if(kind==='lamp'){
  C(0,.022,0,w*.441,.044,body);C(0,h*.427,0,.016,h*.83,metal);C(0,h*.863,0,w*.49,h*.274,hot,w*.365)
 }else B(0,h*.5,0,w,h,d,body,.014)
 return root
}
export function measure(root){
 root.updateMatrixWorld(true)
 const box=new T.Box3().setFromObject(root,true),size=box.getSize(new T.Vector3())
 const values=[size.x,size.z,size.y]
 if(!values.every(v=>Number.isFinite(v)&&v>0))throw Error('3D 파일의 크기를 읽을 수 없어요.')
 const center=box.getCenter(new T.Vector3())
 const unit=new T.Group()
 const pivot=new T.Group();pivot.add(root);pivot.position.set(-center.x,-box.min.y,-center.z);unit.add(pivot)
 unit.scale.set(1/size.x,1/size.y,1/size.z)
 return {unit,dims:values.map(v=>Math.round(v*1000)/10)}
}
