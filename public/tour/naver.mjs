// A layer is a compressed UTF-16 string, using the 6-bit URL alphabet.
// Bound both the dictionary and output before parsing user-provided share links.
export function readLayers(data) {
 if(!data || data.length>6000)return []
 try{
  const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
  const text=data.replace(/[\s-]/g,'+').replace(/[_$]/g,'/').replace(/=+$/,'')
  const values=[...text].map(v=>alphabet.indexOf(v))
  if(values.some(v=>v<0))return []
  let offset=0
  function take(n){
   if(offset+n>values.length*6)throw Error()
   let v=0
   for(let b=0;b<n;b++,offset++)v|=((values[Math.floor(offset/6)]>>(5-offset%6))&1)<<b
   return v
  }
  const literal=k=>String.fromCharCode(take(k===0?8:16))
  const first=take(2)
  if(first>1)return []
  let previous=literal(first),out=previous
  const table=['','','',previous]
  while(out.length<36000){
    let k=take(Math.floor(Math.log2(table.length))+1)
    if(k===2){
     const decoded=JSON.parse(out)
     return Array.isArray(decoded)?decoded:[decoded]
    }
    if(k<=1)k=table.push(literal(k))-1
    const item=k===table.length?previous+previous[0]:table[k]
    if(!item)return []
    table.push(previous+item[0])
    out+=item;previous=item
  }
 }catch{}
 return []
}
const article=v=>/^\d{5,13}$/.test(String(v||''))?String(v):''
export const isNaver=u=>['fin.land.naver.com','m.land.naver.com','land.naver.com','new.land.naver.com'].includes(u?.hostname)&&u.protocol==='https:'&&!u.port&&!u.username&&!u.password
export function naverArticle(input){
 let u
 try{u=new URL(String(input).replace(/\\&|&amp;/g,'&'))}catch{return ''}
 if(!isNaver(u))return ''
 const params=[u.searchParams,new URLSearchParams(u.hash.split('?').pop().replace(/^#/,''))]
 for(let q of params){
  for(let encoded of q.getAll('layer').reverse()){
   let data=encoded
   if(/%[0-9a-f]{2}/i.test(data))try{data=decodeURIComponent(data)}catch{}
   let layers=readLayers(data)
   if(!layers.length&&/^[\[{]/.test(data))try{const v=JSON.parse(data);layers=Array.isArray(v)?v:[v]}catch{}
   for(let l of layers.reverse())if(/article/i.test(l?.id||l?.type||'')){
    const key=article(l.params?.articleId)||article(l.params?.articleNo)||article(l.articleId)||article(l.articleNo)
    if(key)return key
   }
  }
  const id=article(q.get('articleNo'))||article(q.get('articleId'))||article(q.get('articleNumber'))
  if(id)return id
 }
 return article(u.pathname.match(/\/(?:articles?|info|detail)\/(\d{5,13})(?:\/|$)/)?.[1])
}
export const D='2667337438'
export const doryongData={
 id:D,name:'도룡하우스디어반 B동',location:'대전 유성구 도룡동',area:35.75,type:'35B · 분리형',floor:'중층',source:'네이버 부동산',dir:'d',photos:[],roomDirection:'남서',directionCriterion:'거실',lat:36.38,lng:127.39,rooms:1,
 desc:'네이버 35B형 평면도의 비율과 전용 35.75㎡를 기준으로 사선 창, 침실 중문, ㄷ자 주방, 욕실과 수납실을 재구성했습니다. 중개사가 예시라고 표시한 사진은 마감과 설비 참고용입니다. 벽 길이, 창의 각도·높이, 수납실과 설비 치수는 추정값입니다. 층은 4~6층 범위로만 공개돼 있습니다.',
 url:'https://fin.land.naver.com/map?layer=NobwRAlgJmBcYEMBOAXCBjANgUwPpWxQQkzABowAHZBAWwGc5xk0tsBJGeAJgDZeA7AGYhAgCxCAHGAC%2BMgLpA&tradeTypes=A1-B1&realEstateTypes=A01-A04-B01&center=3zhF48-2AM354&zoom=15'
}
