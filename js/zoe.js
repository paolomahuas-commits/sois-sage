// Zoé, sept ans depuis trente ans : posture, marche, regard.
import * as T from 'three';
import {modele} from './construire.js';
import {squelette,tourneOs} from './noel.js';
const dA=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),TH=.66;
function clone(src){const m=new Map(),c=src.clone(true);const par=(a,b)=>{m.set(a,b);for(let i=0;i<a.children.length;i++)par(a.children[i],b.children[i])};par(src,c);c.traverse(o=>{if(!o.isSkinnedMesh)return;let s=null;m.forEach((v,k)=>{if(v===o)s=k});o.skeleton=new T.Skeleton(s.skeleton.bones.map(b=>m.get(b)),s.skeleton.boneInverses);o.bind(o.skeleton,s.bindMatrix);o.frustumCulled=false;o.castShadow=o.receiveShadow=true});return c}
// un autre manteau, une autre écharpe : on repeint les sommets, jamais la peau ni les cheveux
const REP=new Map();
function rhabille(g,teinte){const k=g.uuid+teinte;let r=REP.get(k);if(r)return r;const a=g.attributes.color,n=a.count,s=a.itemSize,t=new T.Color(teinte),d=new Float32Array(n*s);r=g.clone();for(let i=0;i<n;i++){const R=a.getX(i),V=a.getY(i),B=a.getZ(i),j=i*s;let c=[R,V,B];if(n>1000){if(B>R*1.25&&B>.02){const f=B/.15*1.5;c=[t.r*f+.012,t.g*f+.012,t.b*f+.012]}else if(R>.12&&V<R*.3){const f=R/.2*1.3;c=[t.g*f+.05*f,t.b*f+.02*f,t.r*f+.02*f]}}d[j]=c[0];d[j+1]=c[1];d[j+2]=c[2];if(s>3)d[j+3]=1}r.setAttribute('color',new T.BufferAttribute(d,s));REP.set(k,r);return r}
export class Petite{
  constructor(Z,x,z,ry=0,o={}){this.Z=Z;this.G=Z.G;const s=clone(modele(o.bas?'zoe_bas':'zoe',null,true));this.os=squelette(s);this.g=new T.Group();this.g.add(s);this.g.scale.setScalar(o.ech??1);if(o.teinte)s.traverse(m=>{if(m.isMesh&&m.geometry.attributes.color)m.geometry=rhabille(m.geometry,o.teinte)});Z.racine.add(this.g);this.p=new T.Vector3(x,o.y??Z.sol(x,z,1e3),z);this.ry=ry;this.v=0;this.phi=Math.random()*6;this.chem=null;this.tx=0;this.ty=0;this.regarde=true;this.main=0;this.assis=o.assis||0;this.maj(0)}
  va(pts,v,fn){this.chem=pts.slice();this.vs=v;this.fin=fn}
  maj(dt){const G=this.G,t=G.temps;let but=0;if(this.chem){const q=this.chem[0];if(!q){this.chem=null;const f=this.fin;this.fin=null;f?.()}else{const dx=q[0]-this.p.x,dz=q[1]-this.p.z,d=Math.hypot(dx,dz);if(d<.16)this.chem.shift();else{const e=dA(Math.atan2(dx,dz),this.ry);this.ry+=e*Math.min(1,dt*6);but=this.vs;const k=Math.min(d,this.v*dt);this.p.x+=dx/d*k;this.p.z+=dz/d*k;this.p.y+=(this.Z.sol(this.p.x,this.p.z,this.p.y+.4)-this.p.y)*Math.min(1,dt*10)}}}
    this.v+=(but-this.v)*Math.min(1,dt*6);this.phi+=this.v*dt*4.3;const A=Math.min(1,this.v/1.1),s=Math.sin(this.phi),c=Math.cos(this.phi),os=this.os,D=(n,x,y,z)=>tourneOs(os,n,x,y,z),a=this.assis,m=this.main;
    D('bassin',.02,s*.08*A,0);D('dos',.05+.05*A+Math.sin(t*1.6)*.010,-s*.06*A,0);D('torse',.04,-s*.06*A,0);const o=G.J.oeil;let ly=this.regarde&&o?Math.max(-1.1,Math.min(1.1,dA(Math.atan2(o.x-this.p.x,o.z-this.p.z),this.ry))):0,lx=this.regarde&&o?-Math.atan2(o.y-(this.p.y+1.05-(a?.3:0)),Math.max(.5,Math.hypot(o.x-this.p.x,o.z-this.p.z))):.25;this.ty+=(ly-this.ty)*Math.min(1,dt*3||1);this.tx+=(Math.max(-.6,Math.min(.5,lx))-this.tx)*Math.min(1,dt*3||1);D('cou',this.tx*.3,this.ty*.3,0);D('tete',this.tx*.7,this.ty*.7,.03*Math.sin(t*.7));
    for(const[k,q]of[['G',1],['D',-1]]){const S=q*s,C=q*c;D('cuisse'+k,-S*.50*A-a*1.45,0,0);D('tibia'+k,Math.max(0,C)*.72*A+a*1.40,0,0);D('pied'+k,0,0,0);const le=k==='D'?m:0;D('bras'+k,(S*.38*A-.05)*(1-le)-le*1.25-a*.35,0,q*-(TH-.10));D('avant'+k,-.22-.2*A-le*.15-a*.5,0,0);D('main'+k,0,0,0)}
    this.g.position.set(this.p.x,this.p.y-.012*Math.abs(s)*A-a*.24,this.p.z);this.g.rotation.y=this.ry}
}
