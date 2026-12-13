import * as T from './three.mjs'
export const sunlightGLSL = `
uniform mat4 solarMatrix;
uniform sampler2D solarMap;
uniform vec3 solarDir,solarRGB;
uniform float solarLevel,skyLight,dusk,solarMode,shadowPixel;
float sunVisible(vec3 coord,vec3 n){
 if(solarLevel<.0001)return 0.;
 vec3 t=(solarMatrix*vec4(coord+.009*n+.008*solarDir,1.)).xyz*.5+.5;
 if(min(t.x,t.y)<0.||max(t.x,t.y)>1.)return 0.;
 float vis=0.;
 for(int i=-1;i<=1;i++){
  for(int j=-1;j<=1;j++){
   float depth=texture2D(solarMap,t.xy+vec2(float(i),float(j))*shadowPixel).r;
   vis+=smoothstep(t.z-.00032,t.z+.00004,depth);
  }
 }
 return vis/9.*max(0.,dot(n,solarDir))*solarLevel;
}
vec3 skyShade(vec3 c){
 if(solarMode<.5)return c;
 vec3 dark=c*vec3(.12,.168,.259)+vec3(.019,.029,.064);
 return mix(dark,c*mix(vec3(1.),vec3(1.,.84,.73),dusk*.83),skyLight);
}
`
export function daylight(scene,home,uniforms,objects){
 const target=new T.Vector3(0,1,home.mid),span=Math.hypot(home.W,home.D,2.4)*.539
 const camera=new T.OrthographicCamera(-span,span,span,-span,.1,span*4.2)
 const res=innerWidth<780?768:1536
 const rt=new T.WebGLRenderTarget(res,res,{depthTexture:new T.DepthTexture(res,res,T.UnsignedIntType),stencilBuffer:false})
 const depthMat=new T.MeshBasicMaterial({side:T.DoubleSide,colorWrite:false})
 const proxies=new WeakMap(),occluders=new T.Scene()
 const globals={solarMap:{value:null},solarMatrix:{value:new T.Matrix4()},solarDir:{value:new T.Vector3(0,1,0)},solarRGB:{value:new T.Vector3(1,.9,.73)},solarLevel:{value:0},solarMode:{value:0},skyLight:{value:1},dusk:{value:0},shadowPixel:{value:1/res}}
 Object.assign(uniforms,globals)
 const patched=new WeakMap()
 const applyLight=material=>{
   if(!material?.isMeshStandardMaterial)return material
   if(patched.has(material))return patched.get(material)
   const m=material.clone()
   m.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,globals)
    shader.vertexShader='varying vec3 realPos; \n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nrealPos=(modelMatrix*vec4(transformed,1.)).xyz;')
    shader.fragmentShader='varying vec3 realPos; \n'+sunlightGLSL+shader.fragmentShader
    .replace('#include <opaque_fragment>','vec3 worldN=inverseTransformDirection(normal,viewMatrix); outgoingLight+=diffuseColor.rgb*solarRGB*sunVisible(realPos,worldN)*1.92;\n#include <opaque_fragment>')
   }
   patched.set(m,m);patched.set(material,m);return m
 }
 let lastDoor=-1
 return (renderer,door)=>{
   const sky=home.sun
   if(!sky)return
   const on=sky.enabled&&!home.composite
   globals.solarMode.value=on?1:0;globals.skyLight.value=on?sky.sky:1
   globals.dusk.value=on?sky.warm:0;globals.solarLevel.value=on?sky.direct:0
   if(lastDoor===door&&!home.sunDirty)return
   lastDoor=door;home.sunDirty=false
   globals.solarDir.value.set(...sky.vector);globals.solarRGB.value.set(1.13,1-.32*sky.warm,.87-.49*sky.warm)
   scene.updateMatrixWorld(true)
   occluders.clear()
   function enqueue(o){
    let a=proxies.get(o)
    if(!a){a=new T.Mesh(o.geometry,depthMat);a.matrixAutoUpdate=false;proxies.set(o,a)}
    a.matrix.copy(o.matrixWorld);a.matrixWorldNeedsUpdate=true;occluders.add(a)
   }
   for(let o of objects)if(!o.userData.glass&&!o.userData.absent)enqueue(o)
   scene.traverseVisible(o=>{
     if(o.isMesh&&o.userData.pid&&!o.userData.shadow){
      o.material=Array.isArray(o.material)?o.material.map(applyLight):applyLight(o.material)
      enqueue(o)
     }
   })
   if(globals.solarLevel.value<.0001)return
   camera.position.copy(target).addScaledVector(globals.solarDir.value,span*2)
   camera.lookAt(target);camera.updateMatrixWorld(true)
   globals.solarMatrix.value.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
   const previous=renderer.getRenderTarget()
   renderer.setRenderTarget(rt);renderer.clear();renderer.render(occluders,camera);renderer.setRenderTarget(previous)
   globals.solarMap.value=rt.depthTexture
 }
}
