import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {extname} from 'node:path'
import {pathToFileURL} from 'node:url'
import {POST as listing} from './api/listing.mjs'
import {POST as products} from './api/products.mjs'
import {GET as photo} from './api/image.mjs'
import {GET as productPhoto} from './api/product-image.mjs'

const routes=new Map([
  ['POST /api/listing',listing],['POST /api/products',products],
  ['GET /api/image',photo],['GET /api/product-image',productPhoto]
])
const types=new Map(Object.entries({
  '.webp':'image/webp','.ttf':'font/ttf','.mp4':'video/mp4','.vtt':'text/vtt; charset=utf-8',
  '.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8',
  '.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8',
  '.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.wasm':'application/wasm',
  '.json':'application/json; charset=utf-8','.glb':'model/gltf-binary','.txt':'text/plain; charset=utf-8'
}))

// Only ship the files in public/. Server-side inputs are bounded here and in the individual adapters.
export async function handle(request) {
  const {pathname}=new URL(request.url)
  const api=routes.get(request.method+' '+pathname)
  if (api) return api(request)
  if (request.method!=='GET' && request.method!=='HEAD') return new Response(null,{status:405})
  const name=pathname==='/'?'/tour/view.html':pathname==='/home'?'/index.html':pathname
  const media={'/site/film.mp4':'./docs/HouseSim-60s.mp4','/site/en.vtt':'./public/site/en.vtt'}
  if (name!=='/favicon.svg'&&name!=='/index.html'&&!/^\/(?:tour|site)\/(?:[A-Za-z0-9_-]+\/)*[A-Za-z0-9_-]+\.[A-Za-z0-9]+$/.test(name))
    return new Response(null,{status:404})
  const mime=types.get(extname(name))
  if(!mime)return new Response(null,{status:404})
  try {
    const bytes=await readFile(new URL(media[name]||'./public'+name,import.meta.url))
    return new Response(request.method==='HEAD'?null:bytes,{headers:{'Content-Type':mime,'Cache-Control':'no-cache'}})
  } catch {return new Response(null,{status:404})}
}

export function createHouseSim(){
  return createServer(async (req,res)=>{
    const end=status=>{res.writeHead(status);res.end()}
    const host=req.headers.host||''
    const hosts=['localhost','127.0.0.1'].map(h=>h+':'+req.socket.localPort)
    if(!hosts.includes(host))return end(400)
    const origin='http://'+host
    if(req.headers.origin&&req.headers.origin!==origin)return end(403)
    if(!req.url.startsWith('/')||req.url.startsWith('//'))return end(400)
    try {
      const chunks=[]
      let length=0
      for await (const chunk of req){
        length+=chunk.length
        if(length>16384)return end(413)
        chunks.push(chunk)
      }
      const input=new Request(origin+req.url,{
        method:req.method,headers:req.headers,
        body:req.method==='POST'?Buffer.concat(chunks):undefined
      })
      const result=await handle(input)
      const data=[]
      let bytes=0
      if(result.body){
        for await(const block of result.body){
          bytes+=block.byteLength
          if(bytes>8*1024*1024)return end(413)
          data.push(block)
        }
      }
      res.writeHead(result.status,{
        'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer',
        ...Object.fromEntries(result.headers)
      })
      res.end(Buffer.concat(data))
    } catch {end(400)}
  })
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href) {
  const port=Number(process.env.PORT||4321)
  if(!Number.isInteger(port)||port<1||port>65535)throw Error('Invalid PORT')
  const app=createHouseSim()
  app.on('error',e=>{
    console.error(e.code==='EADDRINUSE'?'Port in use. Try PORT=4322 node server.mjs':e.message)
    process.exitCode=1
  })
  app.listen(port,'127.0.0.1',()=>console.log('HouseSim    http://127.0.0.1:'+port+'/'))
}
