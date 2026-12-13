// 35B. Floor-plan coordinates use metres; z runs from the bay to the entrance.
// Dimensions were inferred from the proportions between printed wall centrelines.
const X=1.98,H=2.393,start=-3.675,end=6.46,rail=0
const a=-.77,b=1.345
export function doryong(data){
 const D=end-start,mid=(start+end)/2,blocks=[],reserves=[]
 const box=(x0,x1,z0,z1,mat='wall')=>blocks.push({x:(x0+x1)/2,z:(z0+z1)/2,w:x1-x0,d:z1-z0,mat})
 box(-X,a,-2.8,-1.541,'utility')
 box(-X,-.772,-.514,0,'utility')
 box(-.82,-.744,-1.56,-1.43)
 box(-.82,-.744,-.569,-.49)
 box(-X,a-.06,-3.675,-2.8,'void')
 box(b,X,-3.675,-2.795,'void')
 box(-.79,.327,-.07,.07)
 box(1.324,X,-.07,.07)
 box(1.385,X,.02,5.409,'closet')
 box(1.544,X,5.41,end,'closet')
 box(-X,.092,1.973,2.541,'island')
 box(-X,-1.36,2.54,3.499,'kitchen')
 box(-X,.237,3.476,4.065,'kitchen')
 box(-X,.272,4.066,4.164)
 box(.183,.267,4.107,4.651)
 box(.183,.267,5.401,end)
 box(-.677,.19,5.373,5.441)
 box(-.664,-.591,5.441,end)
 box(-X,-1.44,4.16,5.415,'shaft')
 box(-1.464,-1.343,5.351,5.431)
 box(-.51,.123,4.16,4.615,'basin')
 box(-1.335,-.91,4.2,4.838,'wc')
 box(-1.96,-1.413,-.002,.564,'closet')
 const reserve=(x,z,w,d)=>reserves.push({x,z,w,d})
 reserve(.838,0,1.023,.749);reserve(.818,1.992,.861,.546)
 reserve(-.596,-.989,.353,.942)
 const marks=[[.88,5.98],[.875,5.017],[-.185,5.014],[-1.058,5.242],[-1.012,5.937],[.763,3.07],[-.68,3.023],[.806,1],[.797,.29],[.821,-.47],[.29,-1.516],[-.439,-.942]].map(([x,z])=>({x,z}))
 const zones=[
 {x1:a+.042,x2:X-.042,z1:-2.752,z2:-.107,type:'침실'},
 {x1:-X+.04,x2:1.34,z1:.104,z2:1.922,type:'거실'},
 {x1:.131,x2:1.332,z1:1.92,z2:3.373,type:'거실'}
 ]
 const coords=[
 ['거실',.76,2.74,.107,-.155,1.369],
 ['주방',1.082,2.998,1.531,-.214,1.404],
 ['침실',1.068,-.314,.42,-.127,1.368],
 ['창가',.554,-2.631,-2.99,-.169,1.37],
 ['현관',.942,6.15,.01,-.16,1.416],
 ['욕실',.058,5.158,1.003,-.283,1.335],
 ['샤워실',-.982,5.545,2.049,-.218,1.397],
 ['붙박이장',-.986,1.161,-1.636,-.118,1.387],
 ['수납실',.257,-1.018,1.573,-.17,1.384],
 ['아일랜드',-1.21,1.173,-2.495,-.186,1.365]]
 const poses=coords.map(([label,x,z,yaw,pitch,h],i)=>({id:i+1,label,x,z,yaw,pitch,h}))
 const inside=(x,z,pad)=>{
    if(z>=-2.79)return true
    const t=(-2.79-z)/.885
    return x>=a+.336*t+pad*1.07&&x<=b-1.779*t-pad*2.25
 }
 return {...data,doryong:true,W:X*2,X,D,start,end,mid,front:4.112,rail,unit:1.962,a,b,entry:.902,dwc:.21,ceiling:H,split:true,beds:1,heim:false,modern:false,generic:false,initial:1,poses,stations:[1,3,4,2,8,9,5,6,7,10],blocks,reserves,zones,marks,inside,
  portals:[{x:.451,z:-3.235}],tint:[.873,.806,.703],overhead:[{x:.43,z:-1.32,w:.504,d:.564,y:2.247},{x:0,z:.89,w:.576,d:.464,y:2.249},{x:-.88,z:1.675,w:1.025,d:.094,y:1.847}]}
}
export function makeDoryong(){
 const pieces=[],rigs={},lights=[]
 const push=(kind,x,y,z,w,h,d,m,g='',extra={})=>pieces.push({kind,x,y,z,w,h,d,m,g,...extra})
 const B=(x,y,z,w,h,d,m,g='',yaw=0)=>push('b',x,y,z,w,h,d,m,g,{yaw})
 const R=(x0,x1,z0,z1,lo,hi,m,g='')=>B((x1+x0)/2,(lo+hi)/2,(z1+z0)/2,x1-x0,hi-lo,z1-z0,m,g)
 const disk=(x,y,z,r,l,axis,m,g='')=>push('c',x,y,z,r,l,r,m,g,{axis,rt:1})
 const ball=(x,y,z,w,h,d,m)=>push('o',x,y,z,w,h,d,m)
 const pipe=(pts,w,m)=>push('t',0,0,0,w,0,0,m,'',{pts})
 const strip=(x,y,z,w,h,d,g='roof')=>{B(x,y,z,w,h,d,'led',g);lights.push([x,z])}
 // Timber flooring, wet areas, and the asymmetric bay in front of the bedroom.
 R(a,X,-2.792,0,-.096,0,'oak','slab')
 R(-X,a,-2.795,0,-.096,-.006,'marble','slab')
 R(-X,X,0,4.118,-.096,0,'oak','slab')
 R(.228,X,4.118,5.427,-.096,0,'oak','slab')
 R(.228,X,5.427,end,-.096,-.007,'marble','slab')
 R(-X,.228,4.118,end,-.096,-.01,'wet','slab')
 const tri=[a,0,-2.79,-.434,0,start,b,0,-2.79]
 for(let y of [0,H])push('tri',0,y,0,1,1,1,y?'ceil':'oak',y?'roof':'slab',{tri})
 R(-X-.095,X+.095,-2.8,end+.1,H,H+.101,'ceil','roof')
 R(X,X+.10,-2.794,end+.08,0,H,'wall','east')
 R(-X-.10,-X,-2.794,end+.08,0,H,'wall','west')
 R(-X,X,end,end+.1,0,H,'wall','end')
 R(b,X,-2.888,-2.79,0,H,'wall','north')
 R(-X,a,-2.88,-2.79,0,H,'wall','north')
 const angled=(x0,z0,x1,z1)=>{
  const len=Math.hypot(x1-x0,z1-z0),rot=-Math.atan2(z1-z0,x1-x0)
  return (f,y,t,w,h,d,m,g='north')=>{
   const x=(x0+x1)/2+Math.cos(rot)*f+Math.sin(rot)*t,z=(z0+z1)/2-Math.sin(rot)*f+Math.cos(rot)*t
   B(x,y,z,w||len,h,d,m,g,rot)
  }
 }
 angled(a,-2.79,-.434,start)(0,H/2,-.042,0,H,.094,'wall')
 const win=angled(-.434,start,b,-2.79)
 win(0,.08,-.04,0,.16,.113,'wall')
 win(0,2.285,-.04,0,.219,.12,'wall')
 for(let i of [-1,1])win(i*.914,1.165,-.034,.171,2.065,.123,'wall')
 for(let y of [.194,1.125,2.145])win(0,y,.012,1.682,.055,.115,'alum')
 for(let x of [-.817,0,.817])win(x,1.159,.015,.045,2.008,.12,'alum')
 for(let i of [-1,1])for(let y of [.65,1.637]){
   win(i*.41,y,-.025,.79,.961,.012,'windowD')
   for(let j of [-1,1]){
    win(i*.41+j*.386,y,.011,.021,.964,.073,'frame')
    win(i*.41,y+j*.466,.013,.797,.026,.072,'frame')
   }
 }
 win(0,2.185,.071,1.815,.077,.116,'pvc')
 win(0,1.68,.10,1.777,1.014,.017,'roller','roller')
 win(0,1.169,.101,1.787,.017,.026,'trim','roller')
 for(let x of [-.417,.417])win(x,.164,.077,.83,.05,.174,'trim')
 // Interior return with dressing niche and utility closet.
 R(-X,-.771,-.052,.053,0,H,'wall','divider')
 R(-.819,-.746,-2.795,-1.43,0,H,'wall','divider')
 R(-.819,-.746,-.569,0,0,H,'wall','divider')
 R(-.819,-.746,-1.436,-.558,2.094,H,'wall','divider')
 R(-X,-.822,-1.616,-1.547,0,H,'wall','divider')
 R(-X,-.821,-2.8,-1.55,0,H,'closet','utility')
 for(let i=0;i<4;i++)B(-1.394,.28+i*.494,-.26,1.103,.032,.37,'closet','niche')
 for(let x of [-1.876,-.914])B(x,1.137,-.425,.037,2.229,.036,'alum','niche')
 disk(-1.409,1.737,-1.311,.019,1.025,'x','metal','niche')
 // Stacked black-framed translucent partition, fixed left panel and sliding leaf.
 R(1.355,X,-.059,.059,0,H,'wall','divider')
 R(-.811,1.359,-.054,.054,2.156,H,'wall','track')
 B(.277,2.158,0,2.149,.049,.133,'frame','track')
 B(.277,.009,0,2.149,.016,.102,'frame','rail')
 for(let i=0;i<2;i++){
   const x=-.236,z=i?.027:-.025,tag='paneN'+i
   rigs[tag]={move:i?1.033:0}
   B(x,1.078,z,1.038,2.093,.014,'satin',tag)
   for(let q of [-1,1]){
    B(x+q*.517,1.078,z,.031,2.144,.041,'frame',tag)
    B(x,1.077+q*1.05,z,1.06,.041,.047,'frame',tag)
   }
   B(x,.455,z+.015,1.035,.024,.024,'frame',tag)
   B(x-.34,1.079,z+.012,.019,2.077,.03,'frame',tag)
   for(let v of [-.165,.193])B(x+v,.235,z+.013,.019,.434,.028,'frame',tag)
   B(x+.402,1.074,z+.027,.018,2.085,.021,'frame',tag)
 }
 // West-side storage and the full run of built-ins in the living area.
 R(-X,-1.45,.033,.546,0,H,'closet','west')
 for(let z of [.171,.404])B(-1.445,1.172,z,.031,2.318,.228,'lacquer','west')
 R(1.428,X,.061,5.428,.033,H,'closet','east')
 B(1.416,.057,2.723,.043,.083,5.32,'frame','east')
 for(let z of [.113,.693,1.858,2.345,2.968,3.58,4.18,4.775,5.351])B(1.414,1.196,z,.044,2.337,.023,'pvc','east')
 B(1.4,1.451,.401,.021,1.355,.547,'mirrorD','east')
 B(1.317,.778,.403,.233,.034,.546,'lacquer','east')
 for(let i=0;i<3;i++){
  B(1.397,1.984,.891+i*.381,.043,.758,.375,'taupe','east')
  B(1.399,1.501,.891+i*.381,.041,.175,.371,'graphite','east')
  B(1.393,1.458,.891+i*.381,.053,.011,.361,'frame','east')
 }
 B(1.412,1.112,1.272,.029,.59,1.12,'taupe','east')
 B(1.388,.832,1.267,.104,.035,1.14,'granite','east')
 for(let i=0;i<3;i++)for(let j=0;j<3;j++)B(1.403,.223+j*.231,.891+i*.38,.058,.21,.368,'taupe','east')
 for(let [z,size] of [[2.097,.455],[3.89,.569],[4.474,.563],[5.069,.565]]){
    B(1.402,1.202,z,.067,2.233,size,'lacquer','east')
    B(1.365,1.109,z+size*.433,.017,.355,.017,'metal','east')
 }
 B(1.435,1.031,2.663,.041,1.947,.589,'frame','east')
 B(1.386,1.016,2.662,.066,1.823,.556,'appliance','east')
 B(1.349,1.771,2.485,.006,.047,.051,'tag','east')
 B(1.35,.766,2.688,.009,.157,.085,'tag','east')
 B(1.4,2.18,2.665,.064,.391,.567,'closet','east')
 B(1.402,1.546,3.274,.063,.36,.551,'screen','east')
 B(1.349,1.554,3.472,.043,.263,.039,'alum','east')
 for(let y of [.476,2.081])B(1.394,y,3.281,.066,y<1?.74:.556,.561,'lacquer','east')
 B(1.405,1.097,3.28,.051,.479,.552,'wallShade','east')
 // Counter wraps around a clear aisle. The dark stone top is fixed.
 R(-1.945,.071,2.034,2.523,.06,.844,'graphite')
 R(-1.977,.108,1.97,2.543,.845,.884,'pepper')
 for(let i=0;i<4;i++)B(-1.686+.493*i,.44,2.024,.484,.748,.033,'taupe')
 B(-.925,.069,2.11,1.938,.104,.131,'frame')
 R(-X,-1.403,2.54,3.47,.04,.842,'graphite','west')
 R(-X,-1.365,2.539,3.48,.841,.883,'pepper','west')
 R(-X,.229,3.539,4.082,.04,.834,'graphite')
 for(let i=0;i<4;i++)B(-1.699+.54*i,.44,3.526,.532,.739,.029,'taupe')
 R(-X,-1.042,3.477,4.1,.84,.884,'pepper')
 R(-.393,.238,3.477,4.1,.84,.884,'pepper')
 for(let z of [3.518,4.044])B(-.72,.863,z,.665,.041,.09,'pepper')
 R(-1.042,-.389,3.56,4.001,.746,.764,'steel')
 for(let i of [-1,1]){
   B(-.718+i*.315,.817,3.78,.014,.14,.454,'metal')
   B(-.718,.817,3.779+i*.219,.642,.14,.013,'metal')
 }
 pipe([[-.632,.88,4],[-.632,1.134,4],[-.632,1.16,3.925],[-.632,1.16,3.79],[-.632,1.08,3.782]],.019,'metal')
 B(-1.679,.892,3.017,.442,.016,.57,'screen')
 for(let z of [2.875,3.153])push('r',-1.693,.902,z,.11,.002,.11,'track','',{axis:'y',sq:1})
 R(-X,-1.715,2.407,4.047,1.501,H,'closet','west')
 for(let s=0;s<5;s++)B(-1.746+.429*s,1.965,3.872,.422,.82,.37,'lacquer')
 B(-.896,1.508,3.742,2.14,.013,.066,'led')
 B(-1.846,1.511,3.017,.256,.042,.576,'vent','west')
 B(-.854,1.913,2.156,1.284,.086,.076,'frame')
 B(-.854,1.869,2.156,1.227,.01,.059,'led')
 for(let x of [-1.355,-.344])disk(x,2.13,2.154,.006,.405,'y','frame')
 // Entrance, shoe cabinet, switch panel and wet room.
 R(1.557,X,5.434,6.44,0,H,'closet','east')
 for(let z of [5.683,6.192])B(1.539,1.177,z,.03,2.299,.497,'lacquer','east')
 B(.884,1.043,6.443,.872,2.082,.057,'frontDoor','end')
 B(.499,1.032,6.39,.067,.249,.074,'frame','end')
 B(.563,1.037,6.35,.172,.031,.041,'metal','end')
 B(.17,1.406,4.031,.131,.207,.028,'screen')
 R(-X,.24,4.073,4.157,0,H,'wall','divider')
 R(-X,.19,4.157,4.17,0,H,'bathTile','divider')
 R(.184,.264,4.07,4.643,0,H,'wall','divider')
 R(.184,.264,5.412,end,0,H,'wall','divider')
 R(.19,.264,4.626,5.412,2.081,H,'wall','divider')
 R(-X,-1.447,4.124,5.371,0,H,'bathTile','west')
 R(-.679,.187,5.373,5.435,0,H,'bathTile','divider')
 R(-.665,-.589,5.435,end,0,H,'bathTile','divider')
 R(-1.47,-1.343,5.354,5.41,0,H,'bathTile','divider')
 R(-X,.187,6.444,6.46,0,H,'bathTile','end')
 R(-X,-1.96,5.42,end,0,H,'bathTile','west')
 B(-.651,1.08,6.284,.018,2.123,.318,'satin','shower')
 B(-.21,1.475,4.182,.701,.928,.025,'mirrorD')
 R(-.509,.119,4.171,4.58,.683,.805,'ceramic')
 B(-.213,.674,4.38,.551,.17,.364,'lacquer')
 disk(-.194,.884,4.247,.026,.173,'y','steel')
 B(-.194,.951,4.31,.041,.031,.156,'metal')
 ball(-1.137,.275,4.54,.416,.372,.59,'ceramic')
 B(-1.136,.511,4.263,.385,.412,.145,'appliance')
 ball(-1.137,.453,4.57,.409,.043,.526,'trim')
 disk(-1.5,1.46,6.36,.014,1.17,'y','alum')
 disk(-1.482,2.02,6.24,.111,.018,'y','nickel')
 B(-1.484,1.142,6.368,.321,.036,.096,'steel')
 pipe([[-1.582,1.138,6.327],[-1.66,.68,6.245],[-1.379,.536,6.141],[-1.34,1.547,6.26]],.009,'metal')
 for(let i=0;i<2;i++){
    const y=.538+.93*i
    B(-.23,y,5.707,.573,.914,.545,'appliance')
    disk(-.23,y,5.426,.211,.067,'z','graphite')
    disk(-.23,y,5.382,.176,.026,'z','screen')
    B(-.102,y+.353,5.426,.169,.071,.021,'frame')
 }
 for(let z of [-1.43,1.008]){
   B(.334,H-.024,z,.568,.041,.578,'pvc','roof')
   strip(.334,H-.051,z,.515,.017,.525)
   const x=z<0?1.431:1.071
   B(x,H-.009,z,.421,.054,.947,'pvc','roof')
   B(x,H-.044,z,.305,.027,.856,'track','roof')
   B(x,H-.059,z,.228,.02,.815,'trim','roof')
   for(let i=0;i<6;i++)B(x+.12+i*.013,H-.06,z,.004,.013,.783,'nickel','roof')
 }
 for(let [x,z] of [[-.871,1.207],[-.28,3.115],[.916,3.048],[.863,4.626],[.866,5.917],[-.691,4.918],[-1.253,5.94],[-1.21,-.84]]){
    disk(x,H-.021,z,.063,.023,'y','nickel','roof');disk(x,H-.033,z,.054,.006,'y','led','roof')
    lights.push([x,z])
 }
 return {pieces,rigs,lights,windows:[[.413,1.177,-3.148,1.57,1.934,0]]}
}
