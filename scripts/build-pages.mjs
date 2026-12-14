// Build the public project page and the browser-only planner together.
// This script deliberately copies only assets in this checkout's public tree.
import {fileURLToPath} from 'node:url'
import path from 'node:path'
import {mkdir,copyFile,writeFile,readFile,readdir} from 'node:fs/promises'
const root=fileURLToPath(new URL('../',import.meta.url))
const slug=process.env.PAGES_BASE??'/HouseSim'
if(!/^(\/[A-Za-z0-9_.-]+)?$/.test(slug)||/\.{2}/.test(slug))throw Error('Invalid Pages path')
const dist=path.join(root,'dist')
await mkdir(dist,{recursive:true})
const base='https://myh4832.github.io/HouseSim/'
const version=JSON.parse(await readFile(path.join(root,'package.json'),'utf8')).version
async function build(dir){
  const src=path.join(root,'public',dir)
  const dst=path.join(dist,dir)
  await mkdir(dst,{recursive:true})
  for(const file of await readdir(src,{withFileTypes:true})){
    if(file.name.startsWith('.')||file.isSymbolicLink())continue
    if(file.isDirectory()){await build(path.join(dir,file.name));continue}
    const to=path.join(dst,file.name),from=path.join(src,file.name)
    if(!/\.(html|json|css|mjs)$/.test(file.name)){await copyFile(from,to);continue}
    let s=await readFile(from,'utf8')
    if(dir.startsWith('tour')){
      s=s.replace(/(["'])\/(tour\/|favicon\.svg)/g,'$1'+slug+'/$2')
      // Refresh the product UI together for returning visitors with cached modules.
      if(['view.html','app.mjs','shop.mjs','editor.mjs','library.mjs','review.mjs','sun.mjs'].includes(file.name))
        s=s.replace(/(\/(?:app\.mjs|v2\.css|shop\.mjs|locale\.mjs|products\/catalog\.json))(?=['"])/g,'$1?v='+version)
      if(file.name==='view.html'){
        s=s.replace('<html lang="en">','<html lang="en" data-demo>')
          .replace('<title>', '<meta name="robots" content="noindex"><meta name="referrer" content="no-referrer"><title>')
          .replace('Paste the URL with a listing open on the Naver map. If details are unavailable, add the floor area or photos below.',
            'The web demo recognizes the sample listing. Enter details below for other homes. <a href="https://github.com/myh4832/HouseSim#quick-start" target="_blank" rel="noreferrer">Run locally for live URL imports.</a>')
          .replace('Search by IKEA name, item number or a supported store URL.', 'Search the sample catalog or enter dimensions. Live store lookups are available in the local app.')
      }
    }
    await writeFile(to,s)
  }
}
await build('')
await copyFile(path.join(root,'docs/HouseSim-60s.mp4'),path.join(dist,'site/film.mp4'))
await writeFile(path.join(dist,'.nojekyll'),'')
await writeFile(path.join(dist,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>'+base+'</loc></url></urlset>\n')
console.log('HouseSim static demo ready in dist/ at '+slug+'/')
