// Korean listing cards present contract/supply first and net usable area second.
export function netArea(str){
 const s=String(str||'').replace(/\s+/g,' ').replace(/m²|m2|제곱미터/gi,'㎡')
 const pair=s.match(/(?:분양|공급|계약)(?:면적)?\s*[/·・]\s*전용(?:면적)?\s*[:：]?\s*([0-9.]+)\s*(㎡|평)?\s*[/·・]\s*([0-9.]+)\s*(㎡|평)?/)
 const single=s.match(/전용(?:면적)?(?:\s*\(전용률[^)]*\))?\s*[:：]?\s*([0-9.]+)\s*(㎡|평)/)
 const plain=s.match(/(?:면적|공급|계약)(?:면적)?\s*[:：]?\s*[0-9.]+\s*(?:㎡|평)?\s*[/·・]\s*([0-9.]+)\s*(㎡|평)/)
 const v=pair?[pair[3],pair[4]||pair[2]]:single?single.slice(1):plain?plain.slice(1):[]
 return +(Number(v[0])*(v[1]==='평'?3.305785:1)).toFixed(2)||0
}
export function countRooms(t){
 const hits=String(t||'').match(/(?:방(?:수| 개수)?(?:\s*\/\s*욕실(?:수)?)?\s*[:：]?\s*([1-5]))|([1-5])\s*룸/)
 return +(hits?.[1]||hits?.[2]||(/쓰리룸|방 세 개/.test(t)?3:/투룸|방 두 개/.test(t)?2:0))
}
