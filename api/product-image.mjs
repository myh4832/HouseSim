import {mediaURL} from '../lib/storefront.mjs'
export async function GET(req){
 const url=mediaURL(new URL(req.url).searchParams.get('src'))
 if(!url)return new Response(null,{status:400})
 try{
 const r=await fetch(url,{redirect:'manual',signal:AbortSignal.timeout(9000)})
 const mime=r.headers.get('content-type')||''
 if(!r.ok||!/^image\/(jpeg|png|webp|avif)\b/i.test(mime)||Number(r.headers.get('content-length'))>6900000)throw Error()
 return new Response(r.body,{headers:{'Content-Type':mime,'X-Content-Type-Options':'nosniff','Cache-Control':'private,max-age=43200'}})
 }catch{return new Response(null,{status:404})}
}
