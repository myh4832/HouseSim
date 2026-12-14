import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'

test('the README banner, Project site text and deployment badge all open the homepage',async()=>{
  const read=path=>readFile(new URL(path,import.meta.url),'utf8')
  const page=await read('../public/index.html')
  const canonical=page.match(/<link rel="canonical" href="([^"]+)"/)?.[1]
  assert.equal(canonical,'https://myh4832.github.io/HouseSim/')
  const readme=await read('../README.md')
  const links=[...readme.matchAll(/<a href="([^"]+)"[^>]*>(.*?)<\/a>/gs)]
  for(const marker of ['docs/banner.jpg','Project site ↗','pages.yml/badge.svg']){
    const anchor=links.find(([,url,content])=>content.includes(marker))
    assert.equal(anchor?.[1],canonical,marker)
  }
  assert.match(page,/id="hero-title"/)
  assert.match(page,/id="watch"/)
})
