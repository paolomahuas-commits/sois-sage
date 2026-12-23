// Rez-de-chaussée des Grands Magasins Aubrelune : la ronde (1987), le souvenir (1957), la dernière question.
import * as T from 'three';
import {Zone} from '../zone.js';
import {Bat,seme,alea,meubles,ecrit,modele} from '../construire.js';
import {deco,escalator,panneau,sapinGeant,pointeuse,festons,lot,boite,Tourneurs,habilleMur,SERIF} from '../objets.js';
import {Bouche,Conduits} from '../conduits.js';
import {Noel,noelFige} from '../noel.js';
import {Petite} from '../zoe.js';
import {lignes,fautes} from '../liste.js';
import {tr} from '../langue.js';
const V=(x,y,z)=>new T.Vector3(x,y,z),PI=Math.PI,c01=x=>Math.max(0,Math.min(1,x));
const H=4.6;
export function decorHall(Z,o={}){const an=o.an||1987,vieux=an===1957;const B=Z.B=new Bat(Z);seme(24);Z.interieur([-22.2,-.2,-15.2,22.2,10.6,15.2],{dens:vieux?.010:.017,brume:vieux?0x120a06:0x050404,pas:.8,pous:.6});Z.bornes=[-22,-15,22,15];Z.centre=V(5.4,2.2,8.6);
  // --- enveloppe
  deco.salle(B,-22,-15,22,15,H,{mur:'papier_or',bas:1.15,plafond:false,corniche:true,trous:{}});B.box('marbre',0,-.06,0,44,.12,30,{duv:0,var:0});
  const dalle=(x0,z0,x1,z1)=>{B.box('plafondblanc',(x0+x1)/2,H+.05,(z0+z1)/2,x1-x0,.1,z1-z0,{duv:0,var:0});B.box('noir',(x0+x1)/2,H+.32,(z0+z1)/2,x1-x0,.10,z1-z0,{var:0});Z.vol.ecran((x0+x1)/2,H+.2,(z0+z1)/2,x1-x0,.4,z1-z0)};
  dalle(-22,-15,13.2,-7);dalle(17.8,-15,22,-7);dalle(13.2,-15,17.8,-11.4);dalle(-22,7,22,15);dalle(-22,-7,-9,7);dalle(9,-7,13.2,7);dalle(17.8,-7,22,7);dalle(13.2,-3.2,17.8,7);
  // poutres du plafond des bas-côtés
  for(let x=-19;x<=19;x+=4.75){if(Math.abs(x-15.5)>2.6)B.box('creme',x,H-.06,-11,.24,.14,8);B.box('creme',x,H-.06,11,.24,.14,8)}for(const z of[-3.5,0,3.5]){B.box('creme',-15.5,H-.06,z,13,.14,.24);if(z>-1)B.box('creme',15.5,H-.06,z,13,.14,.24)}
  // --- atrium : colonnes, corniche, galerie, verrière
  const COL=[[-9,-7],[-3.2,-7],[3.2,-7],[9,-7],[-9,7],[-3.2,7],[3.2,7],[9,7],[-9,-2.4],[-9,2.4],[9,-2.4],[9,2.4]];for(const[x,z]of COL){deco.colonne(B,x,z,H,.34);B.cyl('creme',x,7.5,z,.20,.18,5.2,{seg:14});B.box('creme',x,10.05,z,.7,.2,.7)}
  for(const[x0,z0,x1,z1]of[[-9,-7,9,-7],[-9,7,9,7],[-9,-7,-9,7],[9,-7,9,7]]){const L=Math.hypot(x1-x0,z1-z0),hz=z0===z1,cx=(x0+x1)/2,cz=(z0+z1)/2;B.box('creme',cx,4.72,cz,hz?L+.5:.5,.62,hz?.5:L+.5,{bis:.03});B.box('or',cx,4.50,cz,hz?L+.56:.56,.06,hz?.56:L+.56);B.box('or',cx,4.98,cz,hz?L+.56:.56,.05,hz?.56:L+.56);deco.gardecorps(B,x0,z0,x1,z1,5.0,{col:false});B.box('creme',cx,10.1,cz,hz?L+.6:.6,.5,hz?.6:L+.6)}
  festons(B,-8.7,-6.72,8.7,-6.72,4.42,6);festons(B,8.7,6.72,-8.7,6.72,4.42,6);festons(B,-8.72,6.7,-8.72,-6.7,4.42,5);festons(B,8.72,-6.7,8.72,6.7,4.42,5);
  for(const[a,b,c,d]of[[-14,-11,14,-11],[-14,11,14,11],[-14,-11,-14,11],[14,-11,14,11]])B.mur('papier_vert',a,b,c,d,5.3,.1,{y:5});Z.colliders=Z.colliders.filter(c=>c.y0<4.5||c.y1<4.6);
  B.box('noir',0,10.55,0,28,.08,22,{var:0});{const g=new T.CircleGeometry(4.6,48);B.add(g,'peint',{x:0,y:10.40,z:0,rx:PI/2,uv:false,teinte:vieux?'#3a5a7c':'#16202e'});for(let i=0;i<12;i++)B.box('fonte',0,10.36,0,.05,.06,9.2,{ry:i*PI/12});for(const r of[1.2,2.4,3.5,4.6])B.add(new T.TorusGeometry(r,.035,6,48),'fonte',{x:0,y:10.35,z:0,rx:PI/2})}
  // mannequins accoudés à la galerie : des silhouettes, rien de plus
  if(!vieux)lot(Z,'mannequin_h',[{x:-7.2,y:5,z:-7.7,ry:.2},{x:9.8,y:5,z:3.6,ry:-1.6},{x:-9.8,y:5,z:-4.6,ry:1.3,c:'#5a2024'}]);
  // --- façade sud : portes de la rue, rideau de fer, vitrines tendues de velours
  for(const x of[-3,0,3]){for(const s of[-1,1]){B.box('laiton',x+s*1.32,1.35,14.80,.08,2.7,.14);B.box('laiton',x+s*.03,1.35,14.80,.05,2.7,.10);B.box('vitrine',x+s*.68,1.35,14.80,1.2,2.6,.02,{var:0,ombre:false});B.cyl('laiton',x+s*.16,1.15,14.70,.018,.018,.7,{seg:8});B.box('laiton',x+s*.68,.10,14.80,1.26,.2,.08)}B.box('laiton',x,2.72,14.80,2.76,.10,.16);if(!o.fer)B.box(vieux?'verre_nuit':'rideau_fer',x,1.4,14.93,2.7,2.75,.05,{duv:0,var:0})}
  if(o.fer){const f=Z.fer=new T.Group();Z.racine.add(f);const b=new Bat({racine:f,colliders:[]});for(const x of[-3,0,3])b.box('rideau_fer',x,1.4,14.90,2.7,2.75,.04,{duv:0,var:0});b.fin();const j=Z.jour=new T.Mesh(new T.PlaneGeometry(9.2,2.9),new T.MeshBasicMaterial({color:0,fog:false}));j.position.set(0,1.42,14.955);j.rotation.y=PI;Z.racine.add(j);for(const x of[-3,0,3]){Z.vol.lampe(x,1.7,13.6,'#ffd2a8',26,13,2);Z.vol.lampe(x*.8,2.2,9.5,'#ffc79a',9,11,2)}Z.vol.lampe(0,9.6,0,'#a9c2e8',20,15,2)}
  B.col(0,1.4,14.85,9,2.8,.3);
  panneau(Z,'SORTIE',0,3.25,14.80,PI,2.2,.42,{f:'#24312a',c:'#d9cfa8'});
  for(const x of[-8.4,8.2,12.2,16.2,20])if(x>-9||!vieux)deco.rideau(B,x,.55,14.74,PI,2.9,2.9);
  // --- tapis et cordons
  deco.tapis(B,0,10.9,3.0,8.0,'moquette');deco.tapis(B,0,-8.3,3.0,5.4,'moquette',.008);
  // --- le sapin
  Z.guir=sapinGeant(Z,B,0,0,8.4);deco.cadeaux(B,0,0,46,2.5,{y:.02});deco.cordon(B,Array.from({length:11},(_,i)=>{const a=i/10*5.5+.4;return[Math.sin(a)*3.3,Math.cos(a)*3.3]}));lot(Z,'ours',[{x:1.9,y:.02,z:2.1,ry:.7,s:1.25,c:'#8a5a34'},{x:-2.3,y:.02,z:1.6,ry:-1,s:1.1,c:'#c9b08a'},{x:-1.4,y:.02,z:-2.5,ry:3.6,c:'#5a3a28'}]);lot(Z,'cassenoisette',[{x:2.55,y:.02,z:.3,ry:1.4,s:2.9},{x:-2.6,y:.02,z:-.6,ry:-1.5,s:2.9}]);
  // --- le trône, sur son estrade
  for(let i=0;i<3;i++){B.box('laque',0,.09+i*.18,-12.55+i*-.28,6.4-i*.9,.18,4.1-i*.6,{bis:.02});B.box('moquette',0,.185+i*.18,-12.55-i*.28,6.3-i*.9,.012,4.0-i*.6,{duv:0,var:0})}Z.plate(0,-12.55,6.4,4.1,.19);Z.plate(0,-12.83,5.5,3.5,.37);Z.plate(0,-13.11,4.6,2.9,.55);
  const tr_=modele('o_trone');tr_.position.set(0,.55,-13.25);tr_.scale.setScalar(1.12);Z.racine.add(tr_);Z.trone=tr_;B.col(0,1.6,-13.35,1.5,2.4,.8,0,{vue:false});
  deco.rideau(B,0,.4,-14.72,0,7.2,4.0);for(const s of[-1,1]){B.box('or',s*3.7,2.3,-14.65,.18,4.4,.18);meubles.cadeau(B,s*2.0,.38,-12.9,.5,.4,.42,s>0?'#8e1b20':'#1d3f2c','#d8b45a',s*.3);meubles.cadeau(B,s*2.5,.20,-12.0,.36,.3,.36,s>0?'#24365a':'#b8a070','#d9d2c0',s*.5);B.cyl('peint',s*2.9,1.3,-11.0,.05,.05,2.2,{teinte:'#d9d2c4',seg:10});for(let k=0;k<7;k++)B.cyl('peint',s*2.9,.36+k*.32,-11.0,.052,.052,.11,{teinte:'#a01218',seg:10,rz:.35});B.sph('or',s*2.9,2.45,-11.0,.10)}
  panneau(Z,'LE PÈRE NOËL VOUS ÉCOUTE',0,3.95,-14.50,0,5.2,.62,{f:'#5a0f13'});
  deco.cordon(B,[[-1.75,-5.8],[-1.75,-7.6],[-1.75,-9.4]]);deco.cordon(B,[[1.75,-5.8],[1.75,-7.6],[1.75,-9.4]]);
  {B.at(3.9,0,-9.4,.35,()=>{for(const a of[0,2.1,4.2])B.cyl('fonte',Math.sin(a)*.24,.62,Math.cos(a)*.24,.014,.018,1.26,{seg:6,rx:-Math.cos(a)*.36,rz:Math.sin(a)*.36});B.vrai('Camera_01',0,1.24,0,PI,2.0);B.col(0,.7,0,.5,1.4,.5,0,{vue:false})});panneau(Z,'PHOTOGRAPHIE\nAVEC LE PÈRE NOËL\n12 F',5.2,1.35,-9.2,.25,.86,.62,{f:'#e2d6bb',c:'#5a0f13',b:'#8a6a34'});B.at(5.2,0,-9.22,.25,()=>{B.cyl('laiton',0,.55,-.03,.02,.02,1.1);B.cyl('laiton',0,.02,-.03,.17,.15,.03,{seg:16})})}
  // --- murs : pilastres, appliques, affiches
  habilleMur(Z,-22,-14.88,22,-14.88,H,{sauf:[[9.6,13.6],[17.6,26.6],[7.6,11.2],[34.4,39.8]],aff:0});habilleMur(Z,-21.88,9.4,-21.88,-14.9,H,{sauf:[[14.6,19]],aff:2});habilleMur(Z,21.88,-14.9,21.88,14.9,H,{sauf:[[11.4,20.4],[24.6,28]],aff:1});habilleMur(Z,22,14.88,-16.4,14.88,H,{sauf:[[0.4,15.4],[17,27],[29,32]],aff:3,dec:1});
  // --- trois cheminées reliées au Grand Conduit
  Z.bs=[new Bouche(Z,B,-10.4,-14.86,0,{h:H,nom:'trone'}),new Bouche(Z,B,-21.86,-7.4,PI/2,{h:H,nom:'parfum'}),new Bouche(Z,B,21.86,11.4,-PI/2,{h:H,nom:'rue'})];deco.panier(B,-8.5,-14.3,0);deco.panier(B,-21.3,-5.6,PI/2);deco.panier(B,21.3,9.5,PI/2);
  // --- parfumerie
  B.at(-15.6,0,-.6,0,()=>{for(const[x,z,r,l]of[[0,2.0,0,3.4],[0,-2.0,PI,3.4],[-2.3,0,-PI/2,2.4],[2.3,0,PI/2,2.4]])B.at(x,0,z,r,()=>deco.comptoir(B,l,.6,{contenu:'flacons'}));B.at(0,0,0,0,()=>{for(let k=0;k<4;k++){const r=.95-k*.2;B.cyl('laque',0,.35+k*.42,0,r,r,.05,{seg:24});B.cyl('miroir_mur',0,.375+k*.42,0,r-.04,r-.04,.008,{seg:24});for(let i=0;i<18-k*4;i++){const a=i/(18-k*4)*6.28,c=['#c98a3a','#d8a0a0','#8fb0a0','#b9a2d0'][i%4],h=alea(.09,.2);B.box('brillant',Math.sin(a)*(r-.12),.38+k*.42+h/2,Math.cos(a)*(r-.12),.06,h,.045,{teinte:c,ry:a})}}B.cyl('laiton',0,.85,0,.05,.05,1.7);B.col(0,.8,0,1.4,1.6,1.4,.78,{vue:false})});B.vrai('CashRegister_01',1.35,1.01,2.0,0,.72)});
  panneau(Z,'PARFUMERIE',-15.6,3.3,-.6,0,3.2,.5,{f:'#241611'});panneau(Z,'PARFUMERIE',-15.6,3.3,-.63,PI,3.2,.5,{f:'#241611'});for(const s of[-1,1])B.cyl('laiton',-15.6+s*1.4,4.05,-.615,.01,.01,1.05,{seg:5});B.box('laiton',-15.6,3.57,-.615,3.3,.03,.05);
  // --- ganterie, bijoux, chapeaux
  B.at(16,0,8.6,0,()=>{for(const[x,z,r,l,c]of[[0,1.9,0,3.2,'gants'],[0,-1.9,PI,3.2,'bijoux'],[-2.2,0,-PI/2,2.3,'gants'],[2.2,0,PI/2,2.3,'bijoux']])B.at(x,0,z,r,()=>deco.comptoir(B,l,.6,{contenu:c,fond:'#141c2c'}))});panneau(Z,'GANTS · FOULARDS',16,3.3,8.6,0,3.4,.46,{f:'#241611'});panneau(Z,'GANTS · FOULARDS',16,3.3,8.57,PI,3.4,.46,{f:'#241611'});for(const s of[-1,1])B.cyl('laiton',16+s*1.5,4.05,8.585,.01,.01,1.05,{seg:5});
  B.vrai('vintage_cabinet_01',-12.6,0,-14.45,0,1);B.vrai('fancy_picture_frame_02',-15.8,2.3,-14.86,0,1.6);B.vrai('vintage_grandfather_clock_01',-6.4,0,-14.55,0,1.15);B.col(-6.4,1.2,-14.55,.7,2.5,.5);
  for(const[x,z,r]of[[6.4,-14.2,.2],[-20.9,-13.9,.6],[20.9,-13.6,-.6]]){B.vrai('potted_plant_01',x,0,z,r,1.35);B.col(x,.5,z,.6,1,.6,0,{vue:false})}
  // --- ascenseurs
  for(const z of[-1.2,2.6])B.at(21.82,0,z,-PI/2,()=>{B.box('marbre_mur',0,1.45,.02,2.5,2.9,.10);B.box('noir',0,1.25,.075,1.5,2.4,.01);for(const s of[-1,1]){B.box('laiton',s*.375,1.22,.09,.74,2.36,.04);for(let k=0;k<5;k++)B.box('or',s*.375,.35+k*.44,.115,.56,.03,.012);B.box('or',s*.375,1.22,.115,.03,2.1,.012)}B.cyl('laiton',0,2.72,.10,.30,.30,.03,{seg:24,rx:PI/2});B.box('fonte',.06,2.76,.125,.17,.014,.01,{rz:.6});B.box('laiton',1.02,1.2,.09,.10,.20,.03)});
  panneau(Z,'ASCENSEURS\nHORS SERVICE',21.70,3.45,.7,-PI/2,1.9,.55,{f:'#241611'});
  // --- escalators vers le premier étage
  Z.esc=[escalator(Z,B,14.4,-3.6,0,{h:4.95,run:7.7}),escalator(Z,B,16.6,-3.6,0,{h:4.95,run:7.7})];for(const[a,b,c,d]of[[13.2,-3.3,13.2,-11.4],[17.8,-3.3,17.8,-11.4],[13.2,-11.4,17.8,-11.4]]){B.mur('creme',a,b,c,d,1.0,.12,{y:H-.05});B.mur('papier_vert',a,b,c,d,2.4,.12,{y:H+.95})}B.box('noir',15.5,7.9,-7.4,4.8,.1,8.6,{var:0});panneau(Z,'1ᵉʳ  JOUETS      2ᵉ  MAISON\n3ᵉ  MODE',15.5,3.55,-2.95,0,3.6,.72,{f:'#241611'});
  Z.plate(15.5,-12.6,4.8,2.6,4.95);
  // --- présentoirs de Noël du bas-côté sud
  for(const[x,z,r]of[[-12.2,9.8,.1],[-6.4,10.2,-.1],[6.6,10.4,.05]])B.at(x,0,z,r,()=>{B.vrai('round_wooden_table_01',0,0,0,0,1,{});B.col(0,.5,0,1.4,1,1.4,0,{vue:false});B.box('jacquard',0,1.005,0,1.02,.012,1.02,{teinte:'#7a1d20',ry:.4})});
  lot(Z,'cassenoisette',[[-12.2,9.8],[-6.4,10.2]].flatMap(([x,z],j)=>Array.from({length:7},(_,i)=>({x:x+Math.sin(i*.9+j)*.42,y:1.01,z:z+Math.cos(i*.9+j)*.42,ry:i*.9+j,s:alea(.8,1.05)}))));for(let i=0;i<9;i++)boite(B,6.6+alea(-.42,.42),1.01+Math.floor(i/5)*.12,10.4+alea(-.36,.36),alea(6),.30,.12,.22,undefined,{plat:true});
  // --- la Grande Boule (1957), ou ce qu'il en reste
  B.at(8.2,0,-10.2,0,()=>{B.cyl('marbre_mur',0,.35,0,.62,.52,.7,{seg:28});B.cyl('laiton',0,.71,0,.56,.56,.03,{seg:28});B.col(0,.5,0,1.1,1,1.1,0,{vue:false})});
  if(vieux){Z.boule=modele('o_boule');Z.boule.position.set(8.2,.72,-10.2);Z.boule.scale.setScalar(1.25);Z.racine.add(Z.boule);const v=new T.Mesh(new T.SphereGeometry(.44,40,28),new T.MeshPhysicalMaterial({color:0xffffff,roughness:.02,transparent:true,opacity:.16,envMapIntensity:3,depthWrite:false}));v.position.y=.62;Z.boule.add(v);Z.verre=v}
  else panneau(Z,'LA GRANDE BOULE À NEIGE\nD’AUBRELUNE\n1923 – 1957',8.2,.98,-9.62,0,.62,.36,{f:'#2a2016',c:'#cbb27a'}),B.at(8.2,0,-9.64,0,()=>B.cyl('laiton',0,.86,0,.012,.012,.3));
  // --- lustres et lampes
  const chaud='#ffb870',G=(x,z,y=3.55,i=12)=>{deco.globe(B,x,y,z,true,.16);Z.vol.lampe(x,y-.1,z,chaud,i*(vieux?1.6:1),10,0)};
  for(const x of[-17.5,-8,0,8,18.5]){G(x,-10.6);G(x,10.8)}for(const x of[-19,-12.2,12.2,19.2])for(const z of[-3.8,3.8])if(!(x===12.2&&z<0))G(x,z);
  for(let i=0;i<14;i++){const a=i*.9,y=1.0+i*.55,r=3.0*(1-i/16)+.6;Z.vol.lampe(Math.cos(a)*r*1.3,y,Math.sin(a)*r*1.3,'#ffa04a',3.4*(vieux?1.5:1),10,0,{mur:false})}
  Z.vol.lampe(0,3.6,-11.2,'#ffd09a',10*(vieux?1.7:1),6.5,0,{bas:1});
  if(vieux)for(const[x,z]of[[-6,-4],[6,-4],[-6,4],[6,4]])Z.vol.lampe(x,8.6,z,'#ffd0a0',26,12,0);
  // veilleuses : la nuit, après la dernière coupure
  Z.vol.lampe(0,10.0,0,'#6f93c8',vieux?0:9,14,1);for(const[x,y,z]of[[0,3.0,14.1],[15.5,3.2,-2.6],[-21,3.1,1.5]])Z.vol.lampe(x,y,z,'#5fe08a',vieux?0:.95,7,1);for(const[x,z]of[[-9,-9.5],[9,9.5],[-15.6,3.6],[12.5,0]])Z.vol.lampe(x,3.9,z,'#8aa0c8',vieux?0:.8,9,1);
  B.at(0,2.95,14.72,PI,()=>B.box('sortie',0,0,0,.42,.14,.03,{ombre:false}));B.box('lampe_eteinte',0,-3,0,.1,.1,.1);
  Z.surface=(x,z)=>Math.abs(x)<1.5&&(z>6.9&&z<14.9||z<-5.6)?'moquette':x>13.6&&x<17.4&&z<-3.6&&z>-11.4?'metal':'pierre';
  return B}
// ================================================================ chapitre 1
export class ZoneHall extends Zone{
  async construit(){const Z=this,G=this.G,E=G.etat,B=decorHall(this),S=G.S;this.drone=.22;
    // --- poste de garde : cloisons vitrées, bureau, téléphone
    const x0=-16.4,z0=9.6;B.mur('boiserie',-22,z0,x0,z0,1.05,.10,{});B.mur('boiserie',x0,z0,x0,15,1.05,.10,{trous:[{d:3.9,l:1.04,b:0,h:1.05}]});for(const[a,b,c,d]of[[-22,z0,x0,z0],[x0,z0,x0,12.95],[x0,14.05,x0,15]]){const L=Math.hypot(c-a,d-b),hz=b===d;B.box('vitrine',(a+c)/2,1.75,(b+d)/2,hz?L:.02,1.4,hz?.02:L,{var:0,ombre:false});B.box('laque',(a+c)/2,2.50,(b+d)/2,hz?L:.12,.14,hz?.12:L);B.col((a+c)/2,1.8,(b+d)/2,hz?L:.1,1.5,hz?.1:L,0,{vue:false});const n=Math.round(L/1.1);for(let i=0;i<=n;i++)B.box('laque',a+(c-a)*i/n,1.75,b+(d-b)*i/n,.07,1.45,.07)}B.box('laque',x0,2.42,13.5,.12,.3,1.1);
    this.pPoste=this.porte(B,x0,0,13.5,PI/2,{w:1.02,h:2.26,sens:-1,bloque:()=>E.lampe?false:'Il me faut d’abord la lampe et les clés.'});
    panneau(this,'GARDIEN',x0+.07,2.62,13.5,PI/2,.9,.2,{f:'#241611'});
    B.at(-21.35,0,12.4,PI/2,()=>{B.vrai('metal_office_desk',0,0,0,0,.86,{teinte:'#8a8272'});B.col(0,.4,0,1.72,.8,.8,0,{vue:false});B.vrai('desk_lamp_arm_01',-.62,.75,-.12,.7,.78);B.vrai('television_02',.62,.68,-.18,-.35,.95);B.vrai('clipboard',.05,.685,.20,.3,1);B.vrai('metal_trash_can',-1.3,0,.1,0,.42)});
    this.vol.lampe(-21.0,1.28,12.9,'#ffc27a',3.0,5,0);this.vol.lampe(-19.2,2.9,12.3,'#ffcf96',4.4,5.5,0);deco.globe(B,-19.2,3.3,12.3,true,.13);
    // téléphone
    const tel=this.tel=new T.Group();tel.position.set(-21.28,.68,12.05);tel.rotation.y=PI/2+.25;this.racine.add(tel);{const b=new Bat({racine:tel,colliders:[]});b.box('brillant',0,.045,0,.21,.09,.20,{teinte:'#0c0b0b',bis:.03});b.box('brillant',0,.10,-.03,.13,.05,.10,{teinte:'#0c0b0b',bis:.02});b.cyl('brillant',0,.098,.05,.058,.05,.02,{teinte:'#161413',seg:22,rx:.5});for(let i=0;i<10;i++)b.cyl('creme',Math.sin(i*.55-2.2)*.036,.112+Math.cos(i*.55-2.2)*.014,.056-Math.cos(i*.55-2.2)*.030,.0075,.0075,.004,{seg:8,rx:.5});b.fin();const c=this.combine=new T.Group();c.position.set(0,.145,-.03);tel.add(c);const d=new Bat({racine:c,colliders:[]});d.box('brillant',0,.012,0,.17,.026,.03,{teinte:'#0c0b0b',bis:.012});for(const s of[-1,1])d.cyl('brillant',s*.09,-.004,0,.032,.026,.036,{teinte:'#0c0b0b',seg:16});d.fin()}
    // carnet, chocolats, lampe et clés, calendrier, portrait
    ecrit(this,-21.14,.700,12.62,0,.17,.23,(g,w,h)=>{g.fillStyle='#3a1a14';g.fillRect(0,0,w,h);g.fillStyle='#d8caa6';g.fillRect(w*.18,h*.16,w*.64,h*.26);g.fillStyle='#3a1a14';g.font=`${h*.075}px ${SERIF}`;g.textAlign='center';g.fillText(tr('Carnet de nuit'),w/2,h*.27);g.font=`${h*.06}px ${SERIF}`;g.fillText('R. Mercier',w/2,h*.36)},{plein:true}).rotation.set(-PI/2,0,PI/2+.2);
    B.at(-21.55,.69,13.18,PI/2-.2,()=>{B.box('velours',0,.02,0,.24,.04,.18,{teinte:'#6a1418'});for(let i=0;i<4;i++)for(let j=0;j<3;j++)if(i*3+j!==5)B.sph('brillant',-.08+i*.053,.048,-.055+j*.055,.020,{teinte:(i+j)%2?'#2a120a':'#5a3018',seg:10})});ecrit(this,-21.36,.735,13.36,0,.16,.05,(g,w,h)=>{g.fillStyle='#e4dcc4';g.fillRect(0,0,w,h);g.fillStyle='#7a1418';g.font=`italic ${h*.6}px ${SERIF}`;g.textAlign='center';g.textBaseline='middle';g.fillText(tr('Pour lui. Ne pas toucher.'),w/2,h/2)},{plein:true}).rotation.set(-PI/2,0,PI/2-.1);
    B.box('laque',-18.2,1.55,14.86,.62,.34,.03);for(let i=0;i<4;i++)B.cyl('laiton',-18.42+i*.15,1.60,14.82,.008,.008,.05,{seg:6,rx:PI/2});
    const lk=this.lk=new T.Group();lk.position.set(-18.2,1.5,14.80);this.racine.add(lk);{const b=new Bat({racine:lk,colliders:[]});b.cyl('chrome',-.12,-.06,0,.020,.020,.17,{seg:14});b.cyl('chrome',-.12,.05,0,.022,.034,.05,{seg:16});b.cyl('vitrine',-.12,.078,0,.032,.032,.004,{seg:16,ombre:false});b.add(new T.TorusGeometry(.034,.004,6,18),'laiton',{x:.10,y:.06});for(let i=0;i<5;i++)b.box('laiton',.07+i*.014,-.015,.004*i,.010,.08,.003,{rz:(i-2)*.16});b.fin()}
    B.vrai('wall_clock',-21.86,2.1,11.1,PI/2,1.1);ecrit(this,-19.6,1.75,14.86,PI,.42,.56,(g,w,h)=>{g.fillStyle='#d9d0ba';g.fillRect(0,0,w,h);g.fillStyle='#8a1418';g.fillRect(0,0,w,h*.2);g.fillStyle='#f0e6cc';g.textAlign='center';g.font=`700 ${h*.09}px ${SERIF}`;g.fillText(tr('DÉCEMBRE 1987'),w/2,h*.135);g.font=`${h*.075}px ${SERIF}`;for(let i=0;i<31;i++){const c=(i+1)%7,l=Math.floor((i+1)/7),x=w*(.12+c*.127),y=h*(.32+l*.135);g.fillStyle='#3a2a20';g.fillText(i+1,x,y);if(i<23){g.strokeStyle='#8a1418';g.lineWidth=3;g.beginPath();g.moveTo(x-w*.04,y-h*.05);g.lineTo(x+w*.04,y+h*.012);g.stroke()}if(i===23){g.lineWidth=5;g.strokeStyle='#8a1418';g.beginPath();g.arc(x,y-h*.022,h*.052,0,7);g.stroke()}}},{plein:true});
    B.vrai('SchoolChair_01',-20.2,0,12.5,-PI/2,.95);B.vrai('vintage_suitcase',-17.4,0,10.2,.2,.5);B.box('laque',-20.3,1.0,9.95,.9,2.0,.45,{bis:.01});B.col(-20.3,1,9.95,.9,2,.45);
    // --- tableau électrique
    B.vrai('power_box_01',-13.4,1.55,14.82,PI,1.3);this.voy=B.box('voyant',-13.24,1.80,14.55,.02,.02,.02,{ombre:false});panneau(this,'ÉCLAIRAGE',-13.4,2.05,14.80,PI,.7,.16,{f:'#241611'});
    // --- pointeuses
    this.H_=[[-5.2,1.45,14.72,PI,'Entrée'],[-21.78,1.45,2.2,PI/2,'Parfumerie'],[3.35,1.45,-14.72,0,'Trône']];this.H_[2]=[4.6,1.45,-14.72,0,'Trône'];for(const[x,y,z,r,n]of this.H_){pointeuse(this,B,x,y,z,r);panneau(this,n,x+Math.sin(r)*.03,y+.42,z+Math.cos(r)*.03,r,.46,.13,{f:'#241611'})}
    // --- mannequins du rez-de-chaussée
    this.T_=new Tourneurs(this,[{x:-11.2,z:4.6,ry:1.2,c:'#6a1d22'},{x:-10.6,z:-4.9,ry:.4,h:1,c:'#33384a'},{x:-19.4,z:5.2,ry:2.0,c:'#7b7468'},{x:11.2,z:10.6,ry:-2,c:'#26352c'},{x:11.0,z:-5.0,ry:-1,h:1,c:'#4a2a20'},{x:6.2,z:12.8,ry:3,c:'#7a1f22'}]);
    // --- portefeuille
    this.pf=new T.Group();this.pf.position.set(-12.62,.02,2.5);this.racine.add(this.pf);{const b=new Bat({racine:this.pf,colliders:[]});b.box('cuir',0,.012,0,.12,.022,.095,{teinte:'#5a2c1a',bis:.006,ry:.5});b.box('papier_blanc',.03,.026,.01,.05,.002,.06,{ry:.8});b.fin()}
    // --- Lui
    this.noel=new Noel(this,{vitP:3.2});new Conduits(this);this.points=[[-15,4.5],[-5,9],[5,9],[11,2],[-11,-9],[5,-9]];
    // cadeau pour Simon
    this.cad=new T.Group();this.cad.position.set(0,1.42,-13.0);this.cad.visible=false;this.racine.add(this.cad);{const b=new Bat({racine:this.cad,colliders:[]});meubles.cadeau(b,0,0,0,.30,.22,.22,'#8e1b20','#d8b45a',.2);b.fin()}
    this.interactions()}
  interactions(){const Z=this,G=this.G,E=G.etat,S=G.S;
    this.iTel=this.use(-21.2,.80,12.05,'Répondre',()=>this.appel(),{on:false,r:2.2});
    this.iCar=this.use(-21.14,.72,12.62,'Lire le carnet de Roland',async()=>{await G.lit({style:'cahier',titre:'Carnet de nuit',texte:'Pour celui qui me remplacera.\n\nPointer aux trois horloges : Entrée, Parfumerie, Trône. Puis éteindre le sapin, au tableau, à côté du poste.\n\nNe pas s’asseoir sur le trône. Ne pas lui parler. Ne rien ouvrir de ce qui est emballé.\n\nS’il manque du bois près d’une cheminée, en remettre. Toujours.',signe:'Roland Mercier, gardien de nuit, 1957 – 1987'});if(!E.carnet){E.carnet=1;await G.dit('« Ne pas lui parler. » Parler à qui ?');if(!E.lampe)G.objectif('Prendre la lampe et les clés',[-18.2,14.4])}},{on:false,r:2.2});
    this.iLam=this.use(-18.2,1.5,14.8,'Prendre la lampe et les clés',()=>{this.iLam.on=false;this.lk.visible=false;E.lampe=1;G.J.aLampe=true;G.J.lampe=true;S.joue('prend');S.joue('verrou',{v:.3,delai:.2});G.ui.aide('F','Allumer ou éteindre la lampe',7);this.debut()},{on:false,r:2.1});
    this.iCho=this.use(-21.45,.74,13.18,'Prendre un chocolat',()=>{this.iCho.on=false;S.joue('papier',{v:.5});G.dit('Un seul. Personne ne les compte.').then(()=>G.faute('f_choc'))},{on:false,r:2.0});
    // pointeuses
    this.iH=this.H_.map(([x,y,z,r,n],i)=>this.use(x+Math.sin(r)*.12,y,z+Math.cos(r)*.12,'Pointer',()=>this.pointe(i),{on:false,r:2.0,ang:.5}));
    this.iPf=this.use(-12.62,.12,2.5,'Ramasser le portefeuille',async()=>{this.iPf.on=false;S.joue('prend');await G.lit({style:'',titre:'Portefeuille de cuir',texte:'Vingt francs en petite monnaie.\n\nUne carte de service : « Marchand, Josette. Entretien, équipe de nuit. »\n\nUne photographie usée. Une fille de sept ans, un béret, un sourire à qui il manque une dent. Au dos, au crayon : « Zoé, Noël 1957. »'});const i=await G.choix('Que faire du portefeuille ?',['Le déposer au poste de garde','Garder l’argent']);this.pf.visible=false;if(i===0){await G.dit('Je le laisserai sur le bureau. Elle le retrouvera.');G.bonne('b_porte')}else{E.argent=(E.argent||0)+20;S.joue('monnaie',{v:.6});await G.dit('Vingt francs. Elle ne s’en apercevra pas.');G.faute('f_porte')}},{on:false,r:2.2,ang:.6});
    this.iTab=this.use(-13.4,1.6,14.7,'Éteindre le sapin',()=>this.eteint(),{on:false,r:2.2});
    this.iCad=this.use(0,1.55,-13.0,'Ouvrir le cadeau',()=>this.cadeau(),{on:false,r:2.6,ang:.55});
    for(const b of this.bs)b.i.on=false}
  demarre(e){const G=this.G,E=G.etat,J=G.J,S=G.S,N=this.noel;S.lieu(2.6,.42,3600);this.nuit=S.boucle('nuit_magasin',{v:.35,bus:'amb'});G.boucles.nuit=this.nuit;
    this.muz=S.boucle('hautparleur',{p:V(0,5,0),v:e<3?.55:0,ref:7,rev:1});G.boucles.muz=this.muz;this.guir.regle(e<3?.85:0);this.allume(e<3?1:0,1);E.chap1=1;
    if(e<3){N.apparait(0,-13.05,0,1.30);N.assis=1;N.regarde=false;N.muet=true;N.voute=.02;N.p.y=.62;N.voP=.02}
    if(e===0){J.pose(-19.0,12.5,PI/2-.05);G.objectif('Répondre au téléphone',[-20.6,12.1]);this.iTel.on=true;this.sonne=1;this.maj.push(dt=>{if(!this.sonne)return;this.sonne-=dt;if(this.sonne<=0){this.sonne=4.6;S.joue('telephone',{p:V(-21.2,.8,12.05),v:.9,ref:3})}});G.attend(1).then(()=>G.ui.carte('Chapitre 1','La ronde'));G.attend(1.5).then(()=>G.ui.aide('Z Q S D',G.manette.actif?'se déplacer. Stick droit pour regarder':'se déplacer. Souris pour regarder',8));G.attend(10).then(()=>{if(this.iTel.on)G.ui.aide('E','Répondre, lire, ouvrir',8)})}
    if(e>=1){E.lampe=1;J.aLampe=true;J.lampe=true;this.lk.visible=false;this.iCar.on=true}
    if(e===1){J.pose(-17.4,13.4,-PI/2);this.debut(true)}
    if(e===2){this.n=3;E.chap1=1;J.pose(1.8,-10.4,PI);this.muz.vol(.3);this.pretEteint()}
    if(e===3){J.pose(0,-10.2,PI);this.versHaut()}
    this.quand(()=>J.p.y>4.2&&J.p.z<-10,()=>G.va('jouets',0));
    this.maj.push(()=>{if(J.p.x>13.4&&J.p.x<17.6&&J.p.z<-3.6&&!this.libreHaut&&J.p.y>1.1){J.p.z=Math.max(J.p.z,-5.4);if(!this.dH||G.temps>this.dH){this.dH=G.temps+9;G.dit('La ronde d’abord. Les étages ensuite.')}}})}
  async appel(){const G=this.G,S=G.S,J=G.J;this.iTel.on=false;this.sonne=0;J.fige++;J.regard={p:V(-21.28,.95,12.05),v:3};this.combine.visible=false;S.joue('decroche',{v:.7});await G.attend(.7);const D=t=>G.dit(t,{cl:'tel'});await D('Monsieur Varenne ? Ici la direction. Vous êtes à l’heure, c’est bien.');await D('Merci de remplacer Roland. Trente ans de nuits chez nous, et il disparaît un 23 décembre.');await D('Vous n’étiez jamais venu chez Aubrelune, n’est-ce pas ?');J.regard=null;
    const i=await G.choix('Étiez-vous déjà venu ici ?',['Non, jamais.','Une fois. J’avais sept ans.']);J.regard={p:V(-21.28,.95,12.05),v:3};if(i===0){await D('Vraiment ? C’est curieux. J’aurais juré le contraire.');G.faute('f_tel')}else{await D('Je sais, monsieur Varenne.');G.bonne('b_tel')}await G.attend(1.2);await D('Le carnet de Roland est devant vous. Faites ce qu’il dit. Tout ce qu’il dit.');S.joue('decroche',{v:.6,r:.8});this.combine.visible=true;J.regard=null;J.fige=Math.max(0,J.fige-1);await G.attend(.8);await G.dit('Je n’ai jamais dit à personne que j’étais venu ici.');this.iCar.on=this.iLam.on=this.iCho.on=true;G.objectif('Lire le carnet de Roland',[-20.6,12.6])}
  debut(vite){const G=this.G,E=G.etat;this.iCar.on=true;this.n=0;this.fait=[0,0,0];for(const h of this.iH)h.on=true;this.iPf.on=!E.f_porte&&!E.b_porte;this.pf.visible=this.iPf.on;if(!vite)G.sauve('ronde',1);const o=()=>G.objectif('Pointer aux trois horloges ('+this.n+' sur 3)',()=>{const p=G.J.p;let b=null,d=1e9;this.H_.forEach((h,i)=>{if(this.fait[i])return;const k=Math.hypot(h[0]-p.x,h[2]-p.z);if(k<d){d=k;b=h}});return b?[b[0]+Math.sin(b[3]),b[2]+Math.cos(b[3])]:null});this.oH=o;o();
    this.declic(-15.6,-.6,5.2,()=>G.dit('La même odeur qu’à l’époque. Poudre et sapin.'));this.declic(8.2,-9,2.6,()=>G.dit('La Grande Boule à neige… Ils n’ont jamais enlevé le socle.'));
    this.declic(0,-10.2,4.4,async()=>{G.J.regard={p:V(0,2.4,-13),v:2.2};await G.dit('Le mannequin du Père Noël. Je ne me souvenais pas qu’il était si grand.');G.J.regard=null})}
  async pointe(i){const G=this.G,S=G.S;if(this.fait[i])return;this.fait[i]=1;this.iH[i].on=false;this.n++;const h=this.H_[i];S.joue('pointe',{p:V(h[0],h[1],h[2]),v:.9});
    if(this.n<3)this.oH();if(this.n===1){await G.dit('21 heures passées de quatre minutes. Une de faite.');this.T_.actif=true}
    if(this.n===2){await G.attend(.6);S.joue('boule_tombe',{p:V(1.8,1,1.6),v:.9,ref:3});G.peurs(.4);await G.attend(1.4);await G.dit('Une boule du sapin. C’est tout.');this.noel.regarde=true;this.regK=1}
    if(this.n===3){G.sauve('ronde',2);this.muz.rate?.(.82);await G.attend(1.2);this.pretEteint()}}
  pretEteint(){const G=this.G;this.iTab.on=true;for(const h of this.iH)h.on=false;G.objectif('Éteindre le sapin, au tableau électrique',[-13.4,14.0]);G.dit('Trois sur trois. Il reste le sapin.');this.T_.actif=true;this.noel.regarde=true;
    // sur le trône, il a tourné la tête
    this.quand(()=>G.J.p.z>-2&&this.noel.g.visible,()=>{this.noel.guV=0})}
  async eteint(){const G=this.G,S=G.S,J=G.J,N=this.noel;this.iTab.on=false;S.joue('levier',{p:V(-13.4,1.6,14.8),v:.9});this.muz.rate?.(.45);this.muz.vol(0,1.2);await G.attend(.5);this.guir.regle(.4);this.allume(.45);await G.attend(.35);this.guir.regle(0);this.allume(0);S.joue('sourd',{v:.7,bus:'mus'});N.disparait();this.trVide=true;G.peurs(.5);await G.attend(2.6);await G.dit('Voilà. Le magasin dort.');await G.attend(1.0);
    S.joue('grelots',{p:V(0,2,-12),v:1,ref:7,r:.8});S.joue('pas_lui',{p:V(0,.5,-11),v:1,ref:7,delai:1.1});S.joue('pas_lui',{p:V(-3,.5,-12),v:1,ref:7,delai:1.9});S.joue('conduit',{p:V(-10.4,3,-14.6),v:1,ref:8,delai:3.0});G.peurs(.8);await G.attend(4.6);await G.dit('Il y a quelqu’un ?');await G.attend(1.2);S.joue('radio',{p:V(0,1.5,-13),v:1,ref:8});await G.dit('Quelque chose grésille. Du côté du trône.');G.objectif('Aller voir ce qui grésille près du trône',[0,-11.4]);this.cad.visible=true;this.iCad.on=true;this.gres=3;this.maj.push(dt=>{if(!this.iCad.on)return;this.gres-=dt;if(this.gres<=0){this.gres=4.5;S.joue('radio',{p:V(0,1.5,-13),v:.8,ref:5})}});this.declic(0,-10,3.6,async()=>{G.peurs(.6);J.regard={p:V(0,2.0,-13.2),v:3};S.joue('choc1',{v:.35,bus:'mus'});await G.dit('Le mannequin. Où est le mannequin ?');J.regard=null})}
  async cadeau(){const G=this.G,S=G.S,J=G.J,E=G.etat;this.iCad.on=false;await G.lit({style:'liste',titre:'Étiquette',texte:'Pour Simon.\n\nTu as mis trente ans à revenir.'});S.joue('papier',{v:.9});this.cad.visible=false;E.talkie=1;E.chap1=2;await G.attend(.6);await G.dit('Un talkie-walkie d’enfant. Il est allumé.');await G.zoe('…quelqu’un ? Est-ce que quelqu’un m’entend ?');await G.dit('Qui est là ?');await G.zoe('Il est sorti. Il sort toujours quand on éteint.');await G.zoe('Ne reste pas en bas. Monte. Monte vite.');G.sauve('ronde',3);this.versHaut()}
  versHaut(){const G=this.G,S=G.S,J=G.J,E=G.etat,N=this.noel;E.talkie=1;this.libreHaut=true;this.esc[1].v=1;this.escS=S.boucle('escalator',{p:V(16.6,1.5,-6),v:.9,ref:3.4});G.boucles.esc=this.escS;S.joue('moteur',{p:V(16.6,1,-5),v:.9,ref:6});G.objectif('Monter par l’escalator',()=>J.p.z<-1.6&&J.p.x>13.4?[16.6,-10.6]:[16.6,-2.0]);
    // il est debout près du sapin, le temps d'un éclair
    this.declic(11.6,-1.6,3.4,async()=>{N.apparait(4.4,1.3,Math.atan2(J.p.x-4.4,J.p.z-1.3));N.voute=.05;N.muet=true;N.regarde=true;J.regard={p:V(4.4,1.9,1.3),v:7};S.joue('etincelle',{p:V(0,2,0),v:1,ref:6});this.guir.regle(1);this.allume(.55);G.choc('choc1',.8,.7);await G.attend(1.05);this.guir.regle(0);this.allume(0);await G.attend(.25);this.guir.regle(.9);this.allume(.45);await G.attend(.35);this.guir.regle(0);this.allume(0);N.disparait();N.muet=false;J.regard=null;await G.attend(.7);G.zoe('Cours !')})}
  update(dt){const G=this.G,N=this.noel;if(N&&this.regK&&N.etat==='pose'){N.guV=0}}
}
