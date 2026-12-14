import {models,fitOne,isValid,canWalk} from './planner.mjs'
import {sampleSet} from './photo-match.mjs'

// Used by both the live homepage model and the optional furnished tour.
// The published sample apartment has room for a small living area.
export function furnished(home){
  const items=[...(sampleSet(home)[0]?.placed||[])]
  if(home.doryong)for(const kind of ['sofa','plant','table','lamp','chair']){
    const base=models.find(p=>p.kind===kind)
    const piece=fitOne(home,{...base,id:8800+items.length,x:0,z:0,r:0},items)
    if(piece&&isValid(home,piece,items)&&canWalk(home,items.concat(piece)))items.push(piece)
  }
  return items
}
