const rad=Math.PI/180,clip=(v,l=0,h=1)=>Math.max(l,Math.min(h,v))
const dirs=['북','북동','동','남동','남','남서','서','북서']
export const facing=deg=>dirs[(Math.floor(((deg%360)+360)%360/45+.5))%8]
export const toClock=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(Math.floor(m%60)).padStart(2,'0')
export function compass(input){
 const list=['N','NE','E','SE','S','SW','W','NW']
 const s=String(input||'').replace(/향$/,'').toUpperCase()
 const i=Math.max(list.indexOf(s),dirs.indexOf(({동남:'남동',서남:'남서',동북:'북동',서북:'북서'})[s]||s))
 return i>=0?i*45:null
}
// NOAA General Solar Position Calculations, KST (UTC+09:00), no daylight saving.
export function sunAt(date,minutes,lat,lng){
 const year=+date.slice(0,4),start=Date.UTC(year,0,1)
 const fraction=(Date.parse(date+'T00:00:00Z')-start+(minutes-720)*60000)/(Date.UTC(year+1,0,1)-start)
 const g=2*Math.PI*fraction,c=Math.cos,s=Math.sin,phi=lat*rad
 const eq=229.18*(.000075+.001868*c(g)-.032077*s(g)-.014615*c(2*g)-.040849*s(2*g))
 const dec=.006918-.399912*c(g)+.070257*s(g)-.006758*c(2*g)+.000907*s(2*g)-.002697*c(3*g)+.00148*s(3*g)
 const ha=((minutes+eq+4*lng-540)/4-180)*rad
 const height=Math.asin(clip(s(phi)*s(dec)+c(phi)*c(dec)*c(ha),-1,1))/rad
 const az=(Math.atan2(s(ha),c(ha)*s(phi)-Math.tan(dec)*c(phi))/rad+540)%360
 const transit=720-eq-4*lng+540,half=4*Math.acos(clip((c(90.833*rad)-s(phi)*s(dec))/(c(phi)*c(dec)),-1,1))/rad
 return {height,az,rise:Math.round(transit-half),set:Math.round(transit+half)}
}
export function exposure(home,cfg,minutes=cfg.minutes){
 const {date,lat,lng,orientation,reference,block,cover,transmission,enabled}=cfg
 const pos=sunAt(date,minutes,lat,lng)
 const bearing=orientation+(home.heim&&reference==='side'?90:home.doryong?-26.35:0)
 const angle=(pos.az-bearing)*rad,e=pos.height*rad
 const vector=[Math.sin(angle)*Math.cos(e),Math.sin(e),-Math.cos(angle)*Math.cos(e)]
 const front=Math.max(0,home.doryong?Math.cos((pos.az-orientation)*rad)*Math.cos(e):-vector[2]),side=home.heim?Math.max(0,-vector[0]):0
 const facingSun=Math.max(front,side),sky=clip((pos.height+7)/16)**.68
 const horizon=clip((pos.height-block)*1.4)
 const pass=horizon*transmission*cover
 const warm=clip(1-pos.height/34)
 const direct=facingSun>.01?pass*clip(vector[1]*5)*((home.modern?.78:1)):0
 return {...pos,minutes,front,side,vector,sky:sky*(.82+.18*cover)*(.74+.26*transmission),direct,enabled,warm,bearing,strength:pass*facingSun*clip(vector[1]*6)}
}
