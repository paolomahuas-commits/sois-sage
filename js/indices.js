// Aide au joueur bloqué : trois indices de plus en plus précis, puis le chemin tracé au sol par de petites empreintes.
import * as T from 'three';
import {U} from './moteur.js';
import {tr} from './langue.js';
// ---------------------------------------------------------------- empreintes d'enfant qui s'allument l'une après l'autre
const N=34;
export class Traces{
  constructor(){const g=new T.PlaneGeometry(.17,.30);g.rotateX(-Math.PI/2);const n=new Float32Array(N);for(let i=0;i<N;i++)n[i]=i;g.setAttribute('n',new T.InstancedBufferAttribute(n,1));
    this.u={uT:U.temps,t0:{value:-1e3}};const m=this.m=new T.InstancedMesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,fog:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,uniforms:this.u,
      vertexShader:'attribute float n;varying vec2 v;varying float a,s;uniform float uT,t0;void main(){v=uv*2.-1.;float t=uT-t0-n*.13;s=mod(n,2.)*2.-1.;a=smoothstep(0.,.35,t)*(1.-smoothstep(13.,19.,t))*(.8+.2*sin(uT*2.4-n*.7));gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.);}',
      fragmentShader:`varying vec2 v;varying float a,s;float e(vec2 p,vec2 c,vec2 r){return smoothstep(1.25,.55,length((p-c)/r));}
      void main(){vec2 p=vec2(v.x*s,v.y);float k=max(e(p,vec2(.02,-.50),vec2(.34,.27)),max(e(p,vec2(.12,-.08),vec2(.24,.40)),e(p,vec2(-.02,.30),vec2(.42,.28))));for(int i=0;i<5;i++){float f=float(i);k=max(k,e(p,vec2(-.38+f*.20,.74-.055*f*f*.55),vec2(.115-.012*f,.105)));}gl_FragColor=vec4(vec3(.42,.70,1.)*k*a*1.5,1.);}`}),N);
    m.name='traces';m.frustumCulled=false;m.visible=false;m.renderOrder=6;m.count=N}
  lance(c,sol,t){const M=new T.Matrix4(),q=new T.Quaternion(),h=new T.Vector3(0,1,0),nr=new T.Vector3(),q2=new T.Quaternion();let i=1,p=[...c[0]],r=1.15,k=0;
    while(k<N&&i<c.length){const L=Math.hypot(c[i][0]-p[0],c[i][1]-p[1]);if(L<r){r-=L;p=[...c[i]];i++;continue}const f=r/L,dx=(c[i][0]-p[0])/L,dz=(c[i][1]-p[1])/L;p=[p[0]+(c[i][0]-p[0])*f,p[1]+(c[i][1]-p[1])*f];r=.46;const s=k%2?1:-1,x=p[0]-dz*.11*s,z=p[1]+dx*.11*s,y=sol(x,z),e=.12;nr.set(sol(x-e,z)-sol(x+e,z),2*e,sol(x,z-e)-sol(x,z+e)).normalize();q.setFromAxisAngle(h,Math.atan2(-dx,-dz));q2.setFromUnitVectors(h,nr);M.compose(new T.Vector3(x,y+.045,z),q2.multiply(q),new T.Vector3(1,1,1));this.m.setMatrixAt(k++,M)}
    for(let j=k;j<N;j++)this.m.setMatrixAt(j,M.makeScale(0,0,0));this.m.instanceMatrix.needsUpdate=true;this.u.t0.value=t;this.m.visible=true}
}
// ---------------------------------------------------------------- textes : [lieu, objectif, premier indice, deuxième indice]
import {LISTE} from './aides.js';
export class Indices{
  constructor(G){this.G=G;this.temps={};this.niv={};this.cle='';this.att=0}
  // un nouvel objectif ou un objet trouvé remet le compteur à zéro ; une capture ou une étoile filante, non
  maj(dt){const G=this.G,E=G.etat,J=G.J;if(!G.but||G.nomZ==='menu'||G.nomZ==='epilogue'||G.enVoyage||G.enCapture)return;const p=Object.keys(E).filter(k=>!/^[fb]_|argent|buches|bordes|couche|[vV]u/.test(k)).length,c=G.nomZ+'|'+G.but+'|'+p;if(c!==this.cle){this.cle=c;this.att=0}const t=this.temps[c]=(this.temps[c]||0)+dt,n=this.niv[c]||0,o=G.opt.indices;this.att-=dt;
    if(!this.dit&&t>150&&o&&this.calme()){this.dit=true;G.ui.aide('H','demander un indice si vous êtes bloqué',8)}
    if(!o||n>2||this.att>0)return;if(t>o*60*(1+n*.5)&&this.calme())this.donne(n+1)}
  calme(){const G=this.G,J=G.J,C=G.Z.col;return!J.cacheE&&!J.fige&&J.yeux<.2&&!G._dit&&!G._dits.length&&G.peur<.5&&(!C||C.etat==='absent'||C.dist()>9&&C.etat!=='poursuite')}
  // touche d'indice : le suivant, tout de suite
  demande(){const G=this.G;if(G.mode!=='jeu'||G.enVoyage||G.enCapture||this.tD>G.temps)return;this.tD=G.temps+1.2;if(!G.but||!this.trouve()){G.ui.rappel();return}this.donne(Math.min(3,(this.niv[this.cle]||0)+1))}
  trouve(){const G=this.G;return LISTE.find(l=>l[0]===G.nomZ&&l[1].test(G.but))}
  but(){const G=this.G,Z=G.Z,J=G.J;if(/allonger/.test(G.but||'')){let b=null,d=1e9;for(const c of Z.caches){if(Math.abs(c.dedans.y-J.p.y)>1.2)continue;const k=Math.hypot(c.p.x-J.p.x,c.p.z-J.p.z);if(k<d){d=k;b=c}}return b?[b.dehors.x,b.dehors.z,b.dedans.y]:null}const c=typeof G.cible==='function'?G.cible():G.cible;return c&&Math.hypot(c[0]-J.p.x,c[1]-J.p.z)>.3?c:null}
  donne(n){const G=this.G,l=this.trouve();this.niv[this.cle]=n;this.att=20;if(!l)return;const x=l[Math.min(n,2)+1];let t=tr(typeof x==='function'?x(G.etat):x);
    if(n>2){const b=this.but();if(b){const a=G.Z.montreChemin(b);G.repere(26,true);t+=' '+tr(a?'Suivez les petites empreintes et le repère blanc.':'Suivez le repère blanc.')}}
    G.ui.indice(t.replace(/\{(\w+)\}/g,(_,k)=>G.tk(k)),n);G.S.joue('papier',{v:.35,r:1.25})}
}
