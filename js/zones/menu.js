// L'écran d'accueil : le Grand hall après la fermeture. Il est assis, au fond. Sa tête suit.
import * as T from 'three';
import {Zone} from '../zone.js';
import {decorHall} from './hall.js';
import {Conduits} from '../conduits.js';
import {Noel} from '../noel.js';
const V=(x,y,z)=>new T.Vector3(x,y,z),PI=Math.PI;
export class ZoneMenu extends Zone{
  async construit(){decorHall(this);this.drone=.26;this.noel=new Noel(this,{});this.cd=new Conduits(this);for(const b of this.bs)b.i.on=false}
  demarre(){const G=this.G,J=G.J,S=G.S,N=this.noel;S.lieu(2.6,.42,3600);G.boucles.nuit=S.boucle('nuit_magasin',{v:.35,bus:'amb'});this.muz=G.boucles.muz=S.boucle('hautparleur',{p:V(0,5,-4),v:.5,ref:8,rev:1});this.muz.rate?.(.86);J.fige=2;J.aLampe=false;J.lampe=false;J.pose(2.5,-5.6,.32);J.tangage=.03;this.guir.regle(.8);this.allume(.42,2.6);N.apparait(0,-13.05,0,.62);N.assis=1;N.voute=.05;N.muet=true;N.regarde=false;this.bs[0].allume(true);this.bs[0].t=1e6;this.t=0;this.coup=14;this.nr=0}
  update(dt){if(this.t===undefined)return;const G=this.G,J=G.J,N=this.noel;this.t+=dt;const t=this.t;J.p.x=1.9+.45*Math.sin(t*.07);J.p.z=-7.6+.3*Math.sin(t*.05+1);const d=[0-J.p.x,-13.05-J.p.z];J.lacet=Math.atan2(-d[0],-d[1])+.27+.02*Math.sin(t*.11);J.tangage=.035+.012*Math.sin(t*.13);
    // de temps en temps, les lampes faiblissent ; quand elles reviennent, il regarde
    this.coup-=dt;if(this.coup<0){this.coup=17+Math.random()*12;this.nr++;const v=this.nr%3;G.S.joue('etincelle',{p:V(0,3,-8),v:.5,ref:6});this.cre=1.1;G.attend(.45).then(()=>{if(G.Z!==this)return;if(v===0){N.g.visible=false}else{N.g.visible=true;N.regarde=v===1}})}
    this.cre=Math.max(0,(this.cre||0)-dt);const k=this.cre>0?(this.cre>.3?.04:.5):1;this.guir.regle(.8*k);this.vol.regle(.42*k,2.6*(.35+.65*k));this.cd.projette(.9,2.9,-10.6,13*k)}
}
