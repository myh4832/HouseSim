import test from 'node:test'
import assert from 'node:assert/strict'
import {handle} from '../server.mjs'
import {catalog,configure} from '../public/tour/homes.mjs'
import {fixtureSetup} from '../public/tour/sun.mjs'
import {sampleSet} from '../public/tour/photo-match.mjs'
import {clearances,footprintFit,encodeLayout,decodeLayout} from '../public/tour/fit.mjs'
import {furnished} from '../public/tour/stage.mjs'

const room={X:2,start:-3,end:3,blocks:[]}
const piece={x:0,z:0,w:1,d:2,r:0,h:1}
const mm=g=>Math.round(g.distance*1000)
const setup=raw=>{const h=configure(raw);fixtureSetup(h);return h}
test('gaps use the entire edge, even if the obstruction clips only one corner',()=>{
  assert.deepEqual(clearances(room,[piece],0).map(mm),[2000,1500,2000,1500])
  const corner={x:.58,z:1.55,w:.2,d:.3,r:0}
  const g=clearances(room,[piece,corner],0)
  assert.equal(mm(g[2]),400)
  assert.ok(g[2].from.x>=.48&&g[2].from.x<=.5)
  assert.equal(mm(clearances({...room,blocks:[corner]},[piece],0)[2]),400)
  assert.equal(mm(clearances(room,[piece,{...corner,x:.6}],0)[2]),2000)
  assert.deepEqual(clearances(room,[{...piece,r:1}],0).map(mm),[2500,1000,2500,1000])
})
test('the sloping bay and the wall limit the 35B bed on different sides',()=>{
  const h=setup(catalog[0]),items=sampleSet(h)[0].placed
  assert.deepEqual(clearances(h,items,0).map(mm),[50,54,580,377])
})
test('available width is compared to the outer frame in centimeters',()=>{
  assert.equal(footprintFit(100,105),-5)
  assert.equal(footprintFit(105,105),0)
  assert.equal(footprintFit(114.6,105,3),6.6)
  for(const invalid of [0,-5,Infinity,NaN,'12',undefined])assert.equal(footprintFit(invalid,105),null)
  assert.equal(footprintFit(100,75,-1),null)
})
for(const raw of catalog)test('all suggestions and furnished tour can be reopened in '+raw.id,()=>{
  const h=setup(raw),sets=sampleSet(h).map(s=>s.placed).concat([furnished(h)])
  assert.equal(sets.length,4)
  if(h.doryong)assert.equal(sets[3].length,8)
  for(const set of sets){
    const expected=encodeLayout(h,set)
    const url=new URL('https://example.com/tour/view.html')
    url.hash='layout='+expected
    const items=decodeLayout(h,new URLSearchParams(url.hash.slice(1)).get('layout'))
    assert.equal(items?.length,set.length)
    assert.equal(encodeLayout(h,items),expected)
  }
})
test('links omit private labels and assets, reject invalid plans, and never cross homes',()=>{
  const h=setup(catalog[0]),p=sampleSet(h)[0].placed[0]
  const custom={...p,title:'private label',product:'upload:ABCD',thumb:'blob:custom',kind:'unknown',url:'https://example.com',locked:true,finish:2}
  const token=encodeLayout(h,[custom]),preview=decodeLayout(h,token)
  assert.doesNotMatch(token,/private|ABCD|blob|https|unknown/)
  assert.equal(preview[0].product,'fit-box')
  assert.equal(preview[0].locked,true)
  assert.equal(preview[0].finish,2)
  assert.equal(decodeLayout(setup(catalog[1]),token),null)
  assert.equal(encodeLayout({...h,generic:true},[p]),null)
  assert.equal(encodeLayout(h,Array(41).fill(p)),null)
  for(const bad of [null,'',token+'z','v2.'+token,encodeLayout(h,[p,p]),encodeLayout(h,[{...p,x:45}]),encodeLayout(h,[{...p,r:4}]),encodeLayout(h,[{...p,h:8}])])
    assert.equal(decodeLayout(h,bad),null)
})
test('project page and supporting media are served on the local origin',async()=>{
  const req=path=>handle(new Request('http://localhost'+path))
  const page=await(await req('/home')).text()
  assert.match(page,/Move in/)
  for(const [,file] of page.matchAll(/(?:src|href)="\.(\/[^"?#]+)/g))assert.equal((await req(file)).status,200,file)
  for(const [file,type] of [['en.vtt','text/vtt'],['share.jpg','image/jpeg'],['film.mp4','video/mp4']])
    assert.ok((await req('/site/'+file)).headers.get('content-type')?.startsWith(type))
})
