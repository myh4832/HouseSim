// Origin at the partition rail. In the listing's view #3 the windows are at -X.
export const X=1.421,H=2.335,Z0=-2.96,Z1=3.19,Z2=4.60, SKY=2048
export const portals=[[-X,1.206,1.513,0,2.012,2.00],[-X,1.696,-1.49,0,1.057,1.58],[.021,1.696,Z0,1.39,1.057,0]]
export const lamps=[
 [-.92,.51],[-.60,.51],[.96,.51],[-.94,1.74],[-.60,1.74],[.92,1.74],[.92,2.16],[.92,2.68],
 [-.88,-.45],[-.55,-.45],[.87,-.45],[-.87,-2.38],[-.54,-2.38],[.85,-2.38],
 [.77,3.63],[-.69,3.85]
]
export function create(){
 const pieces=[],rigs={}
 function add(kind,x,y,z,w,h,d,m,g='',more={}){
   pieces.push({kind,x,y,z,w,h,d,m,g,...more})
 }
 const b=(...args)=>add('b',...args)
 const plane=(x,y,z,w,h,orient,m,g='',props={})=>add('p',x,y,z,w,h,0,m,g,{orient,...props})
 const rod=(x,y,z,r,l,axis,m,g='',rt=1)=>add('c',x,y,z,r,l,r,m,g,{axis,rt})
 const ring=(x,y,z,r,t,axis,m,g='',sq=1)=>add('r',x,y,z,r,t,r,m,g,{axis,sq})
 const orb=(x,y,z,w,h,d,m,g='')=>add('o',x,y,z,w,h,d,m,g)
 const tube=(pts,r,m,g='')=>add('t',0,0,0,r,0,0,m,g,{pts})
 const B=(l,r,yl,yr,a,c,m,g,extra={})=>b((l+r)/2,(yl+yr)/2,(a+c)/2,r-l,yr-yl,c-a,m,g,extra)
 // Continuous floor, thresholds, wall returns and alcoves
 B(-X,X,-.115,0,Z0,Z1,'oak','slab')
 B(.214,.75,-.115,0,Z1,4.135,'oak','slab')
 B(.75,X,-.12,-.023,Z1,4.135,'stone','slab')
 B(-X-.035,.129,-.125,-.014,3.284,Z2+.03,'slate','slab')
 B(.105,.215,-.111,.012,3.367,4.098,'darkMetal','slab')
 B(.214,X,-.12,0,4.13,Z2,'stone','slab')
 B(-X-.1,X+.1,H,H+.096,Z0-.1,Z2+.1,'ceil','roof')
 // TV wall with return into bath
 B(-X,.215,0,H,Z1,3.298,'wall','divider')
 B(-X,.109,-.025,2.26,3.295,3.304,'tile','divider')
 B(.106,.215,-.023,H,4.095,Z2,'tile','divider')
 B(.106,.215,-.023,H,3.295,3.368,'tile','divider')
 B(.106,.215,2.09,H,3.36,4.11,'wall','divider')
 B(-X,.112,-.02,H,Z2,Z2+.12,'tile','end')
 B(.112,X,-.02,H,Z2,Z2+.12,'wall','end')
 B(-X-.12,-X,-.022,H,Z1,Z2+.12,'tile','west')
 B(X,X+.12,0,H,Z0-.12,3.22,'wall','east')
 B(X,X+.12,0,H,4.115,Z2+.12,'wall','east')
 B(X,X+.12,2.084,H,3.22,4.115,'wall','east')
 // Three true openings in the envelope
 let zl=Z0
 for(const k of [1,0]){
  const [x,y,z,w,h,d]=portals[k],l=z-d/2,r=z+d/2
  B(x-.12,x,0,H,zl,l,'wall','west')
  B(x-.12,x,0,y-h/2,l,r,'wall','west')
  B(x-.12,x,y+h/2,H,l,r,'wall','west')
  zl=r
 }
 B(-X-.12,-X,0,H,zl,Z1,'wall','west')
 B(-X-.12,X+.12,0,1.1675,Z0-.12,Z0,'wall','north')
 B(-X-.12,X+.12,2.2245,H,Z0-.12,Z0,'wall','north')
 B(-X-.12,-.674,1.1675,2.2245,Z0-.12,Z0,'wall','north')
 B(.716,X+.12,1.1675,2.2245,Z0-.12,Z0,'wall','north')
 for(const [ix,[x,y,z,w,h,d]] of portals.entries()){
  let back=ix===2,W=back?w:d,left=-W/2,right=W/2,lo=-h/2,hi=h/2,g=back?'north':'west'
  function f(u,v,dep,du,dv,dd,mat,tag=g){
   if(back)b(x+u,y+v,z+dep,du,dv,dd,mat,tag)
   else b(x+dep,y+v,z-u,dd,dv,du,mat,tag)
  }
  for(const sign of [-1,1]){
   f(0,sign*(hi-.031),-.063,W+.02,.066,.14,'pvc')
   f(sign*(right-.029),0,-.063,.059,h,.141,'pvc')
   f(0,sign*(hi-.066),-.084,W-.12,.01,.083,'track')
   f(0,sign*(hi-.056),-.026,W-.1,.011,.022,'pvc')
  }
  f(0,lo-.007,.008,W+.022,.023,.042,'pvc')
  const gap=ix===0?.24:0
  for(const side of [-1,1]){
   const mid=side*(W/4-.018)+(side<0?gap:0), u=W/4-.022,v=hi-.053,dep=side>0?-.043:-.105
   for(const s of [-1,1]){
    f(mid+u*s,0,dep,.057,h-.087,.053,'pvc')
    f(mid,s*(v-.024),dep,u*2,.049,.052,'pvc')
    f(mid+(u-.029)*s,0,dep,.008,h-.19,.019,'gasket')
    f(mid,s*(v-.049),dep,u*2-.04,.005,.03,'gasket')
   }
   const frost=ix===0||side>0
   plane(back?x+mid:x+dep,y,back?z+dep:z-mid,2*u-.04,2*v-.08,back?'z':'x',frost?'frost':'glass',g)
   if(side>0){
    f(mid-u-.009,.037,dep+.031,.019,.164,.034,'metal')
    f(mid-u-.009,.05,dep+.053,.023,.09,.024,'trim')
   }
  }
  if(!back){
   f(0,hi+.045,.115,W+.32,.044,.269,'pvc')
   f(0,hi+.022,.066,W+.237,.011,.129,'strip')
   f(0,hi+.006,.242,W+.35,.066,.031,'pvc')
   f(0,hi-.022,.247,W+.304,.01,.019,'track')
  }else{
   f(0,hi+.015,.041,W+.38,.035,.113,'pvc')
   f(0,hi-.005,.064,W+.35,.011,.032,'track')
  }
 }
 // Sky and view planes sit well beyond the glazing
 plane(.05,1.52,-10.9,13,16,'z','city','view')
 plane(-10.52,1.41,-.25,23,27,'x','mountain','view')
 // base trim
 for(let [x,z,w,d,g] of [[-X+.009,.11,.018,6.15,'west'],[X-.009,.123,.018,6.136,'east'],[0,Z0+.01,2*X,.02,'north'],[-.6,Z1-.009,1.634,.018,'divider']]){
  b(x,.039,z,w,.078,d,'trim',g)
 }
 // ceiling LEDs, smoke detectors, HVAC and outlet
 for(let [x,z] of lamps){
  rod(x,H-.005,z,.054,.014,'y','nickel','roof')
  rod(x,H-.014,z,.041,.007,'y','led','roof')
 }
 for(const [x,z,r] of [[0,-1.74,.065],[.13,-.61,.017],[-.13,1.99,.061],[.02,.76,.02],[-.96,-2.59,.045],[-.99,3.63,.094]]){
  rod(x,H-.011,z,r,.021,'y','pvc','roof')
  ring(x,H-.026,z,r*.75,.004,'y','track','roof')
  rod(x,H-.027,z,r*.69,.013,'y','trim','roof')
 }
 b(-.013,H-.012,1.875,1.07,.038,.45,'pvc','roof')
 b(-.013,H-.036,1.883,.913,.011,.325,'gasket','roof')
 b(-.013,H-.045,1.917,.888,.017,.241,'trim','roof')
 for(let i=0;i<5;i++)b(-.013,H-.054,1.762+i*.015,.853,.009,.006,'nickel','roof')
 // Top and bottom tracks. Four stacked, translucent partition leaves.
 b(0,H-.059,0,2*X,.118,.146,'frame','track')
 b(0,.009,0,2*X,.018,.116,'frame','rail')
 for(let s of [-1,1]){
   b(s*(X-.029),1.149,0,.058,2.288,.134,'frame','jamb')
   b(0,.020,s*.031,X*2,.006,.004,'track','rail')
   for(let i=0;i<2;i++){
    let tag='pane'+(s===-1?'L':'R')+i,c=s*1.031,z=i===0?-.027:.027,ww=.705
    rigs[tag]={move:i?-s*.69:0}
    b(c,1.114,z,ww-.058,2.114,.016,'smoke',tag)
    for(let k of [-1,1]){
     b(c+k*(ww/2-.017),1.119,z,.034,2.196,.043,'frame',tag)
     b(c,1.119+k*1.064,z,ww,.068,.042,'frame',tag)
    }
    if(i)for(let k of [-1,1]){
     b(c-s*.056-s*.257,1.05,z+k*.037,.022,.23,.024,'metalBlack',tag)
    }
   }
 }
 // Modular open wardrobe, four bays, chrome poles, white shelves.
 const ends=[-2.897,-2.177,-1.46,-.731,-.048]
 for(const [i,z] of ends.entries()){
   b(1.126,1.13,z,.041,2.185,.037,'alum')
   b(1.109,1.14,z,.007,2.138,.006,'track')
   b(1.182,.073,z,.436,.021,.037,'alum')
   b(1.182,2.178,z,.437,.028,.035,'alum')
   if(i>0){
    let z0=ends[i-1],mid=(z+z0)/2,len=z-z0
    for(let y of [.084,2.207])b(1.193,y,mid,.441,.029,len-.005,'closet')
    rod(1.124,2.152,mid,.013,len-.022,'z','alum')
    if(i!==3){
     b(1.199,1.095,mid,.387,.022,len-.034,'closet')
     rod(1.119,1.064,mid,.012,len-.022,'z','alum')
     for(let k of [-1,1])b(1.207,1.077,mid+k*(len/2-.029),.376,.013,.018,'nickel')
    }
   }
 }
 const drawerStart=pieces.length
 b(1.18,.384,-1.094,.427,.556,.667,'closet')
 b(.953,.376,-1.094,.044,.546,.658,'track')
 for(let k=0;k<3;k++)b(.921,.193+k*.178,-1.094,.037,.16,.652,'closet')
 b(1.157,.665,-1.094,.521,.029,.675,'closet')
 for(const piece of pieces.slice(drawerStart))piece.g="oldDrawer"
 // Accessories
 function outlet(x,y,z,side,type='socket'){
  const start=pieces.length
  const f=(off,d,yy,w,h,col)=>side===0?b(x+off,yy,z,w,h,d,col):b(x,yy,z+off,d,h,w,col)
  b(x,y,z,side===0?.018:.089,.139,side===0?.089:.018,'pvc')
  let dir=side===0?'x':'z'
  for(let s of [-1,1]){
   let yy=y+s*.029
   if(type==='socket'){
    rod(x+(side===0?.009:0),yy,z+(side?.01*side:0),.021,.008,dir,'wallShade')
    for(let n of [-1,1])rod(x+(side===0?.015:.008*n),yy,z+(side?.016*side:.008*n),.0038,.004,dir,'metalBlack')
   }else f(.011*side||.012,.006,yy,.066,.053,'trim')
  }
  for(let i=start;i<pieces.length;i++)pieces[i].g=side===0?'west':side===1?'north':'divider'
 }
 outlet(-X+.011,1.07,-.388,0,'switch')
 for(let z of [-1.467,-1.635,-.307])outlet(-X+.011,.298,z,0)
 for(let x of [-.074,.074])outlet(x,.286,Z0+.009,1)
 // TV, slim wall controls and loose cords as in photos #1 and #7
 b(-.788,1.073,3.129,1.012,.575,.086,'metalBlack','tv')
 b(-.788,1.073,3.081,.992,.552,.011,'screen','tv')
 b(-.788,.777,3.124,.074,.02,.022,'frame','tv')
 b(-.092,1.513,3.159,.21,.143,.041,'metalBlack','tv')
 b(-.086,1.515,3.136,.16,.103,.009,'screen','tv')
 b(-.032,1.51,3.128,.006,.006,.005,'led','tv')
 b(-.092,1.242,3.159,.123,.126,.036,'trim','tv')
 b(-.092,1.267,3.138,.082,.039,.011,'track','tv')
 outlet(.092,1.237,3.167,-1,'switch')
 outlet(-.715,.295,3.17,-1)
 b(-.833,.037,3.031,.241,.066,.109,'metalBlack','tv')
 for(let s of [-1,1]){
  tube([[-.79+.32*s,.79,3.115],[-.79+.305*s,.56,3.098],[-.72+.27*s,.23,3.04],[-.8+.075*s,.053,3.02]],.005,'frame','tv')
  rod(-.868+.04*s,.15,3.012,.009,.199,'y','metalBlack','tv')
 }
 tube([[-.714,.286,3.147],[-.592,.105,3.057],[-.703,.02,3.108],[-.944,.04,3.02]],.007,'metalBlack','tv')
 // Fridge column and microwave
 for(let z of [.081,.685])b(1.082,H/2,z,.655,H,.025,'lacquer')
 for(let y of [.017,1.515,1.965])b(1.089,y,.382,.66,.031,.599,'lacquer')
 b(1.082,2.154,.382,.647,.355,.566,'lacquer')
 b(1.138,.775,.381,.523,1.473,.529,'appliance')
 for(let [y,h] of [[.497,.931],[1.23,.496]]){
  b(.857,y,.384,.064,h,.528,'appliance')
  b(.823,y+h*.5-.011,.384,.006,.02,.521,'trim')
 }
 b(.823,1.41,.539,.003,.019,.125,'nickel')
 b(.82,1.34,.568,.003,.087,.063,'tag')
 b(.821,.814,.563,.004,.19,.11,'tag')
 b(1.112,1.718,.39,.417,.31,.518,'metalBlack')
 b(.87,1.716,.352,.022,.235,.39,'screen')
 b(.893,1.713,.39,.032,.273,.509,'screen')
 b(.87,1.709,.56,.027,.246,.037,'alum')
 b(.912,1.539,.207,.186,.042,.137,'pvc')
 tube([[1.08,1.753,.629],[.814,1.701,.659],[.86,1.563,.47],[.877,1.556,.264]],.009,'trim')
 // Counter and cabinets. Cut through the worktop for the recessed sink.
 B(.818,X,.095,.855,1.337,2.629,'lacquer')
 B(.851,X,.006,.101,1.354,2.627,'wallShade')
 for(let [l,r] of [[1.351,1.812],[1.818,2.254],[2.26,2.61]]){
  b(.807,l<2?.471:.387,(l+r)/2,.032,l<2?.737:.566,r-l,'lacquer')
 }
 b(.805,.762,2.435,.031,.147,.349,'lacquer')
 b(.832,.681,2.433,.063,.011,.324,'gasket')
 b(.824,.652,2.427,.04,.051,.33,'wallShade')
 b(1.105,.45,2.632,.619,.899,.025,'lacquer')
 B(.79,X,.854,.903,.697,1.674,'granite')
 B(.79,X,.854,.903,2.293,2.647,'granite')
 B(.79,.922,.854,.903,1.674,2.293,'granite')
 B(1.295,X,.854,.903,1.674,2.293,'granite')
 B(X-.031,X,.897,.952,.693,2.647,'granite')
 B(X-.018,X,.942,1.547,.694,2.644,'tile')
 b(1.268,1.92,1.669,.301,.791,1.936,'wallShade')
 for(let [z,sz] of [[1.006,.589],[1.533,.45],[1.979,.432],[2.42,.436]])b(1.104,1.922,z,.031,.785,sz,'lacquer')
 b(1.233,1.509,1.016,.341,.042,.54,'nickel')
 b(1.225,1.488,1.016,.23,.015,.432,'vent')
 b(X-.027,1.219,2.494,.022,.138,.081,'trim')
 for(let y of [1.185,1.25])rod(X-.04,y,2.494,.022,.013,'x','nickel')
 for(let i=0;i<4;i++)b(1.383,1.405,1.94+i*.09,.049,.061,.018,'alum')
 // Sink, taps and cooktop
 b(1.101,.738,1.984,.392,.032,.62,'steel')
 for(let i of [-1,1]){
  b(1.109+i*.185,.83,1.984,.012,.151,.614,'steel')
  b(1.108,.83,1.983+i*.301,.377,.145,.014,'steel')
  b(1.107+i*.188,.903,1.984,.034,.011,.643,'metal')
  b(1.109,.903,1.983+i*.307,.409,.011,.029,'metal')
 }
 b(1.072,.911,2.487,.144,.014,.061,'pvc')
 for(let i=0;i<5;i++)b(1.035+i*.017,.919,2.484,.009,.003,.037,'gasket')
 rod(1.13,.757,1.982,.044,.012,'y','metalBlack')
 rod(1.331,1.009,2.149,.026,.216,'y','metal')
 tube([[1.331,1.067,2.149],[1.327,1.083,2.123],[1.283,1.094,2.091],[1.166,1.092,1.99],[1.147,1.061,1.98]],.018,'metal')
 rod(1.147,1.062,1.98,.024,.042,'y','steel')
 b(1.306,1.122,2.137,.102,.012,.032,'metal')
 b(1.085,.913,1.002,.465,.018,.315,'screen')
 for(let x of [.985,1.189])ring(x,.923,1.004,.089,.0018,'y','track')
 // Front-loading washing machine
 b(1.112,.433,1.017,.556,.839,.614,'appliance')
 b(.814,.437,1.017,.04,.824,.612,'appliance')
 b(.789,.794,.842,.016,.079,.144,'pvc')
 b(.792,.785,1.196,.012,.073,.131,'screen')
 rod(.778,.789,1.009,.043,.053,'x','metal')
 rod(.75,.789,1.009,.037,.012,'x','pvc')
 rod(.788,.438,1.017,.232,.034,'x','nickel')
 rod(.765,.438,1.017,.22,.032,'x','metalBlack')
 ring(.743,.438,1.017,.209,.015,'x','frame')
 orb(.756,.438,1.017,.063,.372,.372,'screen')
 ring(.731,.438,1.017,.162,.007,'x','gasket')
 for(let j=0;j<4;j++){
   b(.787,.747+j*.022,.951,.006,.008,.032,'gasket')
   b(.786,.746+j*.022,1.076,.006,.008,.024,'gasket')
   b(.783,.729,1.138+j*.034,.008,.009,.027,'gasket')
 }
 b(.787,.81,.825,.009,.008,.067,'gasket')
 b(.786,.773,.821,.008,.005,.087,'tag')
 b(.786,.747,1.2,.008,.021,.072,'darkMetal')
 b(.789,.163,.786,.015,.144,.09,'tag')
 b(.791,.12,1.235,.016,.043,.092,'tag')
 // Entry, sill, shoe unit. The return behind the TV is not photographed directly.
 b(.75,.002,3.66,.058,.017,.944,'metalBlack')
 b(1.081,.004,3.188,.673,.012,.047,'metalBlack')
 b(1.411,1.023,3.663,.059,2.12,.905,'door','east')
 for(const z of [3.225,4.102])b(1.379,1.042,z,.095,2.136,.052,'frame','east')
 b(1.378,2.077,3.667,.086,.061,.914,'frame','east')
 b(1.346,1.044,4.012,.069,.301,.07,'frame','east')
 b(1.29,1.063,3.963,.051,.033,.175,'alum','east')
 b(1.329,1.982,3.422,.091,.078,.228,'nickel','east')
 B(.215,X,.076,H,4.176,Z2,'closet','end')
 for(let u=0;u<3;u++)b(.42+u*.392,1.161,4.168,.381,2.153,.038,u==1?'mirror':'lacquer','end')
 for(let z of [3.349,4.106])b(.155,1.043,z,.14,2.112,.052,'track','divider')
 b(.151,2.075,3.728,.149,.063,.81,'track','divider')
 // tiled wet room. Fixture sequence from the doorway in listing photo 9.
 B(-X,.105,2.245,2.325,3.298,Z2,'ceil','roof')
 rod(-.699,2.239,3.816,.057,.017,'y','led','roof')
 rod(-1.125,2.235,4.107,.109,.023,'y','trim','roof')
 ring(-1.125,2.222,4.107,.083,.006,'y','track','roof')
 B(-X,-1.002,0,2.238,4.497,Z2,'tile','end')
 B(-1.01,-.75,0,2.238,4.43,Z2,'tile','end')
 b(-.344,1.746,4.496,1.004,.823,.202,'wallShade','end')
 b(-.60,1.741,4.384,.473,.81,.026,'mirror','end')
 b(-.106,1.745,4.521,.468,.81,.073,'tile','end')
 for(let y of [1.329,1.682,2.144])b(-.087,y,4.41,.471,.029,.223,'trim','end')
 rod(-.09,1.731,4.297,.007,.455,'x','metal','end')
 b(-.346,1.319,4.433,1.017,.011,.063,'strip','end')
 b(-.355,1.057,4.537,.977,.031,.12,'metalBlack','end')
 // Wall-hung china washbasin and faucet
 add('basin',-.173,.799,4.347,.517,.451,.451,'ceramic')
 rod(-.172,.854,4.523,.021,.144,'y','metal')
 b(-.172,.896,4.474,.033,.029,.121,'metal')
 b(-.172,.929,4.482,.023,.013,.12,'metal')
 rod(-.172,.653,4.344,.021,.009,'y','nickel')
 b(-.174,.782,4.543,.34,.042,.099,'ceramic')
 rod(-.172,.803,4.524,.033,.009,'y','steel')
 rod(-.172,.915,4.525,.019,.021,'y','metal')
 rod(-.172,.876,4.421,.016,.019,'y','steel')
 b(-.173,.538,4.518,.182,.173,.102,'ceramic')
 b(-.816,1.051,4.445,.027,.12,.099,'nickel')
 rod(-.87,1.04,4.39,.055,.126,'x','metal')
 // one-piece toilet
 orb(-.621,.176,4.322,.344,.41,.447,'ceramic')
 rod(-.621,.106,4.29,.158,.236,'y','ceramic')
 orb(-.621,.047,4.3,.342,.107,.438,'ceramic')
 orb(-.621,.246,4.256,.396,.26,.56,'ceramic')
 orb(-.621,.296,4.212,.385,.251,.569,'ceramic')
 orb(-.621,.412,4.164,.29,.035,.394,'washShadow')
 ring(-.621,.415,4.177,.164,.031,'y','ceramic','',1.34)
 orb(-.621,.599,4.434,.374,.472,.045,'ceramic')
 b(-.61,.467,4.472,.212,.023,.083,'pvc')
 b(-.62,.407,4.455,.344,.096,.128,'ceramic')
 ring(-.621,.414,4.177,.141,.015,'y','ceramic','',1.34)
 b(-.335,-.009,4.094,.133,.012,.133,'vent')
 // Shower assembly
 rod(-1.192,1.529,4.394,.013,1.189,'y','metal')
 tube([[-1.192,2.053,4.394],[-1.192,2.106,4.379],[-1.192,2.124,4.295],[-1.192,2.124,4.025],[-1.192,2.08,3.991]],.012,'metal')
 rod(-1.192,2.097,3.995,.025,.046,'y','nickel')
 b(-1.192,2.066,3.991,.209,.031,.192,'metal')
 b(-1.192,2.049,3.991,.188,.009,.176,'vent')
 b(-1.188,.98,4.403,.331,.093,.165,'pvc')
 b(-1.188,1.031,4.403,.335,.015,.171,'metal')
 tube([[-1.19,.95,4.345],[-1.168,.471,4.314],[-1.042,.383,4.309],[-1.021,.57,4.287],[-1.091,1.58,4.315]],.008,'nickel')
 rod(-1.091,1.662,4.315,.017,.202,'y','metal')
 orb(-1.091,1.779,4.319,.084,.108,.045,'metal')
 return {pieces,rigs}
}
// Allocate an independent light map patch per box face, in three.js BoxGeometry order.
export function pack(pieces){
 let a=[]
 const dirs=[[1,0,0],[0,1,0],[0,0,1]]
 for(const [id,b] of pieces.entries()){
  let {x,y,z,w,h,d,m,g}=b
  if(b.kind!=='b'||g.startsWith('pane')||m==='strip'||Math.max(w,h,d)<.094)continue
  b.uv=[]
  for(let i=0;i<6;i++){
   let k=i>>1,s=(i%2)?-1:1
   const sizes=[w,h,d],normal=dirs[k].map(v=>s*v)
   let u=k===0?[0,0,-s*d]:[k===1?w:s*w,0,0], v=k===1?[0,0,s*d]:[0,-h,0]
   const center=[x,y,z].map((v,i)=>v+normal[i]*sizes[k]/2)
   const unit=.020
   let tw=Math.max(2,Math.ceil(Math.hypot(...u)/unit)+1),th=Math.max(2,Math.ceil(Math.hypot(...v)/unit)+1)
   const q={id,i,tw,th,center,u,v,normal}
   a.push(q);b.uv.push(q)
  }
 }
 let x=0,y=0,h=0
 for(let q of a.sort((l,r)=>r.th-l.th)){
  if(x+q.tw+4>=SKY){y+=h;x=h=0}
  q.x=x+2;q.y=y+2;x+=q.tw+4;h=Math.max(h,q.th+4)
 }
 let height=Math.ceil((y+h)/8)*8
 return {list:a,width:SKY,height}
}
