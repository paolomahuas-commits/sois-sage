// Rendu : matériaux, volume de lumière, reflets, feu, poussière, chaîne de post-traitement.
import * as T from 'three';
export const Q={niveau:'moyen',
  bas:{px:.75,msaa:0,ombre:512,lune:1024,ao:false,flocons:900,sapins:.55,bloom:3,miroir:0},
  moyen:{px:1,msaa:4,ombre:1024,lune:2048,ao:true,flocons:1800,sapins:.8,bloom:4,miroir:.5},
  haut:{px:1.25,msaa:4,ombre:2048,lune:4096,ao:true,flocons:3000,sapins:1,bloom:5,miroir:.75},
  get v(){return this[this.niveau]}};
export const U={temps:{value:0},vent:{value:1},lampePos:{value:new T.Vector3()},lampeDir:{value:new T.Vector3(0,0,-1)},lampeOn:{value:1},ambiance:{value:new T.Color(.05,.07,.1)},
  // volume de lumière : éclairage indirect de toute la pièce, calculé à l'ouverture du lieu
  vol:{value:null},volO:{value:new T.Vector3()},volS:{value:new T.Vector3(1,1,1)},volN:{value:new T.Vector4(1,1,.4,0)},volG:{value:new T.Vector4(1,0,0,0)},volR:{value:1},
  mir:{value:null},mirR:{value:new T.Vector2(1,1)},mirK:{value:0}};
{const t=new T.Data3DTexture(new Uint8Array([0,0,0,0]),1,1,1);t.needsUpdate=true;U.vol.value=t;const m=new T.DataTexture(new Uint8Array([0,0,0,255]),1,1);m.needsUpdate=true;U.mir.value=m;U.mirVide=m}
const LM=new T.LoadingManager();let nTex=0;LM.onStart=()=>nTex=1;LM.onLoad=()=>nTex=0;export const texturesPretes=()=>new Promise(r=>{const f=()=>nTex?setTimeout(f,30):r();setTimeout(f,0)});
const tl=new T.TextureLoader(LM),cache={};let aniso=4;
export function texture(n,srgb,rep=true){globalThis.USAGES?.add(n);const k=n+srgb;if(cache[k])return cache[k];const t=cache[k]=tl.load('assets/tex/'+n,()=>{},undefined,()=>console.warn('texture absente',n));
  if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=aniso;if(srgb)t.colorSpace=T.SRGBColorSpace;return t}
const VOLUME=`uniform highp sampler3D uVol;uniform vec3 uVolO,uVolS;uniform vec4 uVolN,uVolG;uniform float uVolR;
vec3 volE(vec3 p,vec3 n,vec3 ng){vec3 q=(p+ng*uVolN.z-uVolO)*uVolS;float nz=uVolN.x,z=clamp(q.z*nz,.5,nz-.5),t=nz*uVolN.y;vec3 e=vec3(0.);
 {vec4 a=texture(uVol,vec3(q.xy,z/t)),d=texture(uVol,vec3(q.xy,(z+nz)/t));e+=a.rgb*max(0.,1.+dot(d.xyz,n))*uVolG.x;}
 if(uVolN.y>2.5){vec4 a=texture(uVol,vec3(q.xy,(z+nz*2.)/t)),d=texture(uVol,vec3(q.xy,(z+nz*3.)/t));e+=a.rgb*max(0.,1.+dot(d.xyz,n))*uVolG.y;}
 if(uVolN.y>4.5){vec4 a=texture(uVol,vec3(q.xy,(z+nz*4.)/t)),d=texture(uVol,vec3(q.xy,(z+nz*5.)/t));e+=a.rgb*max(0.,1.+dot(d.xyz,n))*uVolG.z;}
 return e;}`;
export const BRUIT=`
float h31(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float vn3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
// options : givre (neige déposée), tri (triplanaire en repère objet), brillant (scintillement), vent, delave (variation à grande échelle)
export function habille(m,o={}){
  const tri=o.tri?texture(o.tri+'_n.jpg'):null;
  m.onBeforeCompile=s=>{
    s.uniforms.uT=U.temps;s.uniforms.uVent=U.vent;s.uniforms.uGivre={value:o.givre||0};s.uniforms.uVol=U.vol;s.uniforms.uVolO=U.volO;s.uniforms.uVolS=U.volS;s.uniforms.uVolN=U.volN;s.uniforms.uVolG=U.volG;s.uniforms.uVolR=U.volR;if(o.miroir){s.uniforms.uMir=U.mir;s.uniforms.uMirR=U.mirR;s.uniforms.uMirK=U.mirK}if(tri){s.uniforms.uTri={value:tri};s.uniforms.uTriE={value:o.triE||2}}
    s.vertexShader='varying vec3 vWP;varying vec3 vWN;varying vec3 vOP;varying vec3 vON;uniform float uT;uniform float uVent;\n'+s.vertexShader
      .replace('#include <begin_vertex>',`#include <begin_vertex>
        ${o.vent?`{vec3 bp=(modelMatrix*${''}vec4(0.,0.,0.,1.)).xyz;
          #ifdef USE_INSTANCING
          bp=(instanceMatrix*vec4(0.,0.,0.,1.)).xyz;
          #endif
          float k=${o.vent===2?'color.r':'uv.y'};transformed.xz+=k*k*${o.vent===2?'.05':'.035'}*uVent*vec2(sin(uT*1.3+bp.x*.7+position.y*2.),cos(uT*1.1+bp.z*.6+position.y*1.7));}`:''}`)
      .replace('#include <project_vertex>',`#include <project_vertex>
        {vec4 w_=vec4(transformed,1.);vec3 n_=objectNormal;
        #ifdef USE_INSTANCING
        w_=instanceMatrix*w_;n_=mat3(instanceMatrix)*n_;
        #endif
        vWP=(modelMatrix*w_).xyz;vWN=normalize(mat3(modelMatrix)*n_);vOP=position;vON=normal;}`);
    s.fragmentShader='varying vec3 vWP;varying vec3 vWN;varying vec3 vOP;varying vec3 vON;uniform float uGivre;uniform float uT;\n'+(tri?'uniform sampler2D uTri;uniform float uTriE;\n':'')+(o.miroir?'uniform sampler2D uMir;uniform vec2 uMirR;uniform float uMirK;\n':'')+BRUIT+VOLUME+'\n'+s.fragmentShader
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
        float neige_=${o.brillant?'1.':'0.'};
        ${tri?`{vec3 b=pow(abs(vON),vec3(4.));b/=b.x+b.y+b.z;vec3 q=vOP*uTriE;vec2 a=(texture2D(uTri,q.zy).xy*2.-1.)*b.x+(texture2D(uTri,q.xz).xy*2.-1.)*b.y+(texture2D(uTri,q.xy).xy*2.-1.)*b.z;vec3 t_=normalize(cross(normal,vec3(.3,.9,.2)));vec3 b_=cross(normal,t_);normal=normalize(normal+(t_*a.x+b_*a.y)*${(o.triF||.8).toFixed(2)});}`:''}
        ${o.delave?`{float g=vn3(vWP*.55)*.6+vn3(vWP*1.9)*.4;diffuseColor.rgb*=mix(${(1-o.delave).toFixed(2)},1.12,g);}`:''}
        ${o.givre?`{float g=vn3(vWP*3.1)*.55+vn3(vWP*9.)*.45;float k=smoothstep(.42,.70,normalize(vWN).y+(g-.5)*.75)*uGivre;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.66,.72,.80),k);roughnessFactor=mix(roughnessFactor,.88,k);metalnessFactor*=1.-k;neige_=max(neige_,k);}`:''}`)
      .replace('#include <lights_fragment_begin>',`#include <lights_fragment_begin>
        vec3 nMo=inverseTransformDirection(normal,viewMatrix),vEc=volE(vWP,nMo,normalize(vWN));
        #if defined(RE_IndirectDiffuse)
        vec3 irrAv=irradiance+vEc;
        #endif
        ${o.sss?`{float w=.5;reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(.9,.18,.10)*vEc*.10;}`:''}`)
      .replace('#include <lights_fragment_maps>',`#include <lights_fragment_maps>
        #if defined(RE_IndirectDiffuse)
        irradiance=irrAv;
        #endif
        #if defined(USE_ENVMAP)&&defined(RE_IndirectSpecular)
        radiance*=clamp(dot(vEc,vec3(.3,.59,.11))/uVolR,.04,2.2);
        ${o.miroir?`if(uMirK>0.){vec3 nv=normal-normalize(vNormal);vec2 mu=vec2(gl_FragCoord.x/uMirR.x,1.+gl_FragCoord.y/uMirR.y)+nv.xy*.055*${(o.miroir===true?1:o.miroir).toFixed(2)};radiance=mix(radiance,textureLod(uMir,clamp(mu,.002,.998),clamp(material.roughness*13.,.0,6.)).rgb,uMirK);}`:''}
        #endif`)
      .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
        ${o.brillant||o.givre?`{float d=length(vViewPosition);if(d<11.){vec3 c=floor(vWP*105.);float a=h31(c),b=h31(c+17.);float e=pow(fract(a*7.+dot(normalize(vViewPosition),vec3(a,b,a*b))*9.),46.);reflectedLight.directSpecular+=reflectedLight.directDiffuse*e*step(.84,b)*13.*neige_*(1.-d/11.);}}`:''}`);
  };m.customProgramCacheKey=()=>JSON.stringify(o)+(m.type);return m}
const MATS={};export const JAQ={t:null}; // planche des couvertures de jeux, dessinée au démarrage (objets.js)
export function mat(n){if(MATS[n])return MATS[n];
  const std=(t,e={},o={})=>habille(new T.MeshStandardMaterial({map:texture(t+'_c.jpg',true),normalMap:texture(t+'_n.jpg'),roughnessMap:texture(t+'_a.jpg'),metalnessMap:e.metal?texture(t+'_a.jpg'):null,metalness:e.metal?1:0,roughness:e.r??1,vertexColors:true,color:e.c??0xffffff,normalScale:new T.Vector2(e.n??1,e.n??1),side:e.side??T.FrontSide,envMapIntensity:e.env??1}),o);
  const uni=(c,e={},o={})=>habille(new T.MeshStandardMaterial({color:c,roughness:e.r??.8,metalness:e.m??0,vertexColors:true,emissive:e.em??0,emissiveIntensity:e.ei??1,transparent:!!e.op,opacity:e.op??1,side:e.side??T.FrontSide,depthWrite:!e.op}),o);
  const D={
    neige:()=>std('neige',{n:1.1},{brillant:1}),sol_neige:()=>std('neige',{n:1.5},{brillant:1,delave:.22}),
    planches:()=>std('planches',{},{givre:.55,delave:.3}),planches_int:()=>std('planches',{c:0xc9b8a4},{delave:.3}),pierre:()=>std('pierre',{},{givre:.8,delave:.25}),pierre_int:()=>std('pierre',{},{delave:.35}),
    ecorce:()=>std('ecorce',{},{givre:.5}),metal:()=>std('metal',{metal:1},{givre:.7}),metal_int:()=>std('metal',{metal:1},{}),bois:()=>std('bois',{},{delave:.15}),bois_clair:()=>std('bois',{c:0xffe2bd},{delave:.2}),bois_ext:()=>std('bois',{c:0x9a8d80},{givre:.8}),
    papier:()=>std('papier',{},{delave:.3}),papier_rose:()=>std('papier',{c:0xffb8a6},{delave:.3}),
    tissu:()=>std('tissu',{side:T.DoubleSide}),tissu_ext:()=>std('tissu',{side:T.DoubleSide},{givre:.6}),
    noir:()=>{const m=uni(0x020203,{r:.92});m.envMapIntensity=.15;return m},creme:()=>uni(0xb9ad95,{r:.7}),laiton:()=>uni(0xb8893a,{r:.30,m:.95}),fonte:()=>uni(0x15161a,{r:.55,m:.6}),peau_neige:()=>uni(0xffffff),
    verre_nuit:()=>uni(0x0a0d13,{r:.07,m:.0}),verre:()=>uni(0x9fb4c8,{r:.05,op:.10}),glace:()=>uni(0x8fb2cc,{r:.12,op:.55}),
    fenetre:()=>uni(0x181009,{r:.3,em:0xffa04a,ei:.0}),bougie:()=>uni(0xcfc3a4,{r:.5,em:0x6b3510,ei:.5}),flamme:()=>{const m=new T.MeshBasicMaterial({color:new T.Color(9,4.4,1.3),vertexColors:false,fog:false});return m},
    papier_blanc:()=>uni(0xb8b09c,{r:.9,side:T.DoubleSide}),sang:()=>uni(0x1c0203,{r:.25})};
  Object.assign(D,{marbre:()=>std('marbre',{n:.35},{miroir:1}),marbre_mur:()=>std('marbreuni',{n:.35,c:new T.Color(1.25,1.2,1.15)},{delave:.1}),moquette:()=>std('moquette',{},{delave:.25}),moquette_bleue:()=>std('laine',{c:0x26324a},{delave:.3}),moquette_grise:()=>std('laine',{c:0x4a463f},{delave:.3}),lino:()=>std('lino',{n:.6},{miroir:.8,delave:.2}),
    parquet:()=>std('parquet',{n:.7},{miroir:.8,delave:.2}),parquet_mat:()=>std('parquet',{},{delave:.25}),boiserie:()=>std('boiserie',{c:new T.Color(2.1,1.9,1.75)},{delave:.2}),boiserie_claire:()=>std('boiserie',{c:new T.Color(3.0,2.6,2.2)},{delave:.2}),laque:()=>std('laque',{c:new T.Color(1.7,1.6,1.5)},{delave:.15}),plafondblanc:()=>std('plafondblanc',{},{delave:.2}),beton:()=>std('beton',{},{delave:.4}),beton_mouille:()=>std('beton',{r:.34,n:.8,c:0x9a9a98},{delave:.4,miroir:1}),brique:()=>std('brique',{},{delave:.35}),
    velours:()=>std('velours',{side:T.DoubleSide},{delave:.2}),velours_rouge:()=>std('velours',{side:T.DoubleSide,c:0x9c1218},{delave:.25}),peluche:()=>std('peluche',{},{delave:.15}),jacquard:()=>std('jacquard',{},{delave:.2}),papier_vert:()=>std('jacquard',{c:0x5d6f58},{delave:.3}),papier_or:()=>std('motif',{c:0xd0a869},{delave:.3}),papier_bleu:()=>std('motif',{c:0x4c5f7a},{delave:.3}),cuir:()=>std('cuir',{},{delave:.15}),rouille:()=>std('rouille',{metal:1},{delave:.3}),rideau_fer:()=>std('rideau',{metal:0,r:.8},{delave:.25}),laine:()=>std('laine',{},{}),drap:()=>std('laine',{side:T.DoubleSide,n:.5},{delave:.1}),
    peint:()=>uni(0xffffff,{r:.55}),brillant:()=>uni(0xffffff,{r:.16}),plastique:()=>uni(0xffffff,{r:.32}),caoutchouc:()=>uni(0x0c0c0c,{r:.7}),chrome:()=>uni(0xbfc3c8,{r:.18,m:1}),or:()=>uni(0xd6a24a,{r:.24,m:1}),boule:()=>uni(0xffffff,{r:.09,m:.85}),carton:()=>uni(0xffffff,{r:.92}),miroir_mur:()=>uni(0xdfe5e8,{r:.03,m:1}),vitrine:()=>uni(0xbfd0d8,{r:.03,op:.13}),suie:()=>uni(0x070606,{r:.98}),
    ampoule:()=>{const m=new T.MeshBasicMaterial({color:new T.Color(6,4.0,2.0),vertexColors:true});return m},neon:()=>new T.MeshBasicMaterial({color:new T.Color(3.4,3.7,3.9),vertexColors:true}),lampe_abat:()=>uni(0xd8b98a,{r:.8,em:0xffa050,ei:.9,side:T.DoubleSide}),lampe_eteinte:()=>uni(0xb8a88e,{r:.85,side:T.DoubleSide}),braise:()=>new T.MeshBasicMaterial({color:new T.Color(2.6,.55,.08),vertexColors:true}),sortie:()=>new T.MeshBasicMaterial({color:new T.Color(.12,.95,.32),vertexColors:true}),voyant:()=>new T.MeshBasicMaterial({color:new T.Color(2.4,.1,.05),vertexColors:true}),jaquettes:()=>habille(new T.MeshStandardMaterial({map:JAQ.t,roughness:.42,vertexColors:true}),{})});
  if(!D[n])throw Error('matériau inconnu '+n);const m=D[n]();m.name=n;return MATS[n]=m}
const mv=(e,o)=>habille(new T.MeshPhysicalMaterial({vertexColors:true,...e}),o),ms=(e,o)=>habille(new T.MeshStandardMaterial({vertexColors:true,...e}),o||{});
export const matModele={
  noel_velours:mv({roughness:.9,color:new T.Color(.52,.36,.36),sheen:.35,sheenColor:new T.Color(.32,.03,.03),sheenRoughness:.5},{tri:'velours',triE:5.5,triF:.9}),
  noel_peau:mv({roughness:.50,color:new T.Color(.86,.80,.78),clearcoat:.12,clearcoatRoughness:.35},{tri:'cuir',triE:7,triF:.62,sss:1}),noel_cuir:ms({roughness:.46},{tri:'cuir',triE:4,triF:.8}),noel_dents:ms({roughness:.26},{}),noel_oeil:ms({roughness:.03},{}),noel_laiton:ms({roughness:.42,metalness:.9},{tri:'metal',triE:4,triF:.5}),noel_fourrure:ms({roughness:1},{tri:'peluche',triE:6,triF:1}),
  noel_poil:(()=>{const m=ms({side:T.DoubleSide,alphaTest:.34,roughness:.82},{});const t=texture('poils.png',true,false);t.flipY=false;t.anisotropy=8;m.map=t;m.alphaToCoverage=true;return m})(),
  heros:ms({roughness:.93},{tri:'laine',triE:9,triF:.5}),heros_peau:ms({roughness:.58},{sss:1}),heros_oeil:ms({roughness:.10},{}),mannequin:ms({roughness:.34},{}),mannequin_tissu:ms({roughness:.9},{tri:'laine',triE:7,triF:.6}),peluche:ms({roughness:1},{tri:'peluche',triE:3,triF:1.1}),objets:ms({roughness:.8},{}),porcelaine:ms({roughness:.14},{}),velours_trone:mv({roughness:.85,sheen:.5,sheenColor:new T.Color(.5,.04,.05),sheenRoughness:.45,color:0xffffff},{tri:'velours',triE:5,triF:.8})};
// ---------------------------------------------------------------- volume de lumière
// Chaque lampe fixe du lieu éclaire une grille de l'espace, murs compris ; deux groupes de lampes peuvent s'éteindre séparément sans rien recalculer.
export class Volume{
  constructor(b,pas=.7){this.b=b;const[x0,y0,z0,x1,y1,z1]=b;this.p=pas;this.n=[Math.max(2,Math.ceil((x1-x0)/pas)),Math.max(2,Math.ceil((y1-y0)/pas)),Math.max(2,Math.ceil((z1-z0)/pas))];this.L=[];this.O=[]}
  lampe(x,y,z,c,i,r=9,g=0,o={}){const k=new T.Color(c);this.L.push({x,y,z,r:k.r*i,v:k.g*i,b:k.b*i,l:(k.r*.3+k.g*.59+k.b*.11)*i,d:r,g,bas:o.bas||0,mur:o.mur!==false});return this}
  ecran(x,y,z,sx,sy,sz,a=0){this.O.push({x,z,y0:y-sy/2,y1:y+sy/2,hx:sx/2,hz:sz/2,c:Math.cos(a),s:Math.sin(a),R:Math.hypot(sx,sz)/2})}
  murs(cols){for(const c of cols)if(c.vue&&!c.porte&&c.on!==false&&!c.r&&c.y1-c.y0>1.2)this.O.push({x:c.x,z:c.z,y0:c.y0,y1:c.y1,hx:c.hx,hz:c.hz,c:Math.cos(c.a||0),s:Math.sin(c.a||0),R:Math.hypot(c.hx,c.hz)})}
  coupe(o,ax,ay,az,bx,by,bz){const px=ax-o.x,pz=az-o.z,qx=bx-o.x,qz=bz-o.z,X=px*o.c-pz*o.s,Z=px*o.s+pz*o.c,vx=qx*o.c-qz*o.s-X,vz=qx*o.s+qz*o.c-Z,vy=by-ay;let n=0,f=1;const t=(p,v,a,b)=>{if(Math.abs(v)<1e-7)return p>=a&&p<=b;let u=(a-p)/v,w=(b-p)/v;if(u>w){const k=u;u=w;w=k}if(u>n)n=u;if(w<f)f=w;return n<=f};return t(X,vx,-o.hx,o.hx)&&t(Z,vz,-o.hz,o.hz)&&t(ay,vy,o.y0,o.y1)&&f>.0&&n<.985}
  calcule(amb=[0,0,0]){const[nx,ny,nz]=this.n,[x0,y0,z0,x1,y1,z1]=this.b,N=nx*ny*nz,ng=1+Math.max(0,...this.L.map(l=>l.g)),sx=(x1-x0)/nx,sy=(y1-y0)/ny,sz=(z1-z0)/nz,out=new Float32Array(N*4*2*ng),id=(i,j,k)=>(k*ny+j)*nx+i;
    const px=i=>x0+(i+.5)*sx,py=j=>y0+(j+.5)*sy,pz=k=>z0+(k+.5)*sz,plein=new Uint8Array(N);
    for(const o of this.O)for(let k=Math.max(0,Math.floor((o.z-o.R-z0)/sz));k<=Math.min(nz-1,Math.floor((o.z+o.R-z0)/sz));k++)for(let i=Math.max(0,Math.floor((o.x-o.R-x0)/sx));i<=Math.min(nx-1,Math.floor((o.x+o.R-x0)/sx));i++){const dx=px(i)-o.x,dz=pz(k)-o.z;if(Math.abs(dx*o.c-dz*o.s)>o.hx||Math.abs(dx*o.s+dz*o.c)>o.hz)continue;for(let j=0;j<ny;j++){const y=py(j);if(y>o.y0&&y<o.y1)plein[id(i,j,k)]=1}}
    // passages entre cellules voisines, pour que la lumière rebondie ne traverse pas les murs
    const G=new Map(),cl=(x,z)=>Math.floor(x/3)*4096+Math.floor(z/3);for(const o of this.O)for(let a=Math.floor((o.x-o.R)/3);a<=Math.floor((o.x+o.R)/3);a++)for(let b=Math.floor((o.z-o.R)/3);b<=Math.floor((o.z+o.R)/3);b++){const k=a*4096+b;let l=G.get(k);if(!l)G.set(k,l=[]);l.push(o)}
    const pas=new Uint8Array(N);for(let k=0;k<nz;k++)for(let i=0;i<nx;i++){const L=G.get(cl(px(i),pz(k)))||[];for(let j=0;j<ny;j++){const q=id(i,j,k);let m=0;const a=px(i),b=py(j),c=pz(k);if(i<nx-1&&!L.some(o=>this.coupe(o,a,b,c,a+sx,b,c)))m|=1;if(j<ny-1&&!L.some(o=>this.coupe(o,a,b,c,a,b+sy,c)))m|=2;if(k<nz-1&&!L.some(o=>this.coupe(o,a,b,c,a,b,c+sz)))m|=4;pas[q]=m}}
    for(let g=0;g<ng;g++){const A=new Float32Array(N*3),D=new Float32Array(N*3),S=new Float32Array(N);
      for(const l of this.L){if(l.g!==g)continue;const O=l.mur?this.O.filter(o=>Math.hypot(o.x-l.x,o.z-l.z)<l.d+o.R):[];for(let k=Math.max(0,Math.floor((l.z-l.d-z0)/sz));k<=Math.min(nz-1,Math.floor((l.z+l.d-z0)/sz));k++)for(let j=Math.max(0,Math.floor((l.y-l.d-y0)/sy));j<=Math.min(ny-1,Math.floor((l.y+l.d-y0)/sy));j++)for(let i=Math.max(0,Math.floor((l.x-l.d-x0)/sx));i<=Math.min(nx-1,Math.floor((l.x+l.d-x0)/sx));i++){const q=id(i,j,k);if(plein[q])continue;const dx=l.x-px(i),dy=l.y-py(j),dz=l.z-pz(k),d2=dx*dx+dy*dy+dz*dz;if(d2>l.d*l.d)continue;const d=Math.sqrt(d2),w=1-Math.pow(d/l.d,4);let e=w*w/Math.max(d2,.35);if(l.bas)e*=Math.max(.06,Math.min(1,(dy/d)*1.25+.1));if(e*l.l<1e-5)continue;let v=true;for(const o of O)if(this.coupe(o,px(i),py(j),pz(k),l.x,l.y,l.z)){v=false;break}if(!v)continue;
          A[q*3]+=l.r*e*.25;A[q*3+1]+=l.v*e*.25;A[q*3+2]+=l.b*e*.25;const h=l.l*e*.5/Math.max(d,.05);D[q*3]+=dx*h;D[q*3+1]+=dy*h;D[q*3+2]+=dz*h;S[q]+=l.l*e*.25}}
      // deux rebonds : la lumière se répand de proche en proche et prend la teinte des murs
      let F=A.slice();const teinte=this.teinte||[.62,.55,.46];for(let it=0;it<9;it++){const B=new Float32Array(N*3),C=new Float32Array(N);for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const q=id(i,j,k);if(plein[q])continue;C[q]++;for(let c=0;c<3;c++)B[q*3+c]+=F[q*3+c];const m=pas[q];for(const[t,v]of[[1,1],[2,nx],[4,nx*ny]])if(m&t){const r=q+v;if(plein[r])continue;C[q]++;C[r]++;for(let c=0;c<3;c++){B[q*3+c]+=F[r*3+c];B[r*3+c]+=F[q*3+c]}}}for(let q=0;q<N;q++)if(C[q])for(let c=0;c<3;c++)F[q*3+c]=B[q*3+c]/C[q]}
      for(let q=0;q<N;q++){for(let c=0;c<3;c++)A[q*3+c]+=F[q*3+c]*teinte[c]*1.35+(g?0:amb[c]);S[q]=A[q*3]*.3+A[q*3+1]*.59+A[q*3+2]*.11}
      // cellules prises dans un mur : moyenne des voisines, pour ne pas assombrir les surfaces
      for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const q=id(i,j,k);if(!plein[q])continue;let n=0;const a=[0,0,0],d=[0,0,0];for(const[u,v,w]of[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]){const a1=i+u,b1=j+v,c1=k+w;if(a1<0||b1<0||c1<0||a1>=nx||b1>=ny||c1>=nz)continue;const r=id(a1,b1,c1);if(plein[r])continue;n++;for(let c=0;c<3;c++){a[c]+=A[r*3+c];d[c]+=D[r*3+c]}}if(n){for(let c=0;c<3;c++){A[q*3+c]=a[c]/n;D[q*3+c]=d[c]/n}S[q]=A[q*3]*.3+A[q*3+1]*.59+A[q*3+2]*.11}}
      const o0=N*4*2*g,o1=o0+N*4;let som=0;for(let q=0;q<N;q++){const s=Math.max(S[q],1e-5);som+=S[q];for(let c=0;c<3;c++){out[o0+q*4+c]=A[q*3+c];out[o1+q*4+c]=Math.max(-1.7,Math.min(1.7,D[q*3+c]/s))}out[o0+q*4+3]=out[o1+q*4+3]=1}(this.moy||(this.moy=[]))[g]=som/N}
    const h=new Uint16Array(out.length);for(let i=0;i<h.length;i++)h[i]=T.DataUtils.toHalfFloat(Math.min(6e4,out[i]));const t=this.t=new T.Data3DTexture(h,nx,ny,nz*2*ng);t.type=T.HalfFloatType;t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;this.ng=ng;this.G=[1,ng>1?1:0,0];this.brut={A:out,N};return this}
  applique(){const[x0,y0,z0,x1,y1,z1]=this.b;U.vol.value=this.t;U.volO.value.set(x0,y0,z0);U.volS.value.set(1/(x1-x0),1/(y1-y0),1/(z1-z0));U.volN.value.set(this.n[2],this.ng*2,this.p*.62,0);this.regle(...this.G)}
  regle(a=this.G[0],b=this.G[1],c=this.G[2]||0){this.G=[a,b,c];U.volG.value.set(a,b,c,0);U.volR.value=Math.max(.0015,this.moy[0]*this.R0[0]+(this.moy[1]||0)*this.R0[1])}
  R0=[1,1]; // troisième groupe : une source qui s'embrase en cours de jeu
  // lumière reçue en un point : sert au joueur (est-il dans le noir ?)
  en(x,y,z){const[nx,ny,nz]=this.n,[x0,y0,z0,x1,y1,z1]=this.b,c=(v,n)=>Math.max(0,Math.min(n-1,Math.floor(v*n))),q=(c((z-z0)/(z1-z0),nz)*ny+c((y-y0)/(y1-y0),ny))*nx+c((x-x0)/(x1-x0),nx),{A,N}=this.brut;let s=0;for(let g=0;g<this.ng;g++){const o=N*8*g+q*4;s+=(A[o]*.3+A[o+1]*.59+A[o+2]*.11)*this.G[g]}return s}
  dispose(){this.t.dispose()}
}
// ---------------------------------------------------------------- feu : flammes calculées, braises
export function flammes(l=.7,h=.75){const g=new T.PlaneGeometry(l,h,1,1);g.translate(0,h/2,0);const u={uT:U.temps,k:{value:0},s:{value:Math.random()*50}},m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:u,vertexShader:'varying vec2 v;void main(){v=uv;vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.);vec3 a=vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),1.);vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;}',
  fragmentShader:`varying vec2 v;uniform float uT,k,s;${BRUIT}
  void main(){vec2 p=vec2((v.x-.5)*2.,v.y);float t=uT*1.6+s,n=vn3(vec3(p.x*2.6,p.y*2.4-t*1.7,t*.35+s))*.62+vn3(vec3(p.x*6.,p.y*5.-t*3.1,t*.6))*.30+vn3(vec3(p.x*13.,p.y*10.-t*5.,t))*.12;
   float w=mix(1.,.10,pow(p.y,.75)),x=abs(p.x+ (n-.5)*.55*p.y)/w;float f=(1.-x*x)*(1.25-p.y*1.12)*smoothstep(0.,.06,p.y)-(1.-n)*(.42+p.y*1.05);f=smoothstep(.0,.60,f*1.9)*k;
   vec3 c=mix(vec3(1.4,.16,.012),vec3(3.6,1.25,.16),smoothstep(.15,.6,f));c=mix(c,vec3(5.2,3.3,1.15),smoothstep(.6,1.,f));gl_FragColor=vec4(c*f,1.);}`});const o=new T.Group();for(const a of[0,1.05,-1.05]){const q=new T.Mesh(g,m);q.rotation.y=a;q.renderOrder=4;o.add(q)}o.regle=v=>{u.k.value=v;o.visible=v>.005};o.regle(0);return o}
// suie et braises qui tombent ou montent d'un foyer
export function particules(n,o={}){const g=new T.BufferGeometry(),p=new Float32Array(n*3),r=new Float32Array(n);for(let i=0;i<n;i++){p[i*3]=Math.random()-.5;p[i*3+1]=Math.random();p[i*3+2]=Math.random()-.5;r[i]=Math.random()}g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('r',new T.BufferAttribute(r,1));const u={uT:U.temps,k:{value:0},c:{value:new T.Color(...(o.c||[.02,.018,.016]))},d:{value:new T.Vector3(...(o.d||[.9,1.4,.4]))},v:{value:o.v??1.1},px:{value:800},tl:{value:o.t??.014},lp:U.lampePos,lo:U.lampeOn,ec:{value:o.lum?0:1}};
  const m=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:u,blending:o.lum?T.AdditiveBlending:T.NormalBlending,vertexShader:`attribute float r;uniform float uT,k,v,px,tl,lo,ec;uniform vec3 d,lp;varying float a;varying float l;void main(){float t=fract(position.y-uT*v*(.35+.65*r)/d.y);vec3 q=vec3(position.x*d.x+sin(uT*(1.+r*2.)+r*40.)*.05,t*d.y,position.z*d.z+cos(uT*(1.3+r)+r*70.)*.04);vec4 w=modelMatrix*vec4(q,1.),e=viewMatrix*w;a=k*step(r,k*1.2)*smoothstep(0.,.12,t)*smoothstep(1.,.85,t);l=ec*lo*2.2/(1.+dot(w.xyz-lp,w.xyz-lp)*.5);gl_Position=projectionMatrix*e;gl_PointSize=max(1.,px*tl*(.35+r)/max(.1,-e.z));}`,fragmentShader:'uniform vec3 c;varying float a,l;void main(){float q=length(gl_PointCoord-.5);if(q>.5)discard;gl_FragColor=vec4(c*(1.+l),a*smoothstep(.5,.2,q));}'}));m.frustumCulled=false;m.renderOrder=5;m.onBeforeRender=(R,s,cam)=>{u.px.value=(R.getRenderTarget()?.height||800)*cam.projectionMatrix.elements[5]*.5};m.regle=x=>{u.k.value=x;m.visible=x>.003};m.regle(0);return m}
// ---------------------------------------------------------------- neige et poussière en suspension
export function chute(n,o={}){const L=o.taille||26,g=new T.BufferGeometry(),p=new Float32Array(n*3),r=new Float32Array(n);for(let i=0;i<n;i++){p[i*3]=Math.random()*L;p[i*3+1]=Math.random()*L;p[i*3+2]=Math.random()*L;r[i]=Math.random()}
  g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('r',new T.BufferAttribute(r,1));
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.NormalBlending,uniforms:{uT:U.temps,L:{value:L},v:{value:new T.Vector3(...(o.vent||[.9,-1.15,.35]))},lp:U.lampePos,ld:U.lampeDir,lo:U.lampeOn,am:U.ambiance,tx:{value:texture('flocon.png',false,false)},px:{value:1},f:{value:o.brume??.035},gr:{value:o.grain??1},bx:{value:Array.from({length:8},()=>new T.Vector4(1e6,1e6,1e6,1e6))},bh:{value:new Float32Array(8)}},
  vertexShader:`attribute float r;uniform float uT,L,px,lo,f,gr;uniform vec3 v,lp,ld,am;uniform vec4 bx[8];uniform float bh[8];varying vec4 c;
   void main(){vec3 q=position+v*uT*(.7+.6*r)+vec3(sin(uT*(.6+r)+r*40.)*.35,0.,cos(uT*(.5+r)+r*70.)*.35);q=mod(q-cameraPosition+L*.5,L)-L*.5+cameraPosition;vec4 mv=viewMatrix*vec4(q,1.);float d=-mv.z;float ab=1.;for(int i=0;i<8;i++)if(q.x>bx[i].x&&q.x<bx[i].z&&q.z>bx[i].y&&q.z<bx[i].w&&q.y<bh[i])ab=0.;
    vec3 e=q-lp;float dl=length(e);float a=dot(e/dl,ld);float li=lo*smoothstep(.80,.97,a)*9./(1.+dl*dl*.35);
    c=vec4(am*2.6+vec3(1.,.93,.80)*li,smoothstep(.25,1.3,d)*(1.-smoothstep(L*.36,L*.5,d))*.8*ab*exp(-d*f));gl_Position=projectionMatrix*mv;gl_PointSize=clamp(px*(.007+.011*r*r)*gr/max(d,.1),1.,px*.02);}`,
  fragmentShader:'uniform sampler2D tx;varying vec4 c;void main(){float a=texture2D(tx,gl_PointCoord).a*c.a;if(a<.004)discard;gl_FragColor=vec4(c.rgb,a);}'});
  const P=new T.Points(g,m);P.frustumCulled=false;P.renderOrder=5;P.boites=l=>l.slice(0,8).forEach((b,i)=>{m.uniforms.bx.value[i].set(b[0],b[1],b[2],b[3]);m.uniforms.bh.value[i]=b[4]});P.onBeforeRender=(R,s,cam)=>{m.uniforms.px.value=R.getRenderTarget()?R.getRenderTarget().height*cam.projectionMatrix.elements[5]*.5*1.6:800};return P}
// ---------------------------------------------------------------- post-traitement
const VS='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
export class Moteur{
  constructor(canvas){
    const R=this.R=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance',stencil:false});aniso=Math.min(8,R.capabilities.getMaxAnisotropy());
    R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.toneMapping=T.NoToneMapping;R.outputColorSpace=T.LinearSRGBColorSpace;R.info.autoReset=false;
    this.cam=new T.PerspectiveCamera(68,1,.06,420);this.quad=new T.Mesh(new T.PlaneGeometry(2,2));this.qs=new T.Scene();this.quad.frustumCulled=false;this.qs.add(this.quad);this.qc=new T.Camera();
    this.regl={contraste:1,style:0,grain:1,halo:1,aberr:1,deform:1};this.fx={paupiere:0,peur:0,noir:1,vignette:0,flou:0,satur:1,rouge:0,expo:1,lumi:1,secousse:0};
    const sm=(fs,u)=>new T.ShaderMaterial({vertexShader:VS,fragmentShader:'varying vec2 u;\n'+fs,uniforms:u,depthTest:false,depthWrite:false});
    this.mBas=sm(`uniform sampler2D t;uniform vec2 p;uniform float s;void main(){vec3 c=texture2D(t,u).rgb*4.;c+=texture2D(t,u+p).rgb+texture2D(t,u-p).rgb+texture2D(t,u+vec2(p.x,-p.y)).rgb+texture2D(t,u+vec2(-p.x,p.y)).rgb;c/=8.;c=min(c,vec3(40.));if(s>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(s*.5,s*2.2,l);}gl_FragColor=vec4(c,1.);}`,{t:{value:null},p:{value:new T.Vector2()},s:{value:0}});
    this.mHaut=sm(`uniform sampler2D t,b;uniform vec2 p;void main(){vec3 c=vec3(0.);c+=texture2D(t,u+vec2(-2.,0.)*p).rgb+texture2D(t,u+vec2(2.,0.)*p).rgb+texture2D(t,u+vec2(0.,2.)*p).rgb+texture2D(t,u+vec2(0.,-2.)*p).rgb;c+=2.*(texture2D(t,u+p).rgb+texture2D(t,u-p).rgb+texture2D(t,u+vec2(p.x,-p.y)).rgb+texture2D(t,u+vec2(-p.x,p.y)).rgb);gl_FragColor=vec4(c/12.*.85+texture2D(b,u).rgb,1.);}`,{t:{value:null},b:{value:null},p:{value:new T.Vector2()}});
    this.mAO=sm(`uniform sampler2D z;uniform vec2 p;uniform mat4 ip;uniform float nr,fr,asp;
      float lz(vec2 q){float d=texture2D(z,q).x*2.-1.;return 2.*nr*fr/(fr+nr-d*(fr-nr));}
      vec3 vp(vec2 q){float d=lz(q);vec4 r=ip*vec4(q*2.-1.,1.,1.);return r.xyz/r.w*(d/(-r.z/r.w));}
      void main(){vec3 P=vp(u);float D=-P.z;if(D>38.){gl_FragColor=vec4(1.);return;}vec3 X=vp(u+vec2(p.x,0.))-P,X2=P-vp(u-vec2(p.x,0.)),Y=vp(u+vec2(0.,p.y))-P,Y2=P-vp(u-vec2(0.,p.y));vec3 N=normalize(cross(abs(X.z)<abs(X2.z)?X:X2,abs(Y.z)<abs(Y2.z)?Y:Y2));
       float an=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.283,o=0.;for(int i=0;i<12;i++){float k=(float(i)+.5)/12.,a=an+float(i)*2.4;vec2 q=u+vec2(cos(a),sin(a)*asp)*sqrt(k)*.55*.5/max(D,.5);vec3 S=vp(q)-P;float l=length(S);o+=max(0.,dot(S/max(l,.001),N)-.12)*smoothstep(.75,.08,l);}
       gl_FragColor=vec4(vec3(clamp(1.-o/12.*2.3,0.,1.)),1.);}`,{z:{value:null},p:{value:new T.Vector2()},ip:{value:new T.Matrix4()},nr:{value:.1},fr:{value:400},asp:{value:1.7}});
    this.mFin=sm(`uniform sampler2D t,b,ao;uniform vec2 res;uniform vec3 omb;uniform float T_,pau,peur,noir,vig,flou,sat,rouge,expo,lumi,aoF,bF,pur,con,gra,abe;uniform int sty;
      float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
      float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      vec3 aces(vec3 v){mat3 a=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777),c=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);v=a*v;v=(v*(v+.0245786)-.000090537)/(v*(.983729*v+.4329510)+.238081);return clamp(c*v,0.,1.);}
      void main(){vec2 q=u,c=q-.5;q+=c*peur*.012*sin(T_*7.3)*dot(c,c)*4.;float ca=(.0012+peur*.0055)*abe;
       if(sty==1){float f=floor(T_*16.);q+=vec2(h(vec2(f,2.))-.5,h(vec2(f,5.))-.5)*vec2(.0009,.0022);}
       else if(sty==2){q.x+=.0011*(h(vec2(floor(u.y*240.),floor(T_*24.)))-.5);q.x+=.006*smoothstep(.035,.0,abs(fract(u.y+T_*.06)-.5))*(h(vec2(floor(u.y*300.),floor(T_*30.)))-.3);ca+=.0045;}vec2 e=c*dot(c,c)*ca*4.;vec3 k;
       if(flou>.01){k=vec3(0.);float w=0.;for(int i=0;i<14;i++){float a=float(i)*2.4,r=sqrt(float(i)/14.)*flou*.012;k+=texture2D(t,q+vec2(cos(a),sin(a)*res.x/res.y)*r).rgb;w+=1.;}k/=w;}else k=vec3(texture2D(t,q+e).r,texture2D(t,q).g,texture2D(t,q-e).b);
       if(aoF>0.){float o=0.;vec2 px=2./res;for(int y=0;y<4;y++)for(int x=0;x<4;x++)o+=texture2D(ao,q+(vec2(x,y)-1.5)*px).r;k*=mix(1.,o/16.,aoF);}
       k+=texture2D(b,q).rgb*bF;k*=expo*lumi;k=aces(k*1.55);
       float l=dot(k,vec3(.2126,.7152,.0722));k=mix(vec3(l),k,sat*.92);k=mix(k,k*vec3(.90,1.,1.10)+vec3(.0,.002,.006),(1.-smoothstep(0.,.4,l))*.75*(1.-pur));k=max(k-pur*.0016,0.);k=mix(k,vec3(l*1.1,l*.12,l*.08),rouge);
       k=pow(k,vec3(1./2.2));k=clamp((k-.20)*con+.20,0.,1.);
       if(sty>0){float s=dot(k,vec3(.30,.59,.11));
        if(sty==1){float f=floor(T_*16.);k=mix(k,vec3(s)*vec3(1.12,.97,.74),.88);k*=.92+.10*h(vec2(f,3.));k+=.10*step(.70,h(vec2(f,9.)))*smoothstep(.0011,.0,abs(u.x-h(vec2(f,1.))-.002*sin(u.y*40.)));k*=1.-.7*step(.99945,h(floor(u*vec2(150.,84.))+f*7.));k*=1.-smoothstep(.42,.78,length(c*vec2(1.10,1.02)))*.75;}
        else if(sty==2){k=mix(vec3(s),k,.62)*vec3(.95,1.04,1.01)+.012;k*=.93+.07*sin(u.y*res.y*1.9);k+=.05*smoothstep(.03,.0,abs(fract(u.y+T_*.06)-.5))*h(vec2(floor(u.x*200.),floor(T_*30.)));}
        else if(sty==3)k=vec3(clamp((s-.20)*1.14+.20,0.,1.));
        else if(sty==4)k=mix(vec3(s),k,.42)*vec3(.80,.97,1.24);
        else if(sty==5)k=mix(vec3(s)*.98,k*vec3(1.18,.9,.9),smoothstep(.035,.13,k.r-max(k.g,k.b)*1.12));}
       k*=1.-smoothstep(.30,.98,length(c*vec2(1.05,.98)))*(.62+vig*.7);
       float g=h(gl_FragCoord.xy+fract(T_*7.13)*311.)-.5;k+=g*(.045+peur*.05)*gra*(1.1-l)*mix(1.,smoothstep(.004,.05,l),pur);
       if(pau>.001){float w=.5-.5*pau;float cy=abs(q.y-.5+.03*(1.-pau))+.16*pau*c.x*c.x*4.*(1.-pau*.6);float li=smoothstep(w+.015,w-.07*(1.2-pau),cy);vec3 f=vec3(.020,.004,.004)*(.5+n2(c*vec2(5.,4.)+T_*.35)*1.1+.8*n2(c*22.+T_))*(1.-dot(c,c)*1.6)*(1.+omb.z*1.8);f*=1.-omb.x*smoothstep(.62,.10,length((c-vec2(omb.y,.04))*vec2(1.5,1.)));k=mix(f+g*.02,k,li*(1.-smoothstep(.93,1.,pau)));}
       gl_FragColor=vec4(k*noir,1.);}`,{t:{value:null},b:{value:null},ao:{value:null},res:{value:new T.Vector2()},T_:{value:0},pau:{value:0},peur:{value:0},noir:{value:1},vig:{value:0},flou:{value:0},sat:{value:1},rouge:{value:0},expo:{value:1},lumi:{value:1},omb:{value:new T.Vector3()},aoF:{value:0},bF:{value:.16},pur:{value:0},con:{value:1},gra:{value:1},abe:{value:1},sty:{value:0}});
    this.env=this.environnement();this.mcam=new T.PerspectiveCamera()}
  // reflets sur les objets : la pièce est photographiée une fois depuis un point central
  sonde(scene,p){const R=this.R,rt=new T.WebGLCubeRenderTarget(128,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter}),c=new T.CubeCamera(.1,120,rt);c.position.copy(p);const k=U.mirK.value;U.mirK.value=0;scene.add(c);c.update(R,scene);scene.remove(c);const g=new T.PMREMGenerator(R),t=g.fromCubemap(rt.texture).texture;g.dispose();rt.dispose();U.mirK.value=k;scene.environment=t;scene.environmentIntensity=1;return t}
  // sol poli : la scène est rendue une seconde fois, vue de dessous
  miroir(scene,y,sols){const R=this.R,q=Q.v.miroir,c=this.cam,m=this.mcam;U.mirK.value=0;if(!q||!sols?.length||c.position.y<y+.05)return;const w=Math.round(this.W*q),h=Math.round(this.H*q);if(!this.rm||this.rm.width!==w||this.rm.height!==h){this.rm?.dispose();this.rm=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter})}
    m.copy(c);m.layers.mask=c.layers.mask;m.layers.disable(3);const M=new T.Matrix4().set(1,0,0,0,0,-1,0,2*y,0,0,1,0,0,0,0,1);m.matrixAutoUpdate=false;m.matrixWorldAutoUpdate=false;
    // caméra symétrique, image retournée ensuite par la projection pour garder le bon sens des faces
    m.matrixWorld.multiplyMatrices(M,c.matrixWorld).multiply(new T.Matrix4().makeScale(1,-1,1));m.matrixWorldInverse.copy(m.matrixWorld).invert();m.projectionMatrix.copy(c.projectionMatrix);
    {const pl=new T.Plane(new T.Vector3(0,1,0),-(y+.004)).applyMatrix4(m.matrixWorldInverse),e=m.projectionMatrix.elements,v=new T.Vector4(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant),u=new T.Vector4((Math.sign(v.x)+e[8])/e[0],(Math.sign(v.y)+e[9])/e[5],-1,(1+e[10])/e[14]);v.multiplyScalar(2/v.dot(u));e[2]=v.x;e[6]=v.y;e[10]=v.z+1;e[14]=v.w}m.projectionMatrixInverse.copy(m.projectionMatrix).invert();
    for(const o of sols)o.visible=false;const a=R.shadowMap.autoUpdate;R.shadowMap.autoUpdate=false;U.mir.value=U.mirVide;R.setRenderTarget(this.rm);R.clear();R.render(scene,m);R.shadowMap.autoUpdate=a;for(const o of sols)o.visible=true;U.mir.value=this.rm.texture;U.mirR.value.set(this.W,-this.H);U.mirK.value=1}
  environnement(){const s=new T.Scene(),b=(c,x,y,z,sx,sy,sz)=>{const m=new T.Mesh(new T.BoxGeometry(sx,sy,sz),new T.MeshBasicMaterial({color:c,side:T.DoubleSide}));m.position.set(x,y,z);s.add(m)};b(new T.Color(.02,.03,.05),0,0,0,20,12,20);b(new T.Color(.9,1.15,1.6),-6,4.5,-5,3,2.5,.1);b(new T.Color(.5,.35,.2),6,1.5,5,1.2,1.6,.1);b(new T.Color(.12,.16,.24),0,5.8,0,9,.1,9);
    const p=new T.PMREMGenerator(this.R),t=p.fromScene(s,.05).texture;p.dispose();return t}
  taille(w,h){const q=Q.v;let d=Math.min(this.dpr||devicePixelRatio||1,q.px>1?1.5:1)*Math.min(q.px,1);if(!this.dpr){d*=Math.min(1,Math.sqrt({bas:1.3e6,moyen:2.4e6,haut:3.8e6}[Q.niveau]/(w*h*d*d)));d*=this.echelle||1}this.R.setPixelRatio(1);this.R.setSize(Math.round(w*d),Math.round(h*d),false);const W=this.W=Math.round(w*d),H=this.H=Math.round(h*d);this.cam.aspect=w/h;this.cam.updateProjectionMatrix();
    for(const r of [this.rt,...(this.ch||[]),...(this.up||[]),this.ra])r?.dispose();const o={type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,generateMipmaps:false};
    this.rt=new T.WebGLRenderTarget(W,H,{...o,samples:q.msaa,depthTexture:q.ao?new T.DepthTexture(W,H,T.UnsignedIntType):null});this.ch=[];this.up=[];for(let i=0,a=W>>1,b=H>>1;i<q.bloom+1;i++,a>>=1,b>>=1){this.ch.push(new T.WebGLRenderTarget(Math.max(2,a),Math.max(2,b),{...o,depthBuffer:false}));if(i<q.bloom)this.up.push(new T.WebGLRenderTarget(Math.max(2,a),Math.max(2,b),{...o,depthBuffer:false}))}
    this.ra=q.ao?new T.WebGLRenderTarget(W>>1,H>>1,{depthBuffer:false}):null}
  // affiche une fois tout ce que le lieu contient, même ce qui est encore caché : sans cela, l'image se figerait plusieurs secondes à la première apparition
  chauffe(scene){const R=this.R,V=[],F=[];scene.traverse(o=>{if(!o.visible){V.push(o);o.visible=true}if((o.isMesh||o.isPoints)&&o.frustumCulled)F.push(o)});R.compile(scene,this.cam);R.setRenderTarget(this.rt);R.clear();R.render(scene,this.cam);for(const o of F)o.frustumCulled=false;R.shadowMap.autoUpdate=false;R.render(scene,this.cam);R.shadowMap.autoUpdate=true;for(const o of F)o.frustumCulled=true;for(const o of V)o.visible=false;scene.traverse(l=>{if(l.isLight&&l.castShadow)l.shadow.needsUpdate=true});R.setRenderTarget(null)}
  passe(m,rt){this.quad.material=m;this.R.setRenderTarget(rt);this.R.render(this.qs,this.qc)}
  rendre(scene,t){const R=this.R,f=this.fx;R.info.reset();const F=this.mFin.uniforms;
    if(f.noir>.003){this.miroir(scene,scene.userData.solY||0,scene.userData.sols);R.setRenderTarget(this.rt);R.clear();R.render(scene,this.cam)}
    const b=this.mBas.uniforms;let src=this.rt;this.ch.forEach((c,i)=>{b.t.value=src.texture;b.p.value.set(1/src.width,1/src.height);b.s.value=i?0:.55;this.passe(this.mBas,c);src=c});
    const h=this.mHaut.uniforms;for(let i=this.up.length-1;i>=0;i--){h.t.value=src.texture;h.b.value=this.ch[i].texture;h.p.value.set(.5/src.width,.5/src.height);this.passe(this.mHaut,this.up[i]);src=this.up[i]}
    if(this.ra){const a=this.mAO.uniforms;a.z.value=this.rt.depthTexture;a.p.value.set(1/this.W,1/this.H);a.ip.value.copy(this.cam.projectionMatrixInverse);a.nr.value=this.cam.near;a.fr.value=this.cam.far;a.asp.value=this.W/this.H;this.passe(this.mAO,this.ra);F.ao.value=this.ra.texture}
    F.aoF.value=this.ra?.85:0;F.t.value=this.rt.texture;F.b.value=src.texture;F.res.value.set(this.W,this.H);F.T_.value=t%97;F.pau.value=f.paupiere;F.omb.value.set(f.ombre||0,f.ombreX||0,f.lueur||0);F.peur.value=f.peur*this.regl.deform;F.con.value=this.regl.contraste;F.gra.value=this.regl.grain;F.abe.value=this.regl.aberr;F.bF.value=.16*this.regl.halo;F.sty.value=this.regl.style;F.noir.value=f.noir;F.vig.value=f.vignette;F.flou.value=f.flou;F.sat.value=f.satur;F.rouge.value=f.rouge;F.expo.value=f.expo;F.lumi.value=f.lumi;F.pur.value=f.pur||0;this.passe(this.mFin,null)}
}
