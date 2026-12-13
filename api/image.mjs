import {photoURL} from '../lib/housing.mjs'
export async function GET(req){
 const url=photoURL(new URL(req.url).searchParams.get('src')||'')
 if(!url)return new Response(null,{status:400})
 try{
  const res=await fetch(url,{redirect:'manual',signal:AbortSignal.timeout(8500)})
  const type=res.headers.get('Content-Type')||''
  if(!res.ok||!/^image\/(jpeg|png|webp|avif)(?:$|;)/i.test(type)||Number(res.headers.get('content-length'))>6500000)throw Error()
  return new Response(res.body,{headers:{'Content-Type':type,'Cache-Control':'private,max-age=3600','X-Content-Type-Options':'nosniff'}})
 }catch{return new Response(null,{status:404})}
}
