import {daylight,sunlightGLSL} from './daylight.mjs'
import {makeRoom} from './homes.mjs'
import * as T from './three.mjs'
import {create,pack,X,H,Z0,Z1,Z2} from './layout.mjs'
export {T,X,H,Z0,Z1,Z2}
export const tones={
 windowD:['dbe6ed',26],roller:['f0e7db',27],satin:['efeeea',28],taupe:['857a82',29],pepper:['524e54',30],mirrorD:['aab1af',31],cloth:['565458',19],milky:['b7cee0',20],marble:['eeeef3',21],wet:['54555b',22],bathTile:['f2f3f4',23],subTile:['f2eee7',24],fridge:['737378',25],graphite:['353438',7],stoneWhite:['e6e2d9',7],frontDoor:['70675d',5],oak:['eadcca',1],wall:['eeeae6',0],pvc:['fffefa',0],tile:['efede7',2],stone:['8a8178',3],granite:['88868a',3],slate:['625d57',4],ceil:['f3f0ed',0],track:['858786',0],trim:['faf8f4',0],gasket:['98918a',0],frame:['302f34',5],darkMetal:['4b4b4e',5],metal:['c6ccd2',6],steel:['9ba0a1',6],metalBlack:['17171a',5],nickel:['98999b',6],closet:['f5f2ea',7],wallShade:['b5b1a9',0],lacquer:['f4f2ef',7],appliance:['fafafa',7],alum:['cbced1',6],tag:['dde0e2',8],ceramic:['fffdf6',7],screen:['151820',9],door:['282529',5],vent:['7b7776',10],strip:['ffdc9f',11],led:['fff1c9',12],mirror:['9cabb1',13],washShadow:['a2a4a1',0],smoke:['302c28',14],glass:['aed9f6',15],frost:['b6d6df',16],city:['c6dff3',17],mountain:['c6dff3',18]
}
const vert=`
 attribute vec3 albedo;
 attribute float kind;
 attribute vec2 bake;
 varying vec3 vPos,vNorm,vCol;
 varying vec2 vUv,vBake;
 varying float vKind;
 void main(){
   vPos=(modelMatrix*vec4(position,1.)).xyz;
   vNorm=mat3(modelMatrix)*normal;
   vUv=uv;vBake=bake;vKind=kind;vCol=albedo;
   gl_Position=projectionMatrix*viewMatrix*vec4(vPos,1.);
 }
`
const frag=`
 precision highp float;
 ${sunlightGLSL}
 uniform sampler2D addedView,realSample,glossMap,kitchenRef;
 uniform mat4 glossProject;
 uniform float glossPass;
 uniform float hasView;
 varying vec3 vPos,vNorm,vCol;
 varying vec2 vUv,vBake;
 varying float vKind;
 uniform sampler2D illumination,skyA,skyB,skyC,reflection;
 uniform mat4 mirrorProject;
 uniform float hasReference,clipAt,mirrorAt,styleId,wallZ,halfW,depthZ,windowLow;
 uniform vec3 floorTint;
 uniform float lamps,over,openView,dim;
 float hash(vec2 p){
    vec3 t=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
    t+=dot(t,t.yzx+33.33);return fract((t.x+t.y)*t.z);
 }
 float noise(vec2 v){
   vec2 i=floor(v),f=fract(v); f=f*f*(3.-2.*f);
   return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);
 }
 float seam(vec2 uv,vec2 w){
   vec2 aa=fwidth(uv)+.00001;
   vec2 edge=.5-abs(fract(uv)-.5);
   return 1.-clamp(min((edge.x-w.x)/aa.x+.5,(edge.y-w.y)/aa.y+.5),0.,1.);
 }
 vec3 wood(vec2 q){
   float plank=floor(q.x/.147);
   vec2 grain=vec2(q.x,q.y+hash(vec2(plank,2.))*17.);
   vec2 tile=grain/vec2(.147,1.45);
   float shade=hash(floor(tile))-.5;
   float f=grain.x+.033*noise(grain*vec2(6.,1.3))+.0019*noise(grain*vec2(78.,6.));
   float fine=noise(vec2(f*414.,grain.y*5.3));
   float knot=noise(vec2(f*48.,grain.y*1.7));
   float mid=noise(vec2(f*200.,grain.y*2.2));
   float line=smoothstep(0.,1.,seam(tile,vec2(.0032,.00046)));
   return vec3(.884,.828,.758)+vec3(1.,1.,.95)*(.046*shade+.04*(fine-.5)+.029*(knot-.5)+.029*(mid-.5))-.13*line;
 }
 vec3 viewImage(vec3 d,vec3 pos){
   bool endW=abs(vNorm.z)>.5;
   float dx=endW?d.x:-d.z;
   vec2 uv=vec2(.5+dx*.62,.515+d.y*.54);
   uv+=vec2(endW?pos.x:-pos.z, pos.y-1.5)*.028;
   uv=clamp(uv,.002,.998);
   vec3 pix=endW?texture2D(skyA,uv).rgb:pos.z<0.?texture2D(skyB,vec2(uv.x,.104+.892*uv.y)).rgb:texture2D(skyC,uv).rgb;
   vec3 haze=mix(vec3(.54,.684,.715),vec3(.77,.884,.99),smoothstep(.25,.75,uv.y));
   if(hasReference<.5)return haze;
   pix=mix(pix,haze,smoothstep(.32,.57,abs(uv.x-.5))*.74);
   return mix(pix*.98+vec3(.149,.162,.16),vec3(.83,.915,1.),smoothstep(.77,.997,uv.y)*.66);
 }
 void main(){
  vec3 n=normalize(vNorm), p=vPos, V=normalize(cameraPosition-p), r=reflect(-V,n);
  if(p.z>clipAt||(glossPass>.5&&p.y<.025))discard;
  float f=pow(max(0.,1.-abs(dot(n,V))),3.);
  vec3 base=vCol;
  int m=int(floor(vKind+.2));
  vec2 q=abs(n.x)>.5?p.zy:abs(n.y)>.5?p.xz:p.xy;
  if(m==26){
    vec2 uv=vec2(.5+dot(vec2(.895,.447),p.xz-vec2(.45,-3.23))/1.624,(p.y-.187)/1.972);
    vec3 col=mix(vec3(.785,.838,.859),vec3(.76,.875,.975),smoothstep(.32,.865,uv.y));
    col+=.118*exp(-abs(uv.y-.546)*4.);
    if(hasView>.5)col=texture2D(addedView,clamp(uv,.001,.999)).rgb;
    gl_FragColor=vec4(skyShade(col)+lamps*vec3(.108,.094,.08)*f,1.);return;
  }
  if(m==27){
    float slat=.035*sin(p.y*479.)+.023*hash(floor(p.xy*217.));
    gl_FragColor=vec4(base*(.096+skyLight*.69+lamps*.241+slat),1.);return;
  }
  if(m==28){
    float grains=.048*(hash(floor(p.xy*538.))-.5);
    float edge=smoothstep(0.,.18,min(min(vUv.x,1.-vUv.x),min(vUv.y,1.-vUv.y)));
    vec3 col=mix(vec3(.62,.634,.635),vec3(.927,.90,.83),edge);
    gl_FragColor=vec4(col*(.059+.67*skyLight+.309*lamps+grains),.71+.162*f);return;
  }
  if(m==20){
    vec2 uv=vUv;
    float edge=smoothstep(.0,.093,min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y)));
    vec3 c=mix(vec3(1.,.926,.753),vec3(.42,.733,.985),smoothstep(.46,2.11,p.y));
    c=mix(c,vec3(.6,.63,.635),smoothstep(.1,.32,p.x)*.89);
    c+=vec3((noise(p.xy*3.)-.5)*.065+.03*(hash(floor(p.xy*681.))-.5));
    if(over>.5)c=mix(c,vec3(.73,.818,.85),.66);
    if(hasReference>.5&&styleId>.5&&styleId<1.5){
     float t=clamp((p.y-.52)/1.614,0.,1.);
     float sx=(p.x<0.?mix(.422,.444,t):.557)+clamp((abs(p.x)-.028)/.839,0.,1.)*mix(.139,.115,t)*(p.x<0.?-1.:1.);
     if(p.x<0.)sx=.541-clamp((-p.x-.029)/.831,0.,1.)*mix(.115,.092,t);
     vec3 pic=texture2D(realSample,vec2(sx,.523+.33*t)).rgb;
     c=mix(c,pic,.78);
    }
    if(hasView>.5){
      vec2 v=clamp(vec2(.5-V.x*.67,.50-V.y*.55)+vec2(p.x*.036,(p.y-1.44)*.044),.002,.998);
      c=mix(c,texture2D(addedView,v).rgb,.972);
    }
    gl_FragColor=vec4(skyShade(c)*(.89+.11*edge),1.);return;
  }
  if(m==19){
    float k=clamp(.49+.47*dot(n,normalize(vec3(.34,.08,1.))),0.,1.);
    gl_FragColor=vec4(base*(.64+.48*k)*(.075+.565*skyLight+.36*lamps)*(.82+.18*sin(4.*p.y)),1.);return;
  }
  if(m==25)base+=.043*r.y+.022*noise(p.xy*vec2(145.,6.));
  if(m==21||m==22||m==23||m==24){
    vec2 uv=q/(m==21?vec2(.58):m==22?vec2(.275):m==23?vec2(.47,.238):vec2(.276,.106));
    float edge=seam(uv,vec2(.0035,.004));
    base+=((m==22?.35:-.165)*edge+.032*(hash(floor(uv))-.5)+.047*(noise(q*57.)-.5));
    if(m==22)base*=1.-.49*exp(-5.1*length(vec2(abs(p.x)-halfW+.16,p.z-(depthZ+wallZ)*.5)));
    base+=.032*f;
  }
  if(m==17||m==18){gl_FragColor=vec4(skyShade(viewImage(-V,p)),1.);return;}
  if(m==16||m==15){
    vec3 img=viewImage(-V,p);
    float band=abs(fract((p.y-.26)/.305)-.5);
    float k=1.-smoothstep(.476,.499,band);
    float shade=smoothstep(0.,.13,min(min(vUv.x,1.-vUv.x),min(vUv.y,1.-vUv.y)*1.6));
    vec3 pane=mix(vec3(.69,.805,.843),vec3(.811,.90,.934),vUv.y);
    pane*=.87+.13*shade;
    pane+=.05*smoothstep(.65,1.,vUv.y)*lamps*vec3(1.,.7,.3);
    float frosted=m==16?k:0.;
    if(m==16&&p.z>.4&&p.z>1.48){
      float off=1.-smoothstep(2.25-.58*openView,2.27-.58*openView,p.z);
      frosted*=off;
    }
    img=mix(img,pane,frosted);
    gl_FragColor=vec4(skyShade(img)+.043*f,1.);return;
  }
  if(m==14){
    vec3 glass=mix(vec3(.19,.158,.113),vec3(.43,.419,.37),f);
    glass+=.086*smoothstep(.07,.25,abs(r.x))+.039*max(0.,r.y);
    glass+=vec3(.14,.164,.19)*smoothstep(-.3,.8,r.x);
    float bright=smoothstep(.09,.62,-r.x)*(1.-smoothstep(.17,.53,abs(r.y)))*(1.-smoothstep(.79,.96,-r.x));
    glass+=vec3(.053,.071,.09)*bright;
    float edge=smoothstep(.0,.095,min(min(vUv.x,1.-vUv.x),min(vUv.y,1.-vUv.y)*2.5));
    glass*=.79+.21*edge;
    gl_FragColor=vec4(glass,.55+.27*f);return;
  }
  if(m==1&&n.y>.5){
    base=wood(p.xz);
    if(styleId>.5)base=floorTint+(base-vec3(.884,.828,.758))*1.47;
    if(hasReference>.5&&styleId<1.5){
      vec2 uv=abs(fract((p.xz+vec2(.18,.8))*vec2(.82,.293))-.5)*2.;
      vec2 tileCoord=styleId<.5?vec2(.354+.28*uv.x,.024+.219*uv.y):vec2(.087+.235*uv.x,.009+.151*uv.y);
      vec3 oak=texture2D(realSample,tileCoord).rgb;
      vec3 low=.25*(texture2D(realSample,tileCoord+vec2(.006,.0)).rgb+texture2D(realSample,tileCoord-vec2(.006,.0)).rgb+texture2D(realSample,tileCoord+vec2(.013,.002)).rgb+texture2D(realSample,tileCoord-vec2(.013,.002)).rgb);
      base=mix(base,oak,styleId<.5?.22:.34)+(oak-low)*.93;
    }
  }
  if(m==2){
    vec2 uv=q/vec2(.067,.232);
    float b=seam(uv,vec2(.011,.0044));
    base=base*(1.-.23*clamp(b,0.,1.)+.018*(hash(floor(uv))-.5));
  }
  if(m==4){
    vec2 uv=mat2(.707,.707,-.707,.707)*q/.305;
    base+=.104*clamp(seam(uv,vec2(.0025)),0.,1.)+.065*(noise(q*11.)-.5)+.047*(hash(floor(uv))-.5);
  }
  if(m==30)base+=.16*(noise(q*206.)-.45)+.19*(hash(floor(q*635.))-.45);
  if(m==3)base+=(hash(floor(q*714.))-.5)*.185+(noise(q*158.)-.5)*.076;
  if(m==8){
    base*=1.-.47*step(.71,fract(p.y*147.));
    if(vUv.y>.83)base=vec3(.952,.593,.25);
  }
  if(m==10)base*=step(.28,fract(q.x*110.))*.6+.36;
  if(m==11||m==12){
    gl_FragColor=vec4(mix(vec3(.76,.756,.74)*(.13+.87*skyLight),base*1.06,lamps),1.);return;
  }
  vec3 light=texture2D(illumination,vBake).rgb;
  if(vBake.x<0.){
    light=vec3(.92,.22,.45);
    light.x*=.89+.1*n.y;
  }
  if(styleId>1.5&&styleId<2.5){
    float edge=min(min(abs(halfW-abs(p.x)),abs(depthZ-abs(p.z))),min(abs(p.y),abs(p.y-2.37)));
    float corner=min(abs(halfW-abs(p.x)),abs(depthZ-abs(p.z)));
    if(abs(n.y)<.5)corner=min(abs(p.y),abs(2.37-p.y));
    float shadow=1.-exp(-max(.0,corner)*9.);
    float daylight=1.-smoothstep(.0,depthZ*1.58,p.z+depthZ);
    light=vec3(.61+.38*shadow,.52*daylight*clamp(n.y-n.z*.35+.32,.0,1.),.43+.07*sin(p.z*2.2));
  }
  float ao=pow(max(light.r,.025),.92);
  float sky=pow(light.g,1.55), spot=light.b*light.b;
  float west=styleId>.5?1.-smoothstep(-depthZ,wallZ,p.z):1.-smoothstep(-1.52,.92,p.x);
  float bath=smoothstep(wallZ-.03,wallZ+.18,p.z);
  float daylight=1.0-.62*bath;
  vec3 indirect=mix(vec3(.30,.327,.367),vec3(.482,.495,.51),west)*daylight;
  indirect*=(1.+.12*n.y)*mix(vec3(.055,.073,.128),vec3(1.,1.-dusk*.12,1.-dusk*.16),skyLight);
  sky*=skyLight;
  float sunPatch=sunVisible(p,n);
  vec3 luminance=indirect*(.36+.64*ao)
   +vec3(.584,.683,.787)*sky*(.45+.55*ao)
   +lamps*(vec3(.25,.224,.193)*(.46+.54*ao)+vec3(1.02,.843,.64)*spot)*(.75+.25*ao);
  luminance*=.52+.48*smoothstep(.0,.90,ao);
  vec3 shaded=base*sqrt(max(vec3(.008),luminance));
  if(m==4&&p.z>3.34){
    vec2 pt=p.xz-vec2(-.62,4.324);
    float contact=1.-smoothstep(.17,.38,length(pt*vec2(1.,.76)));
    shaded*=1.-.61*contact;
    shaded*=1.-.24*(1.-smoothstep(.02,.34,length(p.xz-vec2(-.154,4.35))));
  }
  if(m==1&&styleId<.5){
    float rail=exp(-abs(p.z)*9.5);
    shaded*=1.-rail*(.045+.2*smoothstep(.55,.88,abs(p.x)));
  }
  if(m==0||m==7||m==1)shaded+=.006*(hash(floor(q*1400.))-.5);
  float windowLight=smoothstep(.02,.83,-r.x)*smoothstep(-.16,.21,r.y);
  if(m==1)shaded+=vec3(.045,.059,.068)*windowLight*ao;
  if(m==1&&over<.5&&n.y>.98&&glossPass<.5&&clipAt>10.){
    vec4 proj=glossProject*vec4(p,1.);
    vec2 uv=proj.xy/proj.w*.5+.5;
    float micro=noise(p.xz*vec2(380.,12.));
    uv.y+=.014*(micro-.5);
    vec3 env=vec3(0.);
    for(int i=0;i<6;i++){
      float theta=6.2831853*float(i)/6.;
      env+=texture2D(glossMap,clamp(uv+.017*vec2(cos(theta),sin(theta)),.01,.99)).rgb/6.;
    }
    float fresnel=pow(1.-max(0.,n.y*V.y),2.);
    shaded=mix(shaded,env,.041+.149*fresnel);
    shaded+=max(env-vec3(.59),0.)*(.13+.26*fresnel)*(.78+.32*micro);
  }
  if(m==29||m==30||m==31){
    float shine=pow(max(.0,dot(r,normalize(vec3(.117,.73,-.34)))),21.);
    shaded+=vec3(.93,.956,1.)*(.106*windowLight+.114*shine+.095*f)*(.19+.39*lamps+.42*skyLight);
    if(m==31)shaded=mix(shaded,vec3(.601,.599,.598)*(.06+.47*lamps+.47*skyLight)*(.935+.177*r.y+.08*sin(r.z*7.)),.62);
  }
  if(m==5)shaded+=.086*f+.024*max(0.,n.y);
  if(m==7||m==2)shaded+=.066*f+.036*windowLight;
  if(m==7&&vBake.x<0.&&((styleId<.5&&p.z>3.85&&p.x<.10)||(styleId>.5&&p.z>wallZ))){
   vec3 L=normalize((styleId<.5?vec3(-.699,2.215,3.816):vec3(halfW-.93,2.215,depthZ-.94))-p);
   float key=clamp(dot(L,n),0.,1.);
   float gloss=pow(clamp(dot(r,L),0.,1.),64.);
   shaded*=.61+.39*key+.07*n.y;
   shaded*=.78+.22*smoothstep(-.05,.16,p.y);
   shaded+=lamps*(.21*gloss+.053*pow(max(0.,r.y),13.));
   if(p.x<-.391&&p.y<.42)shaded*=.85+.15*smoothstep(4.42,4.79,8.71-p.z);
  }
  if(m==6){
    float hi=.5+.5*cos(7.*r.y+6.*r.z+2.*sin(9.*r.x));
    shaded=vec3(.776,.799,.82)*(.19+.31*hi+.33*smoothstep(-.16,.12,r.y)+.18*windowLight+.29*pow(hi,22.));
    shaded*=.71+.29*ao;
  }
  if(m==9){
    shaded+=vec3(.08,.113,.135)*(.12+.66*windowLight+1.1*f+.49*pow(max(.0,r.y),2.));
    shaded+=.018*(.6+.4*sin(r.x*19.+r.y*10.));
    if(p.x>.635&&p.x<.81&&abs(p.y-.438)<.196&&abs(p.z-1.017)<.196){
     float rad=length(p.yz-vec2(.438,1.017));
     float spot=pow(max(.0,dot(r,normalize(vec3(-1.0,.38,.3)))),6.);
     float rim=1.-smoothstep(.012,.032,abs(rad-.134));
     shaded+=vec3(.16,.173,.182)*(rim*.55+spot*.82);
     shaded*=.6+.4*smoothstep(-.84,.11,r.y);
    }
  }
  if(m==13){
    shaded=mix(shaded,vec3(.69,.685,.638),.31);
    shaded+=vec3(.037,.056,.087)*smoothstep(-.16,.24,r.y)+.037*sin(12.*r.x);
    if(abs(mirrorAt-p.z)<.003&&clipAt>10.&&n.z<-.9){
     vec4 projected=mirrorProject*vec4(p,1.);
     vec2 uv=projected.xy/projected.w*.5+.5;
     vec3 refl=texture2D(reflection,uv).rgb;
     shaded=mix(shaded,refl*vec3(.925,.94,.95),.92);
    }
  }
  // Photograph the appliance fronts onto their respective surfaces only.
  if(hasReference>.5 && styleId<1.5 && n.x<-.16 && p.x>.68 && p.x<1.01 && p.y>.014 && p.y<1.49){
    bool heim=styleId<.5;
    float along=heim?p.z:p.z-(wallZ-2.41);
    vec2 st=vec2((along-(heim?.71:.59))/(heim?.614:.59),(p.y-.016)/.837);
    vec2 uv=vec2(-1.);
    float amt=0.;
    if(min(st.x,st.y)>0.&&max(st.x,st.y)<1.){
      float s=st.x,t=st.y;
      if(heim){
        uv=vec2(mix(mix(290.,275.,t),420.,s),mix(565.,400.,t))/vec2(853.,640.);
        amt=.88;
      }else{
        uv=mix(vec2(121.,mix(492.,329.,t)),vec2(201.,mix(446.,317.,t)),s)/vec2(620.,465.);
        amt=(t>.838||s>.662)?.84:.0;
      }
    }
    if(heim&&along>.122&&along<.647&&p.y<1.478&&p.x>.81&&p.x<.83){
      float s=(along-.122)/.525,t=(p.y-.031)/1.447;
      uv=vec2(mix(mix(167.,110.,t),mix(269.,241.,t),s),mix(558.,249.,t))/vec2(853.,640.);
      amt=.89;
    }
    if(!heim&&along>1.878&&along<2.39&&p.y<1.233&&p.x>.936&&p.x<.957){
      float s=(along-1.878)/.512,t=(p.y-.023)/1.212;
      uv=vec2(mix(267.,306.,s),mix(mix(408.,392.,s),253.,t))/vec2(620.,465.);
      amt=.87;
    }
    if(amt>0.&&uv.y<1.){
      vec3 scan=texture2D(kitchenRef,vec2(uv.x,1.-uv.y)).rgb;
      shaded=mix(shaded,scan*sqrt(max(vec3(.012),luminance))*1.113,amt);
      if(m==9||m==6)shaded+=vec3(.046,.049,.055)*pow(max(0.,r.y),3.);
    }
  }
  if(over>.5){
    shaded=mix(shaded,base*(.67+.31*ao),.49);
    if(n.y>.95&&p.y>2.332&&p.y<2.34)shaded=mix(shaded,vec3(.268,.294,.296),.75);
  }
  if(over>.5)shaded*=.40+.60*max(skyLight,lamps*.93);
  if(m==6||m==9||m==13)shaded*=.20+.80*max(skyLight,lamps);
  vec3 beam=solarRGB*sunPatch;
  shaded=shaded+beam*(.20+base*.78)*(1.-clamp(shaded-.29,0.,.83));
  gl_FragColor=vec4(shaded,1.);
 }
`
export async function world(scene,home){
 const {pieces,rigs}=makeRoom(home),atlas=home.generic?null:pack(pieces)
 const loader=new T.TextureLoader()
 const hasPhotos=!!home.photos?.length&&!home.generic&&!home.doryong
 const [sample,kitchen]=!hasPhotos?[null,null]:await Promise.all((home.heim?[5,8]:[7,10]).map(i=>loader.loadAsync('/tour/'+home.dir+'/'+i+'.jpg')))
 const gloss=new T.WebGLRenderTarget(416,312,{generateMipmaps:false})
 const tex=home.generic?[new T.DataTexture(new Uint8Array([213,63,109,255]),1,1)]:await Promise.all((home.heim&&hasPhotos?['light.png','10.jpg','11.jpg','12.jpg']:['light.png']).map(n=>loader.loadAsync('/tour/'+home.dir+'/'+n)))
 tex[0].needsUpdate=true
 tex[0].flipY=false;tex[0].generateMipmaps=false;tex[0].minFilter=T.LinearFilter
 const rt=new T.WebGLRenderTarget(768,768,{generateMipmaps:false})
 const virtual=new T.PerspectiveCamera()
 virtual.matrixAutoUpdate=false
 const uniforms={hasReference:{value:+hasPhotos},kitchenRef:{value:kitchen},realSample:{value:sample},glossPass:{value:0},glossProject:{value:new T.Matrix4()},glossMap:{value:null},addedView:{value:null},hasView:{value:0},styleId:{value:home.heim?0:home.modern?1:home.doryong?3:2},wallZ:{value:home.front},depthZ:{value:home.end},halfW:{value:home.X},windowLow:{value:0},floorTint:{value:new T.Vector3(...(home.tint||[.631,.61,.559]))},reflection:{value:rt.texture},mirrorProject:{value:new T.Matrix4()},clipAt:{value:100},mirrorAt:{value:0},illumination:{value:tex[0]},skyA:{value:tex[1]||tex[0]},skyB:{value:tex[2]||tex[0]},skyC:{value:tex[3]||tex[0]},lamps:{value:1},over:{value:0},openView:{value:0},dim:{value:0}}
 const mats=[false,true].map(t=>new T.ShaderMaterial({vertexShader:vert,fragmentShader:frag,uniforms,transparent:t,side:T.DoubleSide,depthWrite:!t}))
 const batches={}
 function basin(p){
  const {w,h,d}=p
  let points=[],indices=[],steps=52
  for(let [s,v] of [[.001,-.335],[.57,-.329],[.82,-.125],[1,-.033],[1,.002],[.84,.004],[.81,-.025],[.66,-.114],[.09,-.154],[.001,-.154]]){
    for(let i=0;i<steps;i++){
     let a=i*2*Math.PI/steps,f=x=>Math.sign(x)*Math.pow(Math.abs(x),.55)
     points.push(w*.5*s*f(Math.sin(a)),v,d*.5*s*f(Math.cos(a)))
    }
  }
  for(let i=0;i<9;i++)for(let j=0;j<steps;j++){
    let a=i*steps+j,b=i*steps+(j+1)%steps
    indices.push(a,b,a+steps,b,b+steps,a+steps)
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(indices);g.computeVertexNormals();return g
 }
 for(let p of pieces){
  const {x,y,z,w,h,d,m,g,axis}=p
  let o
  if(p.kind==='b')o=new T.BoxGeometry(w,h,d)
  if(p.kind==='tri'){
    o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(p.tri,3));o.setIndex(y>0?[2,0,1]:[2,1,0]);o.computeVertexNormals()
  }
  if(p.kind==='p'){
   o=new T.PlaneGeometry(w,h)
   if(p.orient==='x')o.rotateY(Math.PI/2)
  }
  if(p.kind==='o')o=new T.SphereGeometry(1,28,20).scale(w/2,h/2,d/2)
  if(p.kind==='t')o=new T.TubeGeometry(new T.CatmullRomCurve3(p.pts.map(v=>new T.Vector3(...v))),26,w,8,false)
  if(p.kind==='c'){
   o=new T.CylinderGeometry(w*p.rt,w,h,28)
   if(axis==='x')o.rotateZ(Math.PI/2)
   if(axis==='z')o.rotateX(Math.PI/2)
  }
  if(p.kind==='r'){
   o=new T.TorusGeometry(w,h,10,44).scale(1,p.sq,1)
   if(axis==='y')o.rotateX(-Math.PI/2)
   if(axis==='x')o.rotateY(Math.PI/2)
  }
  if(p.kind==='basin')o=basin(p)
  if(!o)throw Error(p.kind)
  if(p.yaw)o.rotateY(p.yaw)
  o.translate(x,y,z)
  const [rgb,kind]=tones[m],color=[0,2,4].map(i=>parseInt(rgb.slice(i,i+2),16)/255)
  const glass=['milky','glass','city','mountain','frost','smoke','satin','windowD'].includes(m)
  const key=(g||'fixed')+(glass?'.glass':'')
  const b=batches[key]??={xyz:[],normal:[],uv:[],bake:[],colors:[],kinds:[],indices:[],g,glass,smoke:m==='smoke'||m==='satin'}
  let base=b.xyz.length/3,n=o.attributes.position.count
  for(let i=0;i<n;i++){
    let q=p.uv?.[i>>2]
    if(q)b.bake.push((q.x+.5+(i%2)*(q.tw-1))/atlas.width,(q.y+.5+((i>>1)%2)*(q.th-1))/atlas.height)
    else b.bake.push(-1,-1)
    b.colors.push(...color);b.kinds.push(kind)
    b.uv.push(o.attributes.uv?.getX(i)??0,o.attributes.uv?.getY(i)??0)
  }
  b.xyz.push(...o.attributes.position.array);b.normal.push(...o.attributes.normal.array)
  for(let i of o.index.array)b.indices.push(i+base)
  o.dispose()
 }
 let objects=[]
 for(let data of Object.values(batches)){
   let geometry=new T.BufferGeometry()
   for(let [name,values,size] of [['position',data.xyz,3],['normal',data.normal,3],['uv',data.uv,2],['bake',data.bake,2],['albedo',data.colors,3],['kind',data.kinds,1]])geometry.setAttribute(name,new T.Float32BufferAttribute(values,size))
   geometry.setIndex(data.indices)
   const o=new T.Mesh(geometry,mats[+data.smoke]);o.name=String(data.g);o.userData.glass=data.glass;o.userData.original=o.material
   scene.add(o);objects.push(o)
 }
 const lights=[]
 // Soft contact perimeter anchors the cutaway to the background.
 const shadowPlane=new T.Mesh(new T.PlaneGeometry(home.W+5,home.D+5),new T.ShaderMaterial({
   transparent:true,depthWrite:false,
   vertexShader:'varying vec2 local;void main(){local=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec2 local;void main(){vec2 d=max(abs(local)-vec2('+home.X.toFixed(3)+','+(home.D/2).toFixed(3)+'),vec2(0.));float f=length(d);gl_FragColor=vec4(.047,.108,.107,.25*exp(-3.2*f)+.25*exp(-12.*f));}'
 }))
 shadowPlane.rotation.x=-Math.PI/2
 shadowPlane.position.set(.02,-.13,home.mid)
 scene.add(shadowPlane)
 const c=document.createElement('canvas');c.width=c.height=128
 let ctx=c.getContext('2d'),rad=ctx.createRadialGradient(64,64,0,64,64,64)
 for(let [v,a] of [[0,.74],[.1,.35],[.28,.092],[.6,.026],[1,0]])rad.addColorStop(v,'rgba(255,222,167,'+a+')')
 ctx.fillStyle=rad;ctx.fillRect(0,0,128,128)
 const sm=new T.SpriteMaterial({map:new T.CanvasTexture(c),transparent:true,opacity:.43,depthWrite:false,blending:T.AdditiveBlending})
 for(let p of pieces.filter(p=>p.m==='led'&&p.g==='roof')){
   let g=new T.Sprite(sm);g.position.set(p.x,p.y-.004,p.z);g.scale.set(.59,.59,1);scene.add(g);lights.push(g)
 }
 const matte=new T.MeshBasicMaterial({colorWrite:false,side:T.DoubleSide})
 const projectSun=daylight(scene,home,uniforms,objects)
 home.interactive=objects.filter(o=>['worktop','oldDrawer','curtainLeft','curtainRight','roller'].includes(o.name))
 home.sightline=photo=>{const t=uniforms.addedView.value;if(t)t.dispose();uniforms.addedView.value=photo?new T.Texture(photo):null;uniforms.hasView.value=photo?1:0;if(photo)uniforms.addedView.value.needsUpdate=true}
 return (over,cam,door,lit,openView,renderer,camera)=>{
  shadowPlane.visible=over;uniforms.lamps.value=lit;uniforms.over.value=+over;uniforms.openView.value=openView
  sm.opacity=lit*.51
  for(let s of lights)s.visible=!over&&!home.composite&&lit>.01
  for(let o of objects){
   let n=o.name
   o.material=home.composite?matte:o.userData.original;o.renderOrder=home.composite?-10:0
   if(n==='roller'){o.scale.y=.023+1.935*home.fixture.curtain;o.position.y=2.189*(1-o.scale.y)}
   if(n==='worktop')o.position.x=home.fixture.slide
   if(n==='curtainLeft'||n==='curtainRight'){
     const sign=n==='curtainLeft'?-1:1
     o.scale.x=1+home.fixture.curtain*4.85
     o.position.x=sign*(home.W*.28*(1-o.scale.x)-home.fixture.curtain*.463)
   }
   o.userData.absent=false
   if(n==='oldDrawer'&&home.drawerOut){o.visible=false;o.userData.absent=true;continue}
   if(rigs[n]){
     o.position.x=rigs[n].bath?rigs[n].move*(1-door):rigs[n].move*door
     if(rigs[n].bath&&door<.01){o.visible=false;o.userData.absent=true;continue}
   }
   o.visible=!over||!(['roof','view','track','jamb'].includes(n)||n.startsWith('pane')||
    n==='west'&&cam.x<.2||n==='east'&&cam.x>-.2||(n==='north'||n==='roller'||n==='curtainLeft'||n==='curtainRight')&&cam.z<home.mid||n==='end'&&cam.z>home.mid)
  }
  projectSun(renderer,door)
  if(home.composite)return
  uniforms.mirrorAt.value=0
  if(!over){
    virtual.projectionMatrix.copy(camera.projectionMatrix)
    virtual.projectionMatrixInverse.copy(camera.projectionMatrixInverse)
    virtual.matrix.makeScale(1,-1,1).setPosition(0,.009,0).multiply(camera.matrixWorld)
    virtual.matrixWorldNeedsUpdate=true
    virtual.updateMatrixWorld(true)
    uniforms.glossProject.value.multiplyMatrices(virtual.projectionMatrix,virtual.matrixWorldInverse)
    uniforms.glossMap.value=null;uniforms.glossPass.value=1
    renderer.setRenderTarget(gloss);renderer.render(scene,virtual);renderer.setRenderTarget(null)
    uniforms.glossPass.value=0;uniforms.glossMap.value=gloss.texture
  }
  // Draw only the mirror plane in the current room. Reflections share the main camera projection.
  let plane=home.doryong?-90:home.heim?(cam.x<.24&&cam.z>3.32?4.371:4.149):home.front-.027
  const area=!home.heim?new T.Box3(new T.Vector3(home.a,.047,plane),new T.Vector3(home.b,2.08,plane)):plane>4.3?new T.Box3(new T.Vector3(-.85,1.3,plane),new T.Vector3(-.34,2.18,plane)):new T.Box3(new T.Vector3(.616,.06,plane),new T.Vector3(.995,2.25,plane))
  const frustum=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  uniforms.mirrorAt.value=0
  if(!over&&cam.z<plane&&frustum.intersectsBox(area)){
    virtual.projectionMatrix.copy(camera.projectionMatrix)
    virtual.projectionMatrixInverse.copy(camera.projectionMatrixInverse)
    virtual.matrix.makeScale(1,1,-1).setPosition(0,0,2*plane).multiply(camera.matrixWorld)
    virtual.matrixWorldNeedsUpdate=true
    virtual.updateMatrixWorld(true)
    uniforms.mirrorProject.value.multiplyMatrices(virtual.projectionMatrix,virtual.matrixWorldInverse)
    uniforms.clipAt.value=plane-.002
    uniforms.reflection.value=null
    renderer.setRenderTarget(rt)
    renderer.render(scene,virtual)
    renderer.setRenderTarget(null)
    uniforms.clipAt.value=100
    uniforms.mirrorAt.value=plane
    uniforms.reflection.value=rt.texture
  }
 }
}
