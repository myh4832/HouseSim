import {getProduct} from '../lib/storefront.mjs'
export async function POST(req){
 if(!req.headers.get('Content-Type')?.includes('application/json')||Number(req.headers.get('Content-Length'))>5400)return new Response(null,{status:400})
 try{const data=await getProduct(await req.json());return Response.json(data,{headers:{'Cache-Control':'private,max-age=600'}})}
 catch(e){return Response.json({error:e instanceof Error&&/[가-힣]/.test(e.message)?e.message:'공개된 상품 정보를 읽지 못했어요. 상품 설명이나 사진으로 계속하세요.'},{status:422})}
}
