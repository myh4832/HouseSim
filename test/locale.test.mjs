import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {localize,language,planImage,productTitle} from '../public/tour/locale.mjs'
const getFile=file=>readFile(new URL('../public/tour/'+file,import.meta.url),'utf8')

test('English shell and floor plan preserve listing import keys',async()=>{
  const shell=await getFile('view.html')
  assert.equal(language,'en')
  assert.equal(planImage,'/tour/d/plan-en.svg')
  assert.doesNotMatch(await getFile('d/plan-en.svg'),/[가-힣]/)
  assert.match(shell,/<html lang="en">/)
  assert.match(shell,/>Build 3D tour</)
  assert.match(shell,/<option value="분리형 원룸">Split studio<\/option>/)
  assert.equal(localize('추천 배치 3가지'),'3 layouts')
  assert.equal(localize('침실'),'Bedroom')
  assert.equal(localize('거실 방향'),'Living room')
  assert.equal(localize('매물상 거실 기준 남서향 · 사선 창에 적용  /  현재 225°'),'Living room faces southwest · Angled window / Now 225°')
  assert.equal(localize('Home 1 · 35.75㎡'),'Home 1 · 35.75 m²')
  assert.equal(localize('B-12 (custom)'),'B-12 (custom)')
})

test('English catalog names keep variants, SKUs and outer dimensions',async()=>{
  const list=JSON.parse(await getFile('products/catalog.json'))
  for(const item of list)assert.doesNotMatch(productTitle(item),/[가-힣]/)
  const bed=list.find(p=>p.sku==='291.572.98')
  assert.match(productTitle(bed),/^MALM bed frame/)
  assert.deepEqual([bed.w,bed.d],[105,209])
  assert.match(bed.name,/90x200/)
})

test('placement feedback remains in English with metric area and headroom',()=>{
  assert.equal(localize('배치 가능 · 바닥 0.53㎡ · 천장까지 약 164.3cm'),'Fits · Footprint 0.53 m² · Headroom ≈ 164.3 cm')
  assert.equal(localize('배치 가능 · 바닥 2.19㎡ · 천장까지 약 139.3cm'),'Fits · Footprint 2.19 m² · Headroom ≈ 139.3 cm')
})
