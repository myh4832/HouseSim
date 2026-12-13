import {parseHits,parseProduct,webLink} from '../public/tour/product.mjs'
const shops={
 'www.ikea.com':/^\/[a-z]{2}\/[a-z]{2}\/p\/[^/]+\/?$/i,
 'store.hanssem.com':/^\/goods\/\d+/,
 'www.desker.co.kr':/^\/product\/detail\/\d+/,
 'www.iloom.com':/^\/product\/detail\.do/,
 'www.sidiz.com':/^\/product/, 'kr.sidiz.com':/^\/products\//,
 'www.casamiashop.com':/^\/goods/i,'www.guud.com':/^\/product|^\/goods/,
 'www.muji.com':/^\/kr\//,'www.mujikorea.net':/^\/display|^\/goods/,
 'ohou.se':/^\/productions\/\d+/, 'store.ohou.se':/^\/(?:goods|productions)\/\d+/,
 'smartstore.naver.com':/^\/[^/]+\/products\/\d+/,'brand.naver.com':/^\/[^/]+\/products\/\d+/,
 'www.coupang.com':/^\/vp\/products\/\d+/,'www.livart.co.kr':/^\/p\//,
 'www.wayfair.com':/\/pdp\//,'www.westelm.com':/^\/products\//,'www.hermanmiller.com':/^\/products\//,
 'store.hermanmiller.com':/\.html$/, 'www.hay.com':/^\/[a-z]{2}/i,
 'www.fursys.com':/^\/fx/,'www.marketb.kr':/^\/product/,'marketb.kr':/^\/product/
}
const images=['www.ikea.com','image.hanssem.com','images.hanssem.com','cdn.desker.co.kr','www.desker.co.kr','cdn.shopify.com','kr.sidiz.com','image.ohou.se','img.ohou.se','image2.lotteimall.com','shop-phinf.pstatic.net','shopping-phinf.pstatic.net','thumbnail.10x10.co.kr','thumbnail.coupangcdn.com','image.coupangcdn.com','www.iloom.com','image.guud.com','www.livart.co.kr','image.hyundaihmall.com','img.livart.co.kr','assets.weimgs.com','secure.img1-fg.wfcdn.com','www.hermanmiller.com','images.hermanmiller.group']
const validItem=u=>Object.hasOwn(shops,u.hostname)&&shops[u.hostname].test(u.pathname)
export function mediaURL(src){
 const v=webLink(src)
 if(!v)return ''
 const u=new URL(v)
 if(!images.includes(u.hostname)||!/\.(jpe?g|webp|avif|png)$/i.test(u.pathname))return ''
 if(u.hostname==='www.ikea.com'){
  if(!u.pathname.includes('/images/products/'))return ''
  u.search='?f=m'
 }
 return u.href
}
async function get(u,search=false,step=0){
 if(!webLink(u.href)||step>2||!(validItem(u)||search&&u.hostname==='store.hanssem.com'&&u.pathname==='/search/all'))throw Error('이 쇼핑몰은 자동 열람을 지원하지 않아요. 제품 설명이나 사진, GLB 파일을 추가해 주세요.')
 const res=await fetch(u.href,{redirect:'manual',signal:AbortSignal.timeout(8500),headers:{Accept:'text/html,application/xhtml+xml','Accept-Language':'ko-KR,ko;q=0.9'}})
 if(res.status>=300&&res.status<400&&res.headers.get('location'))return get(new URL(res.headers.get('location'),u),search,step+1)
 if(!res.ok||!res.body||!res.headers.get('content-type')?.includes('text/html'))throw Error('쇼핑몰에서 제품 정보를 불러오지 못했어요. 제품명과 치수를 입력해 주세요.')
 const rd=res.body.getReader(),decoder=new TextDecoder()
 let result='',size=0
 for(;;){const {done,value}=await rd.read();if(done)break;size+=value.byteLength;if(size>4400000){await rd.cancel();break}result+=decoder.decode(value,{stream:true})}
 return {text:result+decoder.decode(),url:u.href}
}
export async function getProduct(input){
 if(input.query&&typeof input.query==='string'){
  const u=new URL('https://store.hanssem.com/search/all')
  const q=input.query.trim().slice(0,60)
  if(!q)return {items:[]}
  u.searchParams.set('searchKey',q)
  return {items:parseHits((await get(u,true)).text)}
 }
 const url=webLink(input.url)
 if(!url)throw Error('https 상품 주소를 확인해 주세요.')
 const u=new URL(url)
 u.hash=''
 for(let k of [...u.searchParams.keys()])if(!/^(?:prodCd|productId|goodsNo|itemId|vendorItemId|variant|productNo|productCode|goodsCode|pid|prdtCd|gdsNo)$/i.test(k))u.searchParams.delete(k)
 let doc=await get(u)
 return parseProduct(doc.text,doc.url)
}
