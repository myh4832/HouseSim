import {D as DORYONG,doryongData} from './naver.mjs'
import {doryong,makeDoryong} from './doryong.mjs'
import {create as createHeim} from './layout.mjs'
export const H='split', M='studio'
const pi=Math.PI
// The release includes geometry and baked lights. Real estate photographs stay out of Git.
export const catalog=[
 {id:M,name:'오픈형 스튜디오',area:21.7,type:'오픈형 원룸',source:'HouseSim',dir:'m',photos:[],desc:'큰 창과 커튼, 이동식 식탁, 일자 주방과 욕실이 있는 예시입니다. 폭과 높이는 추정값입니다.'},
 {id:H,name:'중문이 있는 원룸',area:14.59,type:'분리형 원룸',source:'HouseSim',dir:'h',photos:[],desc:'중문, 행거, 세 창과 주방이 있는 예시입니다. 창밖은 기본 하늘색으로 표현했습니다.'}
]
const cl=(x,a,b)=>Math.max(a,Math.min(b,x))
catalog.unshift(doryongData)
export function configure(data){
 if(data.id===DORYONG)return doryong(data)
 let heim=data.id===H,modern=data.id===M,generic=!heim&&!modern
 let W=heim?2.842:modern?3.13:cl(+data.width||Math.sqrt(data.area*.57),2.65,15),D=heim?7.56:modern?6.93:cl(data.area/W,4.7,19)
 const X=W/2,start=heim?-2.96:-D/2,end=start+D,mid=(end+start)/2,front=heim?3.19:end-cl(.264*D,1.54,2.04),a=heim?.215:-X+Math.max(.86,Math.min(1.28,W*.318)),b=a+Math.min(.59,W*.171)
 const entry=(-X+a)/2,dwc=b+Math.min(.555,(X-b)*.46),wcZ=front+(end-front)*.535,unit=front-Math.min(2.41,(front-start)*.546)
 const split=generic&&/분리|투룸|아파트|쓰리룸|원룸이상|[2-9]룸/.test(data.type)&&front-start>=4.1,rail=split?start+(front-start)*.505:0
 const center=split||heim?rail-.5:(start+front)/2
 const count=generic?cl(data.rooms||1,1,5):1
 const beds=split?Math.min(count,Math.max(1,Math.floor(W/2.25))):1
 const blocks=[],reserves=[],zones=[],marks=[],portals=[]
 const block=(x,z,w,d,mat='built',y=1)=>blocks.push({x,z,w,d,mat,y})
 const reserve=(x,z,w,d)=>reserves.push({x,z,w,d})
 const zone=(x1,z1,x2,z2,type)=>zones.push({x1,z1,x2,z2,type})
 const mark=(x,z)=>marks.push({x,z})
 const portal=(x,z)=>portals.push({x,z})
 const curtain=modern||data.curtain===true
 if(heim){
   block(1.157,-1.47,.524,2.94);block(1.07,1.351,.708,2.60)
   for(let s of [-1,1])block(s*1.053,0,.754,.126,'wall')
   block(-.61,3.245,1.65,.116,'wall');block(-.79,3.12,1.03,.11)
   block(.16,3.331,.12,.094,'wall');block(.16,4.35,.12,.522,'wall')
   block(.825,4.377,1.23,.467)
   block(-.34,4.45,1,.28);block(-.615,4.225,.426,.651);block(-.17,4.33,.56,.483)
   block(-1.2,4.434,.399,.31)
   zone(-1.384,-2.93,.86,-.089,'침실')
   zone(-1.38,.09,.69,3.018,'거실')
   reserve(.42,2.941,.51,.61);reserve(.01,0,.86,.72)
   reserve(.54,1.31,.32,2.4)
   mark(.66,3.69);mark(-.34,3.583);mark(.15,2.29);mark(.045,.01);mark(.42,-1.395)
   portal(0,-2.95);portal(-1.41,1.5);portal(-1.415,-1.48)
 }else{
   block((a+b)/2, (front+end)/2,b-a,end-front,'closet')
   const left=dwc-.363,right=dwc+.363
   if(left>b)block((left+b)/2,front,(left-b),.122,'wall')
   block((right+X)/2,front,X-right,.122,'wall')
   block(X-.327,wcZ,.65,.437,'wc');block(b+.2,wcZ,.4,.56,'basin')
   block(X-.317,(front+unit)/2,.64,front-unit,'kitchen')
   if(modern)block(X-.94,unit+.28,.654,.427,'table')
   if(modern)block(-X+.105,start+.23,.22,.48,'post')
   if(curtain)for(let s of [-1,1])block(s*W*.29,start+.112,.218,.207,'drape')
   reserve(entry,front-.2,a+X,.62)
   reserve(dwc,front-.295,.85,.72);reserve(X-.83,front-.857,.39,1.66)
   mark(entry,end-.54);mark(entry,front-.36);mark(dwc,front-.395);mark(dwc,wcZ-.36)
   mark(-.19,unit+1.22)
   if(split){
    for(let i=0;i<beds;i++){
     const step=W/beds,x=-X+i*step,c=x+step/2
     block(x+(step-.898)/4,rail,(step-.898)/2,.112,'wall')
     block(x+step-(step-.898)/4,rail,(step-.898)/2,.112,'wall')
     if(i)block(x,(rail+start)/2,.106,rail-start,'wall')
     reserve(c,rail,.885,.79);mark(c,rail-.34);mark(c,rail+.34);portal(c,start)
     zone(x+.067,start+.042,x+step-.067,rail-.075,'침실')
    }
    zone(-X+.03,rail+.08,X-.03,front-.085,'거실')
   }else {
     zone(-X+.036,start+.049,X-.036,front-.086,'원룸')
     portal(0,start);mark(-.015,(unit+start)*.5)
   }
 }
 const home={...data,W,D,X,start,end,mid,front,a,b,entry,dwc,wcZ,unit,split,rail,beds,center,blocks,reserves,zones,marks,portals,curtain,heim,modern,generic}
 home.ceiling=heim?2.335:2.37
 home.overhead=heim?[{x:-.013,z:1.875,w:1.07,d:.45,y:2.275},{x:0,z:0,w:W,d:.146,y:2.217}]:[{x:0,z:(unit+start)/2+.25,w:.565,d:.555,y:2.294},{x:X-.79,z:unit+1.1,w:.216,d:.784,y:2.294},{x:-X+.03,z:front-.42,w:.075,d:.17,y:1.2}]
 if(!heim&&(modern||data.ac))home.overhead.push({x:X-.14,z:start+.712,w:.28,d:.881,y:1.845})
 const coords=heim?[
 ['침실에서 본 거실',-.27,-2.68,-3.065,-.082,1.27],['거실과 주방',-1.04,2.53,-.51,-.091,1.3],['거실',-.15,2.868,-.065,-.105,1.245],['거실 큰 창',.44,2.8,.46,-.10,1.32],['침실',-.19,-.31,-.025,-.113,1.28],['침실 코너창',.49,-.425,.544,-.11,1.27],['창가',.42,-2.47,2.691,-.151,1.27],['주방',-1.21,1.53,-1.565,-.103,1.27],['욕실',.162,3.517,2.193,-.105,1.065],['정면 전망',-.29,-2.26,0,.144,1.565],['옆창 전망',-.744,-1.75,1.58,.09,1.58],['큰 창 전망',-.77,2.18,1.74,0,1.428],['현관',.449,2.842,-2.32,-.198,1.31]
 ]:[
 ['거실',-.58,front-.53,-.139,-.075,1.21],['큰 창',-.48,front-.39,-.137,-.101,1.10],['창가',-.18,start+.53,3.11,-.083,1.2],['현관',entry,end-.23,-.092,-.156,1.35],['복도',entry+.04,end-.66,-.065,-.13,1.33],['거실 벽면',-X+.72,front-.23,-.159,-.117,1.21],['창문',-.43,unit+.77,-.18,-.114,1.12],['접이식 식탁',-.36,unit+1,-.142,-.166,1.2],['주방과 현관',-.084,start+.58,-3.025,-.137,1.26],['주방',-X+.31,unit-.64,-2.265,-.121,1.26],['싱크대',-X+.64,unit-.447,-2.287,-.107,1.28],['욕실 입구',dwc,front-.875,-pi,-.13,1.19],['욕실',dwc,front+.102,-pi+.135,-.126,1.22],['세면대',dwc+.052,front+.144,-pi+.083,-.265,1.03],['샤워 공간',dwc,front-.19,-pi+.114,-.211,1.18]
 ]
 home.stations=heim?[3,8,5,7,13,9]:[1,10,3,4,13];home.initial=heim?3:1
 home.poses=coords.map(([label,x,z,yaw,pitch,h],i)=>({label,x,z,yaw,pitch,h,id:i+1}))
 if(generic){
   let k=1
   if(split)for(let i=0;i<beds;i++){
     const id=home.poses.length+1;home.poses.push({id,label:'침실'+(beds===1?'':k++),x:-X+W/beds*(i+.5),z:rail-.28,yaw:0,pitch:-.133,h:1.33})
     home.stations.splice(1+i,0,id)
   }
 }
 return home
}
export function makeRoom(home){
 if(home.doryong)return makeDoryong()
 if(home.heim)return createHeim()
 const {X,W,D,start,end,front,unit,a,b,entry,dwc,wcZ,split,beds,rail,modern,curtain,blocks}=home
 const H=2.37,pieces=[],rigs={},lights=[],windows=[]
 function box(x,y,z,w,h,d,m='wall',g=''){if(w>0&&h>0&&d>0)pieces.push({kind:'b',x,y,z,w,h,d,m,g})}
 function rod(x,y,z,w,h,axis,m,g='',rt=1){pieces.push({kind:'c',x,y,z,w,h,d:w,axis,m,g,rt})}
 function ring(x,y,z,w,h,axis,m,sq=1){pieces.push({kind:'r',x,y,z,w,h,d:w,axis,m,g:'',sq})}
 function oval(x,y,z,w,h,d,m){pieces.push({kind:'o',x,y,z,w,h,d,m,g:''})}
 function tube(pts,w,m){pieces.push({kind:'t',x:0,y:0,z:0,w,h:0,d:0,m,g:'',pts})}
 function wall(x,y,z,w,h,d,m,g){box(x,y,z,w,h,d,m,g)}
 box(0,-.06,(start+front)/2,W,.12,front-start,'oak','slab')
 box((a-X)/2,-.06,(front+end)/2,X+a,.111,end-front,'marble','slab')
 box((a+X)/2,-.06,(front+end)/2,X-a,.12,end-front,'wet','slab')
 box(0,H+.05,0,W+.21,.1,D+.21,'ceil','roof')
 for(let s of [-1,1]){
   const name=s===1?'east':'west'
   box(s*(X+.055),H/2,0,.11,H+.051,D,'wall',name)
   box(s*(X-.012),.045,0,.026,.086,D,'pvc',name)
 }
 box(X-.011,H/2,(front+end)/2,.024,H,end-front,'bathTile','east')
 box(0,H/2,end+.05,W+.22,H+.035,.1,'wall','end')
 box((X+b)/2,H/2,end-.009,X-b,H,.021,'bathTile','end')
 for(let i=0;i<beds;i++){
   const step=W/beds,c=-X+step*(i+.5),win=Math.min(step-.4,modern?1.82:step*cl(home.win||.575,.31,.84)),base=modern?.478:home.low?.239:.595,top=2.174
   windows.push([c,(base+top)/2,start,win,top-base,0])
   for(let s of [-1,1]){
     box(c+s*(win+step)*.25,H/2,start-.052,(step-win)/2,H+.033,.105,'wall','north')
     box(c+s*(win/2-.036),(base+top)/2,start+.016,.069,top-base,.145,'pvc','north')
     box(c+s*(win*.25),(top+base)/2,start+s*.018,win*.5-.038,top-base-.088,.019,'milky','north')
     for(let k of [base+.045,top-.045])box(c,k,start+.007,win,.084,.155,'pvc','north')
   }
   box(c,base/2,start-.052,step,base,.105,'wall','north')
   box(c,(H+top)/2,start-.052,step,H-top,.105,'wall','north')
   box(c,(base+top)/2,start+.042,.063,top-base,.078,'pvc','north')
   box(c-.046,1.308,start+.12,.016,.109,.052,'metal','north')
   box(c,base,start+.046,win+.11,.034,.175,'trim','north')
   box(c,.039,start+.015,step,.081,.03,'pvc','north')
 }
 if(curtain){
   rod(0,2.251,start+.16,.021,W*.71,'x','frame','north')
   for(let s of [-1,1]){
     for(let j=0;j<18;j++){
       const theta=j/17-.5, width=v=>.092+.283*Math.pow(Math.abs(v-1.183),1.31)
       let pts=[.06,.57,1.036,1.18,1.399,1.95,2.218].map(y=>[s*(W*.28+theta*width(y)),y,start+.158+Math.cos(j*1.442)*(.023+.014*Math.abs(y-1.18))])
       tube(pts,.023,'cloth');pieces[pieces.length-1].g=s<0?'curtainLeft':'curtainRight'
     }
     box(s*W*.28,1.171,start+.182,.148,.075,.071,'cloth','north')
   }
 }
 if(modern)box(-X+.104,H/2,start+.226,.222,H,.479,'wall','north')
 if(modern||home.ac){
   box(X-.121,2.01,start+.712,.242,.32,.881,'appliance','east')
   box(X-.245,2.031,start+.712,.029,.24,.857,'pvc','east')
   box(X-.246,1.893,start+.712,.022,.027,.807,'vent','east')
   box(X-.248,1.86,start+.712,.063,.022,.79,'pvc','east')
   box(X-.263,2.039,start+1.023,.01,.008,.026,'led','east')
 }
 for(let [x,z,w,d] of [[0,(unit+start)/2+.25,.536,.526],[X-.79,unit+1.1,.187,.755],[entry,end-.67,.234,.28],[(X+b)/2,wcZ,.245,.435]]){
   box(x,H-.031,z,w+.029,.062,d+.029,'alum','roof')
   box(x,H-.064,z,w,.024,d,'led','roof')
   for(let i of [-1,1])for(let j of [-1,1])lights.push([x+i*w*.343,z+j*d*.31])
 }
 rod(.122,H-.022,unit-.125,.056,.04,'y','pvc','roof')
 for(let z of [start+.852,start+1.015,front-.432]){
   box(-X+.019,.304,z,.038,.126,.076,'pvc','west')
   for(let s of [-1,1])rod(-X+.037,.304+s*.025,z,.016,.008,'x','track','west')
 }
 box(-X+.025,1.317,front-.42,.058,.225,.165,'pvc','west')
 box(-X+.058,1.347,front-.42,.014,.095,.124,'screen','west')
 // The bathroom is opposite the wide window, with the full-height closet beside the entry.
 for(let q of blocks.filter(v=>v.mat==='wall')){
   box(q.x,H/2,q.z,q.w,H,q.d,'wall','divider')
   if(q.z===front)box(q.x,H/2,q.z+.07,q.w,H,.018,'bathTile','divider')
 }
 box(dwc,2.225,front,.73,.296,.137,'wall','divider')
 for(let s of [-1,1])box(dwc+s*.38,1.047,front,.046,2.1,.157,'pvc','divider')
 box(dwc,2.094,front,.82,.049,.168,'pvc','divider')
 box(dwc,.029,front,.734,.057,.149,'pvc','divider')
 box(dwc,1.045,front,.723,2.006,.041,'pvc','paneBath')
 rod(dwc+.262,.959,front-.039,.047,.09,'z','metal','paneBath')
 box(dwc+.19,.957,front-.09,.162,.027,.034,'metal','paneBath')
 rigs.paneBath={move:.758,bath:true}
 if(split)for(let i=0;i<beds;i++)box(-X+W/beds*(i+.5),2.21,rail,.91,.324,.112,'wall','divider')
 box((a+b)/2,H/2,(front+end)/2,b-a,H-.016,end-front,'closet','cabinet')
 box((a+b)/2,1.039,front-.014,b-a-.024,2.026,.026,'mirror','cabinet')
 for(let j=0;j<3;j++)box(a-.009,H/2,front+(end-front)*(j+.5)/3,.021,H-.08,(end-front)/3-.009,'lacquer','cabinet')
 box(b+.005,H/2,(end+front)/2,.018,H,end-front,'bathTile','cabinet')
 box(entry,1.031,end-.032,a+X-.093,2.083,.079,'frontDoor','end')
 box(entry-.313,1.064,end-.093,.077,.31,.061,'metalBlack','end')
 box(entry-.229,1.033,end-.166,.19,.037,.033,'frame','end')
 box(entry,.008,front+.857,X+a,.032,.058,'track')
 // Kitchen run with upper microwave, fold-out worktop and undercounter washer.
 const k=unit,r=front-.279,span=front-unit,scale=span/2.41
 const K=(x,y,z,w,h,d,m)=>box(X-x,y,k+z*scale,w,h,d*scale,m)
 K(.316,1.172,.286,.629,2.344,.57,'closet')
 K(.631,1.227,.286,.041,.975,.567,'frame')
 K(.656,1.227,.286,.026,.93,.52,'wallShade')
 K(.672,1.46,.278,.055,.287,.495,'appliance')
 K(.704,1.456,.233,.015,.226,.368,'screen')
 for(let y of [1.406,1.522])rod(X-.727,y,k+.469*scale,.033,.02,'x','pvc')
 K(.68,.789,.297,.05,.044,.52,'track')
 K(.674,1.29,.286,.083,.021,.52,'frame')
 K(.673,1.061,.21,.028,.116,.085,'pvc')
 tube([[X-.705,1.057,k+.21*scale],[X-.715,.899,k+.21*scale],[X-.706,.883,k+.396*scale],[X-.707,1.264,k+.421*scale]],.006,'frame')
 if(modern){
   const from=pieces.length
   K(.942,.731,.28,.646,.025,.425,'lacquer')
   for(let j of [.09,.46]){
    K(1.189,.369,j,.028,.695,.028,'metalBlack')
    rod(X-1.19,.035,k+j*scale,.031,.026,'x','frame')
    rod(X-1.19,.035,k+j*scale,.013,.038,'x','nickel')
   }
   for(let y of [.065,.699])K(1.19,y,.275,.03,.035,.408,'metalBlack')
   for(const piece of pieces.slice(from))piece.g='worktop'
 }
 K(.297,1.919,2.134,.594,.837,.543,'lacquer')
 K(.289,.62,2.134,.571,1.21,.517,'darkMetal')
 for(let [y,h] of [[.455,.864],[1.073,.333]])K(.592,y,2.134,.05,h,.512,'fridge')
 K(.619,1.114,2.289,.009,.106,.078,'tag')
 K(.619,.765,2.282,.009,.117,.091,'tag')
 K(.61,.907,2.134,.016,.019,.494,'frame')
 K(.015,1.202,1.203,.032,.72,1.34,'subTile')
 K(.161,1.946,1.204,.31,.814,1.293,'closet')
 for(let z of [.78,1.201,1.638])K(.326,1.94,z,.035,.793,.423,'lacquer')
 K(.262,1.503,.879,.278,.036,.595,'metalBlack')
 K(.302,.443,1.513,.562,.826,.649,'door')
 for(let j of [1.348,1.67])K(.59,.476,j,.036,.704,.317,'graphite')
 K(.307,.877,.916,.619,.054,.692,'stoneWhite')
 K(.305,.877,1.795,.61,.054,.128,'stoneWhite')
 for(let x of [.072,.559])K(x,.877,1.499,.143,.054,.49,'stoneWhite')
 K(.313,.772,1.498,.391,.06,.484,'steel')
 for(let i of [1.266,1.731])K(.317,.846,i,.397,.127,.023,'metal')
 for(let x of [.143,.494])K(x,.846,1.499,.023,.126,.49,'metal')
 K(.303,.91,.91,.435,.016,.35,'screen')
 for(let x of [.218,.403])ring(X-x,.92,k+.91*scale,.073,.002,'y','track')
 rod(X-.096,1.046,k+1.512*scale,.021,.293,'y','metal')
 K(.19,1.096,1.511,.21,.036,.037,'metal')
 K(.134,1.212,1.53,.216,.017,.53,'steel')
 for(let j=0;j<9;j++)K(.118,1.244,1.281+j*.06,.203,.005,.007,'metal')
 K(.314,.433,.884,.603,.839,.599,'appliance')
 K(.624,.439,.884,.036,.804,.589,'appliance')
 K(.647,.765,.731,.012,.079,.158,'pvc')
 K(.647,.765,1.062,.013,.081,.158,'screen')
 rod(X-.65,.773,k+.892*scale,.041,.03,'x','nickel')
 rod(X-.651,.428,k+.884*scale,.22,.051,'x','metalBlack')
 ring(X-.678,.428,k+.884*scale,.204,.021,'x','alum')
 oval(X-.681,.428,k+.884*scale,.038,.35,.35,'screen')
 ring(X-.705,.428,k+.884*scale,.148,.009,'x','darkMetal')
 K(.65,.63,1.109,.018,.142,.084,'tag')
 // Sanitary fittings, mirror doors, square slate tiles, hose and shower rail.
 box(X-.109,1.707,wcZ,.199,.82,1.215,'appliance','east')
 for(let i of [-1,1])box(X-.225,1.711,wcZ+i*.301,.038,.821,.591,'mirror','east')
 box(X-.103,.639,wcZ,.186,.437,.403,'ceramic')
 box(X-.102,.864,wcZ,.204,.039,.418,'ceramic')
 oval(X-.319,.235,wcZ,.564,.469,.385,'ceramic')
 box(X-.176,.219,wcZ,.26,.396,.364,'ceramic')
 oval(X-.408,.422,wcZ,.453,.074,.371,'ceramic')
 ring(X-.395,.406,wcZ,.204,.017,'y','pvc',.853)
 box(b+.157,.39,wcZ,.197,.773,.291,'ceramic')
 pieces.push({kind:'basin',x:b+.205,y:.824,z:wcZ,w:.38,h:.3,d:.58,m:'ceramic',g:''})
 rod(b+.075,.894,wcZ,.022,.182,'y','metal')
 box(b+.149,.961,wcZ,.162,.03,.043,'metal')
 rod(b+.15,1.611,wcZ+.198,.012,1.143,'y','metal')
 tube([[b+.166,1.009,wcZ+.179],[b+.256,.389,wcZ+.367],[b+.213,.479,wcZ+.54],[b+.157,1.747,wcZ+.212]],.009,'metal')
 rod(b+.153,1.855,wcZ+.19,.019,.247,'y','metal')
 oval(b+.181,1.991,wcZ+.192,.064,.109,.091,'metal')
 box(b+.165,1.438,end-.15,.278,.035,.258,'steel')
 box(X-.635,.977,end-.034,.178,.135,.077,'metal')
 box(X-.623,.91,end-.091,.149,.023,.12,'steel')
 box(b+.52,.003,end-.19,.144,.008,.144,'vent')
 return {pieces,rigs,windows,lights}
}
