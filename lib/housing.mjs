import {naverArticle,isNaver,D,doryongData} from '../public/tour/naver.mjs'
const hostList=['sp.zigbang.com','www.zigbang.com','zigbang.com','apis.zigbang.com','m.zigbang.com','fin.land.naver.com','m.land.naver.com','new.land.naver.com','land.naver.com','naver.me','m.place.naver.com','www.dabangapp.com','dabangapp.com','www.peterpanz.com','peterpanz.com','hogangnono.com','www.hogangnono.com']
export function photoURL(s){
 try{
  const u=new URL(s)
  if(u.protocol!=='https:'||u.username||u.password||u.port||u.href.length>1500)return null
  if(u.hostname==='ic.zigbang.com'&&/^\/ic\/items\/\d+\/[a-z0-9_.-]+$/i.test(u.pathname)){u.search='?w=960';return u.href}
  if(!['landthumb-phinf.pstatic.net', 'landthumb.phinf.naver.net', 'landthumb.phinf.naver.com', 'landthumb.pstatic.net', 'landthumb.phinf.pstatic.net', 'img.dabangapp.com', 'cdn.dabangapp.com', 'img.peterpanz.com', 'image.hogangnono.com'].includes(u.hostname))return null
  return u.href
 }catch{return null}
}
const allow=u=>u.protocol==='https:'&&!u.port&&!u.username&&!u.password&&hostList.includes(u.hostname)
async function page(u,tries=0,short=false){
 if(short&&allow(u)&&isNaver(u)&&naverArticle(u))return {url:u,text:''}
 if(!allow(u)||tries>4)throw Error('지원하는 매물 주소를 입력해 주세요.')
 const res=await fetch(u.href,{redirect:'manual',headers:{Accept:'text/html,application/json'},signal:AbortSignal.timeout(8200)})
 if(res.status>=300&&res.status<400&&res.headers.get('location'))return page(new URL(res.headers.get('location'),u),tries+1,short)
 if(!res.ok||Number(res.headers.get('content-length'))>3500000)throw Error('공개된 상세 정보를 불러올 수 없습니다.')
 const reader=res.body.getReader();let bytes=0,txt='',decode=new TextDecoder()
 for(;;){const {done,value}=await reader.read();if(done)break;bytes+=value.byteLength;if(bytes>3500000){await reader.cancel();break}txt+=decode.decode(value,{stream:true})}
 return {url:u,text:txt+decode.decode()}
}
const clean=s=>String(s||'').replace(/<[^>]*>/g,'').replace(/&quot;/g,'"').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim()
const num=x=>Number.parseFloat(String(x||''))||0
export function fromZig(s,id){
 const p=s.item,dan=s.danji||{}
 if(!p||String(p.itemId)!==String(id)||p.status&&p.status!=='open')throw Error('직방에서 공개 중인 매물을 확인할 수 없습니다.')
 const name=[dan.local3,dan.name].filter(v=>v).join(' ')||clean(p.title).slice(0,25)
 return {roomDirection:clean(p.roomDirection),directionCriterion:clean(p.directionCriterion),lat:Math.round(num(dan.lat)*100)/100,lng:Math.round(num(dan.lng)*100)/100,id:'zig-'+id,name:name||'직방 '+id,location:[dan.local2,dan.local3].filter(Boolean).join(' '),floor:clean(p.floor?.floor),area:num(p.area?.['전용면적M2']),type:clean(p.roomType),source:'직방',ac:p.options?.includes('에어컨'),photos:(p.images||[]).map(photoURL).filter(Boolean).slice(0,30),url:'https://www.zigbang.com/home/'+(p.serviceType?.includes('오피스텔')||dan.name?'officetel':'oneroom')+'/items/'+id}
}
export function fromWeb(raw,url,id,source){
 let t=raw.replace(/\\u002[Ff]/g,'/').replace(/\\u0026/g,'&').replace(/\\u0022/g,'"').replace(/\\(["/])/g,'$1')
 const tags=t.match(/<meta [^>]{1,1500}>/gi)||[]
 const meta=prop=>clean(tags.find(tag=>tag.includes('"'+prop+'"')||tag.includes("'"+prop+"'"))?.match(/content=["']([^"']+)/i)?.[1])
 const text=clean(t.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,' '))
 const find=k=>clean(t.match(new RegExp('"(?:'+k+')"\\s*:\\s*"?([^",}]{1,55})'))?.[1])
 const name=find('articleName|complexName|buildingName')||meta('og:title')||clean(t.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1])
 const desc=[name,meta('og:description'),meta('description'),text].join(' ')
 let area=num(find('exclusiveArea|exclusiveSpace|exclusiveAreaSize|privateArea|exclusiveSize|realArea'))||netArea(desc)||num(find('area2'))
 const rooms=num(find('roomCount|roomCnt|roomNumber'))||countRooms(desc)
 const photos=[meta('og:image'),...(t.match(/https:\/\/[^ "'<>\\]{10,550}\.(?:jpg|png|jpeg|webp)(?:\?[^ "'<>\\]{0,128})?/gi)||[])].map(photoURL).filter(Boolean)
 let type=rooms>1?rooms+'룸':desc.match(/분리형|오픈형|원룸|투룸|아파트|복층/)?.[0]||''
 if(!area||area>285||area<8)throw Error('공개 페이지에서 전용면적을 확인하지 못했습니다.')
 return {roomDirection:find('direction|directionName|directionTypeName')||desc.match(/(동남|남동|남서|북동|북서|남|북|동|서)향/)?.[1]||'',id:source+'-'+id,name:(name||source+' 매물').slice(0,35),floor:find('floorInfo|floorNo').split('/')[0],location:'',area,type,rooms,photos:[...new Set(photos)].slice(0,24),url:url.href,source}
}
export async function resolveListing(input){
 if(typeof input!=='string'||!input||input.length>8192)throw Error('매물 링크를 확인해 주세요.')
 let u=new URL(input.replace(/\\&|&amp;/g,'&'))
 if(!allow(u))throw Error('직방, 네이버 부동산, 다방, 피터팬, 호갱노노의 공개 매물 주소를 입력해 주세요.')
 let existing
 if(u.hostname==='naver.me'){existing=await page(u,0,true);u=existing.url}
 if(u.hostname.endsWith('.zigbang.com')||u.hostname==='zigbang.com'){
   const id=u.pathname.match(/\/(?:items|officetel|oneroom|apt|villa|room)\/(\d{5,12})(?:\/|$)/)?.[1]||u.searchParams.get('itemId')
   if(!/^\d{5,12}$/.test(id||''))throw Error('직방의 개별 매물 링크를 사용해 주세요.')
   return fromZig(JSON.parse((await page(new URL('https://apis.zigbang.com/v3/items/'+id))).text),id)
 }
 const n=isNaver(u)
 let id=n?naverArticle(u):u.pathname.split('/').filter(Boolean).pop()?.slice(0,60)
 if(n&&id===D)return {...doryongData,curated:true}
 if(n&&!id)throw Error('지도에 선택된 매물이 없어요. 네이버에서 가격을 눌러 매물 상세창을 연 뒤 주소를 복사해 주세요.')
 if(!id)throw Error('매물 상세 주소를 입력해 주세요.')
 if(n){
   const article=new URL('https://fin.land.naver.com/articles/'+id)
   const source='네이버 부동산'
   try{
    const doc=existing?.text&&existing.url.pathname===article.pathname?existing:await page(article)
    const item=fromWeb(doc.text,article,id,source)
    return {...item,url:u.href,articleId:id}
   }catch{
    return {id:source+'-'+id,source,articleId:id,name:'네이버 매물 '+id,url:u.href,needsDetails:true,photos:[]}
   }
 }
 u.hash='';u.search=''
 const source=u.hostname.includes('dabang')?'다방':u.hostname.includes('peterpanz')?'피터팬':'호갱노노'
 const result=await page(u)
 return fromWeb(result.text,u,id,source)
}
import {netArea,countRooms} from '../public/tour/measure.mjs'
