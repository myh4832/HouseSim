// Collision mask is in room coordinates. The user can reach into either bay of the shower.
export function walkable(x,z){
 if(x< -1.28||x>1.24||z< -2.81||z>4.218)return false
 if(Math.abs(z)<.19&&Math.abs(x)>.515)return false
 if(z<=-.05&&x>.705||z>=-.09&&z<2.78&&x>.56)return false
 if(z>2.94&&z<3.447&&x<.368)return false
 if(z>3.447){
   if(x>-.036&&x<.36&&(z<3.5||z>3.947))return false
   if(x<=.105&&x>-.948&&z>3.798)return false
   if(x>.105&&z>3.974)return false
 }
 return true
}
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export function direct(a,b){
 const n=Math.ceil(dist(a,b)/.035)
 for(let i=1;i<=n;i++)if(!walkable(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n))return false
 return true
}
export function nearest(x,z){
 if(walkable(x,z))return {x,z}
 let closest,d=Infinity
 for(let x1=-1.24;x1<1.24;x1+=.046)for(let z1=-2.78;z1<4.2;z1+=.046){
   const delta=(x-x1)**2+(z-z1)**2
   if(delta<d&&walkable(x1,z1)){closest={x:x1,z:z1};d=delta}
 }
 return closest
}
const waypoints=[[-.49,-.23],[-.49,.25],[.49,.25],[.49,-.23],[0,0],[.492,2.84],[.425,3.565],[.43,3.85],[-.14,3.586],[-1.04,3.68]].map(([x,z])=>({x,z}))
export function route(a,b){
 if(direct(a,b))return [b]
 const p=[a,b,...waypoints],n=p.length,done=new Set(),lengths=Array(n).fill(Infinity),prev=[]
 lengths[0]=0
 while(done.size<n){
  let best=Infinity,k=-1
  for(let i=0;i<n;i++)if(!done.has(i)&&lengths[i]<best){k=i;best=lengths[i]}
  if(k===-1)return []
  if(k===1)break
  done.add(k)
  for(let i=1;i<n;i++)if(!done.has(i)&&best+dist(p[k],p[i])<lengths[i]&&direct(p[k],p[i])){
    prev[i]=k;lengths[i]=best+dist(p[k],p[i])
  }
 }
 let path=[]
 for(let i=1;i!==0;i=prev[i])path.unshift(p[i])
 return path
}
