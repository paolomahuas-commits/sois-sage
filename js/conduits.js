// Les cheminées reliées au Grand Conduit : une cheminée allumée est une porte fermée. Et celui qui choisit laquelle emprunter.
import * as T from 'three';
import {flammes,particules} from './moteur.js';
import {alea} from './construire.js';
const PI=Math.PI,c01=x=>Math.max(0,Math.min(1,x)),V=(x,y,z)=>new T.Vector3(x,y,z);
export const TENUE=150,BRAISES=22;
export class Bouche{
  // (x,z) au ras du mur, ry : direction de la pièce ; o.h hauteur du plafond
  constructor(Z,B,x,z,ry,o={}){this.Z=Z;this.G=Z.G;const p=this.p=B.monde(x,0,z);p.y=Z.sol(p.x,p.z,1e3);this.ry=B.ry+ry;this.foyer=.20;this.haut=p.clone().setY(p.y+2.6);this.f=V(Math.sin(this.ry),0,Math.cos(this.ry));this.devant=p.clone().addScaledVector(this.f,1.75);this.etat='eteint';this.t=0;this.k=0;this.suieK=0;this.sk=0;this.nom=o.nom||'';this.brique=o.brique;
    const h=o.h||3.6,L=o.l||1.95,m=o.m||'marbre_mur',n=o.brique?'brique':m;B.at(x,0,z,ry,()=>{const W=1.18,H=1.16,P=.62;
      // manteau : jambages, linteau, tablette, hotte jusqu'au plafond ; le foyer est creux
      for(const s of[-1,1]){B.box(n,s*(W/2+(L-W)/4),H/2+.10,P/2,(L-W)/2,H+.20,P,{ech:1.3});B.box(n,s*(W/2+.13),.62,P+.03,.22,1.24,.10,{bis:.02,ech:1.3});B.box(n,s*(W/2+.13),.08,P+.05,.28,.16,.16,{bis:.02,ech:1.3});if(!o.brique)B.cyl('or',s*(W/2+.13),1.12,P+.085,.045,.045,.03,{rx:PI/2,seg:14})}
      B.box(n,0,H+.20,P/2,L,.24,P,{ech:1.3});B.box(n,0,H+.17,P+.03,W+.5,.22,.10,{bis:.02,ech:1.3});B.box(o.brique?'laque':n,0,H+.38,P/2+.09,L+.26,.09,P+.26,{bis:.025,ech:1.3});
      B.box(o.brique?'brique':'creme',0,(H+.42+h)/2,.24,L*.86,h-H-.42,.48,{ech:1.6});if(o.brique===undefined&&o.miroir!==false){B.vrai('ornate_mirror_01',0,1.72,.52,0,1.0)}
      B.box('suie',0,.62,.03,W,1.30,.05);for(const s of[-1,1])B.box('suie',s*(W/2-.02),.62,.30,.05,1.30,.56);B.box('suie',0,.02,.32,W,.05,.62);B.box('pierre',0,.012,P+.36,L+.2,.03,.66,{bis:.008});B.box('laiton',0,.06,P+.68,L+.1,.07,.03,{bis:.01});
      for(const s of[-1,1]){B.box('fonte',s*.27,.13,.36,.03,.03,.44);B.cyl('fonte',s*.27,.20,.56,.018,.026,.30,{seg:8});B.sph('laiton',s*.27,.37,.56,.034)}
      const col=(cx,cz,sx,sz,o2)=>B.col(cx,h/2,cz,sx,h,sz,0,o2);col(-(W/2+(L-W)/4),P/2,(L-W)/2,P+.1,{vue:true});col((W/2+(L-W)/4),P/2,(L-W)/2,P+.1,{vue:true});B.col(0,h/2,P/2,W,h,P,0,{vue:false,nav:false})});
    this.B2=Z.B;const g=this.g=new T.Group();g.position.copy(p).addScaledVector(this.f,.34);g.rotation.y=this.ry;Z.racine.add(g);const fl=this.fl=flammes(.86,.92);fl.position.y=.17;g.add(fl);const br=this.br=particules(46,{c:[3.2,.8,.12],d:[.6,1.3,.25],v:-1.1,t:.010,lum:1});br.position.y=.15;g.add(br);const su=this.su=particules(150,{c:[.012,.010,.009],d:[.95,1.35,.42],v:1.9,t:.020});g.add(su);this.poele=this.buche(g);
    this.i=Z.use(p.x+this.f.x*.55,p.y+.72,p.z+this.f.z*.55,()=>this.etat==='feu'?'Remettre une bûche':this.etat==='braise'?'Ranimer le feu':'Allumer le feu',()=>this.allume(),{r:2.3,si:()=>this.etat!=='feu'||this.t<TENUE*.6,bouche:this});Z.bouches.push(this)}
  buche(g){const m=this.Z.G.modele('o_buches');m.position.set(0,.13,.02);m.scale.setScalar(.92);m.visible=false;g.add(m);return m}
  get ferme(){return this.etat==='feu'||this.etat==='braise'}
  allume(gratuit){const G=this.G,E=G.etat;if(!gratuit){if(!E.allum){G.dit('Il me faudrait des allumettes.');return}if((E.buches||0)<1){G.dit('Il me faut une bûche. Il y en a dans les paniers à bois.');return}E.buches--;G.ui.sac()}const N=this.Z.col;this.etat='feu';this.t=TENUE*(1+.5*G.aise());this.poele.visible=true;G.S.joue('allumette',{p:this.p,v:.8});G.attend(.7).then(()=>G.S.joue('embrase',{p:this.p,v:.8,ref:3}));if(!this.son)this.son=G.S.boucle('feu',{p:this.p.clone().setY(this.p.y+.4),v:.8,ref:1.8,att:1.2});else this.son.vol(.8);this.Z.surFeu?.(this);return true}
  eteins(souffle){if(this.etat==='eteint')return;this.etat='eteint';this.t=0;this.son?.vol(0,.4);if(souffle)this.G.S.joue('etouffe',{p:this.p,v:1,ref:3});this.poele.visible=false;this.Z.surEteint?.(this)}
  maj(dt){if(this.etat==='feu'||this.etat==='braise'){this.t-=dt;if(this.etat==='feu'&&this.t<=0){this.etat='braise';this.t=BRAISES;this.son?.vol(.35,2)}else if(this.etat==='braise'&&this.t<=0)this.eteins(true)}const v=this.etat==='feu'?Math.min(1,.62+.38*c01(this.t/60)):this.etat==='braise'?.22*c01(this.t/BRAISES+.3):0;this.k+=(v-this.k)*Math.min(1,dt*1.8);this.fl.regle(this.k);this.fl.scale.set(.75+.35*this.k,.45+.65*this.k,1);this.br.regle(this.k*.8);this.sk+=(Math.min(1,this.suieK)-this.sk)*Math.min(1,dt*4);this.su.regle(this.sk)}
}
export class Conduits{
  constructor(Z){this.Z=Z;this.G=Z.G;this.actif=false;this.ph='repos';this.t=40;this.dehors=0;Z.conduits=this;this.L=[];for(let i=0;i<2;i++){const l=new T.PointLight(0xff8a3a,0,9.5,1.7);l.castShadow=i===0;if(!i){l.shadow.mapSize.setScalar(512);l.shadow.bias=-.004;l.shadow.normalBias=.03;l.shadow.camera.near=.1;l.shadow.autoUpdate=false;l.shadow.needsUpdate=true}Z.scene.add(l);this.L.push(l)}}
  // la seconde lampe sert de projecteur quand aucun feu ne la réclame
  projette(x,y,z,i,c=0xffb070){const l=this.L[1];if(l.userData.b)return;l.position.set(x,y,z);l.intensity=i;l.color.setHex(c)}
  intervalle(){const G=this.G;return(58+Math.random()*22-3*G.niveau())*(1+1.1*G.aise())}
  demarre(t){this.actif=true;if(this.Z.col)this.Z.col.ec=false;this.ph='repos';this.t=t??18}
  arrete(){this.actif=false;if(this.b)this.b.suieK=0;this.b=null;this.ph='repos'}
  d(b){const J=this.G.J.p;return Math.hypot(b.devant.x-J.x,b.devant.z-J.z)}
  choisit(){const L=this.Z.bouches.filter(b=>!b.muette),o=L.filter(b=>!b.ferme),n=this.G.niveau();if(!o.length){if(n>=6&&Math.random()<.5){const f=L.filter(b=>this.d(b)>5).sort((a,b)=>a.t-b.t)[0];if(f){f.eteins(true);return f}}return null}const s=b=>{const d=this.d(b);return Math.abs(d-10)+(d<4.5?14:0)+Math.random()*4+(b===this.b0?3:0)};return o.sort((a,b)=>s(a)-s(b))[0]}
  occupe(){const G=this.G;return G.mode!=='jeu'&&G.mode!=='choix'||G.enVoyage||G.enCapture||G.J.fige>0}
  maj(dt){const Z=this.Z,G=this.G,N=Z.col,S=G.S;if(G.cri){for(const l of this.L)l.intensity=0;return}for(const b of Z.bouches)b.maj(dt);
    // les deux feux les plus proches éclairent vraiment la pièce
    {const f=Z.bouches.filter(b=>b.k>.02).sort((a,b)=>this.d(a)-this.d(b));this.L.forEach((l,i)=>{const b=f[i];if(b!==l.userData.b){l.userData.b=b;if(b){l.position.copy(b.p).addScaledVector(b.f,.62);l.position.y+=.62}l.userData.s=0;if(l.castShadow)l.shadow.needsUpdate=true}const t=G.temps,q=G.opt.clign?1:.86+.14*Math.sin(t*9.1+i*2)*Math.sin(t*6.3+1)+.06*Math.sin(t*23);l.intensity=b?15*b.k*q:0;if(l.castShadow&&b&&N&&N.etat!=='absent'&&Math.hypot(N.p.x-b.p.x,N.p.z-b.p.z)<8&&(this.im=(this.im||0)+1)%2===0)l.shadow.needsUpdate=true})}
    if(!this.actif||!N||this.occupe())return;const b=this.b;
    if(this.ph==='repos'){if(N.etat!=='absent'||this.pause)return;this.t-=dt;if(this.t<=0){const c=this.choisit();if(!c){this.t=14;S.joue('racle',{p:G.J.oeil.clone().add(V(alea(-5,5),3,alea(-5,5))),v:.7,ref:4});return}this.b=this.b0=c;this.ph='annonce';this.t=(6.2+4*G.aise())*(c.etat==='eteint'?1:1.2);this.ts=0;Z.surAnnonce?.(c);if(G.opt.diff==='histoire'||!G.etat.vuBouche)G.repere(this.t,true)}}
    else if(this.ph==='annonce'){this.t-=dt;this.ts-=dt;b.suieK=.55;if(this.ts<=0){this.ts=1.5+Math.random()*.7;S.joue('racle',{p:b.haut,v:1,ref:4.5});S.joue('suie',{p:b.p,v:.8,ref:3})}if(b.ferme){b.suieK=1.2;G.attend(.8).then(()=>{b.suieK=0});S.joue('repousse',{p:b.haut,v:1.1,ref:5});G.peurs(.45);this.ph='repos';this.t=this.intervalle()*1.15;G.etat.vuBouche=1;Z.surRepousse?.(b);return}if(this.t<=0){this.ph='sort';G.etat.vuBouche=1;N.sortDe(b,()=>{N.ip=0;N.pat(this.ronde(),1.2);this.ph='dehors';this.t=(42+Math.random()*16+G.niveau()*2.5)*(1-.4*G.aise());Z.surSorti?.(b)})}}
    else if(this.ph==='dehors'){if(N.etat==='absent'){this.fini();return}if(N.etat==='patrouille'||N.etat==='cherche')this.t-=dt;if(N.ec){N.ec=false;this.t=Math.min(this.t,2)}if(this.t<=0&&N.etat==='patrouille'){this.ph='rentre';this.te=0;this.cible=null}}
    else if(this.ph==='rentre'){if(N.etat==='poursuite'){this.ph='dehors';this.t=14;return}if(N.etat==='borde')return;if(N.etat==='entre')return;let c=this.cible;if(!c||c.ferme&&!c.etouffe){const L=Z.bouches.filter(q=>!q.muette).sort((p,q)=>Math.hypot(p.p.x-N.p.x,p.p.z-N.p.z)-Math.hypot(q.p.x-N.p.x,q.p.z-N.p.z));c=this.cible=L.find(q=>!q.ferme)||L[0];if(!c)return;c.etouffe=c.ferme;N.va(c.devant.x,c.devant.z,1.45,()=>{});N.danger=true}
      if(N.etat==='patrouille'||N.etat==='cherche'||N.etat==='enquete'){N.va(c.devant.x,c.devant.z,1.45,()=>{});return}if(N.etat==='pose'&&Math.hypot(N.p.x-c.devant.x,N.p.z-c.devant.z)<1){if(c.ferme){this.te+=dt;N.guV=1;if(this.te>3.2){N.guV=0;c.eteins(true);c.etouffe=false}return}N.danger=false;this.ph='remonte';N.entreDans(c,()=>this.fini())}}
    else if(this.ph==='remonte'&&N.etat==='absent')this.fini()}
  fini(){this.ph='repos';this.t=this.intervalle();this.b=null;const N=this.Z.col;N.danger=false;this.Z.surParti?.()}
  // points de passage près du joueur, puis plus loin
  ronde(){const J=this.G.J.p,P=(this.Z.points||[]).slice().sort((a,b)=>Math.hypot(a[0]-J.x,a[1]-J.z)-Math.hypot(b[0]-J.x,b[1]-J.z)),L=[];for(let i=0;i<P.length&&L.length<6;i++)if(i<3||Math.random()<.6)L.push(P[i]);for(let i=L.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[L[i],L[j]]=[L[j],L[i]]}return L.length?L:[[J.x,J.z]]}
}
