import {footprintFit} from '../tour/fit.mjs'
const $=id=>document.getElementById(id)
const video=$('film').querySelector('video')
function watch(){
  $('film').showModal()
  video.play().catch(()=>{})
}
$('watch').onclick=watch
$('stop').onclick=()=>$('film').close()
$('film').addEventListener('close',()=>video.pause())
$('film').onclick=e=>{if(e.target===$('film'))$('film').close()}
if(location.hash==='#demo')watch()
const parts={
  bed:['MALM bed frame',105,209,100,100],
  desk:['MICKE desk',105,50,75,120],
  drawer:['ALEX drawer unit',36,58,70,42]
}
let item='bed'
function check(){
  const [name,w,d,h]=parts[item], gap=+$('gap').value
  const delta=footprintFit(gap,w)
  $('gapRead').textContent=gap+' cm'
  $('gap').setAttribute('aria-valuetext',gap+' centimeters')
  $('result').classList.toggle('good',delta>=0)
  $('result').textContent=delta===0?'Exact fit. No room to spare.':Math.abs(delta)+(delta<0?' cm too wide':' cm to spare')
  $('productName').textContent=name
  $('size').textContent=[w,d,h].join(' × ')+' cm'
  $('actual').textContent=w+' cm'
}
$('gap').oninput=check
function segmented(attribute,set){
  const elements=Array.from(document.querySelectorAll('[data-'+attribute+']'))
  elements.forEach(el=>el.onclick=()=>{
    elements.forEach(b=>b.setAttribute('aria-pressed',b===el))
    set(el.dataset[attribute])
  })
}
segmented('item',key=>{
  item=key
  $('product').src='./site/'+item+'.webp'
  $('product').alt='3D model of the '+parts[item][0]
  $('gap').min=item==='drawer'?20:60
  $('gap').max=item==='drawer'?80:150
  $('gap').value=parts[item][4]
  check()
})
check()
let scene='furnished',render=null
segmented('scene',mode=>{
  scene=mode
  if(render)render(mode)
  else{
    $('fallback').src='./site/'+(mode==='furnished'?'apartment':mode)+'.webp'
    for(const m of document.querySelectorAll('.spot'))m.hidden=mode!=='furnished'
  }
})
$('reset').onclick=()=>{if(render)render('reset');else document.querySelector('[data-scene=furnished]').click()}
import('./apartment.mjs').then(async m=>{
  render=await m.mount($('house'),document.querySelectorAll('.spot'))
  $('viewer').classList.add('live')
  render(scene)
}).catch(()=>{
  $('house').hidden=true
  $('reset').hidden=true
})
