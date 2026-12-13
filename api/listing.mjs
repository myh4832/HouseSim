import {resolveListing} from '../lib/housing.mjs'
export async function POST(req){
  if(!req.headers.get('content-type')?.startsWith('application/json'))return new Response(null,{status:415})
  try{
    const input=await req.json()
    const data=await resolveListing(input.url)
    return Response.json(data,{headers:{'Cache-Control':'no-store'}})
  }catch(e){return Response.json({error:e instanceof Error&&/[가-힣]/.test(e.message)?e.message:'공개 페이지를 읽을 수 없습니다. 사진이나 매물 설명으로 계속할 수 있어요.'},{status:422})}
}
