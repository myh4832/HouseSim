import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {handle} from '../server.mjs'
import {D,doryongData,naverArticle} from '../public/tour/naver.mjs'
import {netArea,countRooms} from '../public/tour/measure.mjs'
import {sampleSet} from '../public/tour/photo-match.mjs'
import {fixtureSetup} from '../public/tour/sun.mjs'
import {exposure} from '../public/tour/solar.mjs'
import {navigation,isValid,canWalk} from '../public/tour/planner.mjs'
import {catalog,configure,makeRoom} from '../public/tour/homes.mjs'
import {renderAsset} from '../public/tour/product-assets.mjs'
import {Box3,Vector3} from '../public/tour/three.mjs'
import {cm} from '../public/tour/product.mjs'
const req=(path,body)=>handle(new Request('http://localhost'+path,body?{
  method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)
}:{}))
test('serves the UI, JS and template assets',async()=>{
  assert.match(await (await req('/')).text(),/HouseSim/)
  for(const file of ['app.mjs','style.css','products/example.glb','loader.mjs','h/light.png','m/light.png','d/light.png','d/plan.svg','d/plan-en.svg','locale.mjs'])
    assert.equal((await req('/tour/'+file)).status,200,file)
  assert.equal((await req('/server.mjs')).status,404)
  const list=await(await req('/tour/products/catalog.json')).json()
  assert.ok(list.length>=17)
  for(const p of list.filter(p=>p.thumb))assert.equal((await req(p.thumb)).status,200)
})
test('Naver map layers and article links resolve to the selected net area offline',async()=>{
  for(const url of [doryongData.url,doryongData.url.replace('%2B','+'),doryongData.url.replace('%2B','%252B'),'https://fin.land.naver.com/articles/'+D]){
    assert.equal(naverArticle(url),D)
    const data=await(await req('/api/listing',{url})).json()
    assert.equal(data.area,35.75)
    assert.equal(data.roomDirection,'남서')
  }
  assert.equal((await req('/api/listing',{url:'https://fin.land.naver.com/map'})).status,422)
})
test('parses Korean unit labels',()=>{
  assert.equal(netArea('계약면적 77.63㎡ 전용면적 35.75㎡'),35.75)
  assert.equal(countRooms('방 2개'),2)
  assert.equal(cm(1050,'mm'),105)
})
for(const raw of catalog){
  test('Template '+raw.id+' · every sample layout fits, permits walking and matches product dimensions',()=>{
    const h=configure(raw)
    fixtureSetup(h)
    assert.ok(makeRoom(h).pieces.length>40)
    const choices=sampleSet(h)
    assert.equal(choices.length,3)
    assert.equal(new Set(choices.map(x=>JSON.stringify(x.placed))).size,3)
    for(const {placed} of choices){
      assert.equal(placed.length,3)
      assert.ok(canWalk(h,placed))
      for(const p of placed){
        assert.ok(isValid(h,p,placed))
        const obj=renderAsset(p)
        obj.updateMatrixWorld(true)
        const size=new Box3().setFromObject(obj,true).getSize(new Vector3())
        for(const delta of [size.x-p.w,size.y-p.h,size.z-p.d])assert.ok(Math.abs(delta)<.0001)
      }
      const nav=navigation(h,placed)
      for(const p of h.poses){const pt=nav.station(p);assert.ok(nav.test(pt.x,pt.z))}
    }
    const [bed,desk]=choices[0].placed
    assert.equal(isValid(h,{...desk,x:bed.x,z:bed.z},choices[0].placed,true),false)
  })
}
test('daylight changes with time, and the demo has no sunlight at midnight',()=>{
  const h=configure(doryongData);fixtureSetup(h)
  const c={...h.defaults,date:'2026-12-21'}
  assert.equal(exposure(h,c,0).direct,0)
  assert.ok(exposure(h,c,900).direct>0)
  assert.notEqual(exposure(h,c,540).az,exposure(h,c,900).az)
})
test('room shortcuts have no auto-walk, auto-FOV or camera bob',async()=>{
  const src=await readFile(new URL('../public/tour/app.mjs',import.meta.url),'utf8')
  assert.match(src,/cam\.fov=clamp\(baseFov\(\)-zoom/)
  assert.match(src,/relocate\(\{\.\.\.p,\.\.\.nav\.station\(p\)/)
  assert.doesNotMatch(src,/routeList|moveSpeed|turnTo|sceneFov|view\.animate|Math\.sin\(bob\)/)
})

test('every sized catalog product has a local card render and a matching product link',async()=>{
  const list=await(await req('/tour/products/catalog.json')).json()
  const sized=list.filter(p=>p.w&&p.h&&p.d)
  assert.equal(sized.length,17)
  assert.equal(new Set(sized.map(p=>p.preview)).size,sized.length)
  for(const p of sized){
    const response=await req(p.preview)
    assert.equal(response.status,200,p.sku)
    assert.equal(response.headers.get('content-type'),'image/webp')
    assert.ok(p.url.includes(p.sku.replaceAll('.','')),p.sku)
  }
})
