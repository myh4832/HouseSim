const decode=s=>String(s??'').replace(/&(?:amp|quot|nbsp|lt|gt|#39|#x27);/gi,m=>({'&amp;':'&','&quot;':'"','&nbsp;':' ','&lt;':'<','&gt;':'>','&#39;':"'",'&#x27;':"'"})[m.toLowerCase()]||' ').replace(/\s+/g,' ').trim()
export function webLink(value,base){
 try{if(!value||typeof value!=='string'||value.length>2100)return ''
 const u=new URL(value,base);return u.protocol==='https:'&&!u.port&&!u.password&&!u.username?u.href:''}catch{return ''}
}
const valid=v=>Number.isFinite(v)&&v>0&&v<2000?Math.round(v*100)/100:0
export function cm(v,unit=''){
 if(typeof v==='object'&&v)return cm(v.value??v.maxValue??v.minValue,v.unitCode||v.unitText||unit)
 let q=String(v??'').trim().replace(/(\d),(\d{3})(?=\D|$)/g,'$1$2').replace(/(\d),(\d)/g,'$1.$2').match(/^(\d+(?:\.\d+)?)\s*(mm|cm|inches|inch|in|밀리미터|센티미터|인치|미터|[m"″])?/i)
 if(!q)return 0
 const u=(q[2]||unit||'cm').toLowerCase()
 return valid(+q[1]*(/^(mm|mmt|밀리미터)$/.test(u)?.1:/^(m|mtr|미터)$/.test(u)?100:/^(inch|inches|inh|in|인치|"|″)$/.test(u)?2.54:1))
}
export function dimensions(text,defaultUnit=''){
 const s=decode(text).replace(/([0-9]),([0-9]{3})(?!\d)/g,'$1$2').replace(/[＊*×✕]/g,'x').replace(/\s+/g,' ').slice(0,3500)
 const cv=(v,u)=>cm(v,u||defaultUnit||(+v>=310?'mm':'cm'))
 const dims={}
 const group=s.match(/(?:^|[^\d.])(?:w|가로|너비|폭)?\s*[:=]?\s*(\d+(?:\.\d+)?)\s*(mm|cm|m\b|in(?:ch)?|인치|["″])?\s*[wW]?\s*x\s*(?:d|깊이|세로)?\s*[:=]?\s*(\d+(?:\.\d+)?)\s*(mm|cm|m\b|in(?:ch)?|인치|["″])?\s*[dD]?\s*x\s*(?:h|높이)?\s*[:=]?\s*(\d+(?:\.\d+)?)\s*(mm|cm|m\b|in(?:ch)?|인치|["″])?/i)
 if(group){
   const u=group[6]||group[4]||group[2]||defaultUnit||(Math.max(+group[1],+group[3],+group[5])>=310?'mm':'cm')
   dims.w=cm(group[1],group[2]||u);dims.d=cm(group[3],group[4]||u);dims.h=cm(group[5],group[6]||u)
   return dims
 }
 const parts=[...s.matchAll(/(?:^|(?<=[\s,/·;:()|x]))(?:가로|너비|폭|넓이|길이|세로|깊이|높이|width|depth|height|[wdh])\s*[:=]?\s*\d+(?:\.\d+)?\s*(?:mm|cm|m\b|in(?:ch)?|인치|["″])?/gi)].map(a=>a[0].trim().match(/(가로|너비|폭|넓이|길이|세로|깊이|높이|width|depth|height|[wdh])\s*[:=]?\s*(\d+(?:\.\d+)?)\s*(mm|cm|m\b|in(?:ch)?|인치|["″])?/i)).filter(Boolean)
 const u=parts.find(p=>p[3])?.[3]||defaultUnit||(parts.some(p=>+p[2]>=310)?'mm':'cm')
 for(const [,k,v,unit] of parts){
  const key=/^(w|width|가로|너비|폭|넓이)$/i.test(k)?'w':/^(d|depth|길이|세로|깊이)$/i.test(k)?'d':'h'
  if(!dims[key])dims[key]=cv(v,unit||u)
 }
 return dims
}
export function kindOf(text){
 const s=text.toLowerCase()
 if(/의자|체어|chair|스툴|ottoman|stool/.test(s))return 'chair'
 if(/책상|데스크|desk|workstation/.test(s))return 'desk'
 if(/협탁|nightstand|bedside/.test(s))return 'side'
 if(/소파|쇼파|sofa|couch/.test(s))return 'sofa'
 if(/침대|베드|매트리스|\bbed\b|mattress/.test(s))return 'single'
 if(/옷장|장롱|옷걸이|행거|wardrobe|armoire/.test(s))return 'closet'
 if(/책장|선반|책꽂이|shelf|bookcase|shelving/.test(s))return 'shelf'
 if(/서랍|수납|캐비닛|drawer|cabinet|chest/.test(s))return 'drawer'
 if(/램프|조명|lamp/.test(s))return 'lamp'
 if(/식탁|dining/.test(s))return 'dining'
 if(/테이블|table/.test(s))return 'table'
 return 'object'
}
export function parseProduct(raw,url){
 let meta={}
 for(const tag of raw.match(/<meta\s[^>]{1,2600}>/gi)||[]){
  const get=key=>decode(tag.match(new RegExp('(?:^|\\s)'+key+'\\s*=\\s*["\\x27]([^"\\x27]+)["\\x27]','i'))?.[1])
  meta[get('property')||get('name')]=get('content')
 }
 let product,glb=''
 const read=o=>{
  if(!o||typeof o!=='object')return
  if(Array.isArray(o)){o.forEach(read);return}
  if(!product&&/^(?:Product|ProductGroup)$/i.test(o['@type']))product=o
  if(/3DModel|MediaObject/i.test(o['@type'])&&/\.glb(?:$|\?)/i.test(o.contentUrl))glb=webLink(o.contentUrl,url)
  for(const k of ['@graph','mainEntity','subjectOf','associatedMedia','hasVariant','encoding','model'])if(o[k])read(o[k])
 }
 for(const match of raw.matchAll(/<script\b[^>]{0,600}application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)){
  try{read(JSON.parse(match[1]))}catch{}
 }
 const p=product||{},name=decode(p.name||meta['og:title']||raw.match(/<title[^>]*>([^<]{1,240})<\/title>/i)?.[1]).slice(0,96)
 if(!name||/접근이 제한|captcha|access denied|forbidden|요청하신 페이지|로그인해주세요|not found|robot check|오류가 발생/i.test(name))throw Error('상품 정보가 공개되어 있지 않아요.')
 const data={}
 for(let [_,key,val] of raw.matchAll(/__measurement-name[^>]*>([^<]+)<\/span>\s*<span[^>]+>([^<]+)/gi))data[decode(key)]=cm(val)
 for(const el of [].concat(p.additionalProperty||[]))if(el?.name)data[decode(el.name)]=cm(el)
 const category=decode(p.category).slice(0,90),kind=kindOf(name+' '+category),brand=decode(p.brand?.name||p.brand||meta['product:brand']||new URL(url).hostname.replace(/^www\./,'')).slice(0,45)
 const fromText=dimensions(name+' '+String(p.description||meta['og:description']||'').slice(0,380).split(/포장|배송|패키지|shipping|packag/i)[0])
 let w=data['폭']||data['너비']||data['가로']||data['지름']||cm(p.width)||fromText.w||0
 let d=data['깊이']||data['세로']||data['길이']||data['지름']||cm(p.depth)||cm(p.length)||fromText.d||0
 let h=data['높이']||data['최대 높이']||data['침대 머리판 높이']||cm(p.height)||fromText.h||0
 if(['desk','dining','table'].includes(kind)&&data['길이']&&data['폭']&&!data['깊이']&&data['길이']>data['폭']){w=data['길이'];d=data['폭']}
 const images=[...[].concat(p.image||[]).map(v=>typeof v==='string'?v:v?.contentUrl||v?.url),meta['og:image']].map(s=>webLink(s,url)).filter(Boolean)
 if(!glb){
  const s=raw.replace(/\\\//g,'/').replace(/\\u002[fF]/g,'/')
  glb=webLink(decode(s.match(/<model-viewer\b[^>]*?\ssrc=["']([^"']+\.glb(?:\?[^"']*)?)/i)?.[1]||s.match(/["'](?:modelUrl|glbUrl|url|src|model|contentUrl)["']\s*:\s*["']([^"']{1,500}\.glb(?:\?[^"']*)?)/i)?.[1]),url)
 }
 const note=data['최대 높이']?'높이 조절 제품은 최대 높이를 사용했어요.':data['매트리스 폭']?'매트리스 대신 프레임 외곽을 기준으로 했어요.':''
 const sizeImage=webLink(raw.match(/"infoTypeNm":"사이즈"[^]{0,550}?"imgUrl":"(https:[^"]+)"/)?.[1],url)
 return {name,brand,category,kind,w,d,h,unit:'cm',sku:decode(p.sku||p.mpn).slice(0,50),url,image:images[0]||'',images:[...new Set(images)].slice(0,8),glb,note,sizeImage}
}
export function parseHits(page){
 const hits=[]
 for(const m of page.matchAll(/"gdsNo"\s*:\s*(\d{2,10})([^]{1,5400}?)(?="gdsNm":)"gdsNm":"((?:\\.|[^"\\])*)"/g)){
  const path=m[2].match(/"imageUrl":"(\/hsimg\/[^"]+)"/)?.[1]
  if(!path)continue
  let name;try{name=decode(JSON.parse('"'+m[3]+'"')).slice(0,88)}catch{continue}
  hits.push({name,url:'https://store.hanssem.com/goods/'+m[1],image:webLink(path,'https://image.hanssem.com'),brand:'한샘몰',kind:kindOf(name)})
  if(hits.length>=20)break
 }
 return hits
}
