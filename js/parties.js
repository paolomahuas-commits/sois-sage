// Les parties : plusieurs parties en parallèle, enregistrées dans le navigateur (et dans le compte Claude quand le jeu y tourne), et un code de reprise.
import {tr,langue} from './langue.js';
import {CLES} from './liste.js';
const CLE='soissage-parties',VIEUX='soissage-sauvegarde';
export const lis=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},ecris=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
export const CHAP={ronde:'La ronde',jouets:'Le rayon jouets',literie:'L’appartement témoin',mode:'Les essayages',soussol:'La chaufferie',souvenir:'1957',hotte:'La hotte',trone:'As-tu été sage ?'};
const ZC=Object.keys(CHAP),ETAPES=[3,4,3,3,3,0,1,0],DR=[...CLES,'liste','secret'],DF=['histoire','normale','cauchemar'],A32='0123456789ABCDEFGHJKMNPQRSTVWXYZ';
export const chapitre=s=>tr('Chapitre {n} : {t}',{n:ZC.indexOf(s.z)+1,t:tr(CHAP[s.z]||'')});
// --- code de reprise : 50 bits (lieu, étape, difficulté, minutes, liste, bûches, argent, contrôle) en dix caractères sans ambiguïté
const M39=(1n<<39n)-1n,melange=(p,c)=>p^((BigInt(Math.imul(c+77,2654435761)>>>0)*2654435789n>>5n)&M39),controle=p=>{let h=2166136261;for(let i=0;i<7;i++){h^=Number((p>>BigInt(i*6))&63n);h=Math.imul(h,16777619)}h^=h>>>15;return h&2047};
export function code(s){if(!s||!ZC.includes(s.z))return'';const E=s.etat||{};let p=0n,k=0n;const met=(v,n)=>{p|=BigInt(Math.max(0,Math.min((1<<n)-1,v|0)))<<k;k+=BigInt(n)};met(ZC.indexOf(s.z),3);met(s.e,3);met(DF.indexOf(s.diff||'normale'),2);met(Math.round((s.duree||0)/60),7);for(const q of DR)met(E[q]?1:0,1);met(E.buches||0,2);met(Math.round((E.argent??40)/4),4);const c=controle(p);let v=(melange(p,c)<<11n)|BigInt(c),t='';for(let i=0;i<10;i++){t=A32[Number(v&31n)]+t;v>>=5n}return t.slice(0,5)+'-'+t.slice(5)}
export function decode(t){t=(t||'').toUpperCase().replace(/O/g,'0').replace(/[IL]/g,'1').replace(/U/g,'V').replace(/[^0-9A-Z]/g,'');if(t.length!==10)return null;let v=0n;for(const c of t){const i=A32.indexOf(c);if(i<0)return null;v=v*32n+BigInt(i)}const c=Number(v&2047n);let p=melange(v>>11n,c);if(controle(p)!==c)return null;const lit=n=>{const r=Number(p&((1n<<BigInt(n))-1n));p>>=BigInt(n);return r};const z=lit(3),e=lit(3),d=lit(2),m=lit(7),etat={};let n=0;for(const q of DR)if(lit(1))etat[q]=CLES.includes(q)?++n:1;etat.buches=lit(2);etat.argent=lit(4)*4;if(z>=ZC.length||e>ETAPES[z]||d>2)return null;if(z)etat.allum=1;return{z:ZC[z],e,etat,diff:DF[d],duree:m*60}}
export const ilYA=t=>{const m=Math.round((Date.now()-t)/6e4);if(m<1)return tr('à l’instant');if(m<60)return tr(m>1?'il y a {n} minutes':'il y a une minute',{n:m});const h=Math.round(m/60);if(h<24)return tr(h>1?'il y a {n} heures':'il y a une heure',{n:h});const j=Math.round(h/24);return j<2?tr('hier'):j<30?tr('il y a {n} jours',{n:j}):tr('le {n}',{n:new Date(t).toLocaleDateString(langue()==='en'?'en-GB':'fr-FR',{day:'numeric',month:'long'})})};
export const nomP=p=>{const m=/^(?:Partie|Game) (\d+)$/.exec(p.nom);return m?tr('Partie {n}',{n:m[1]}):p.nom}; // les noms donnés d'office suivent la langue
export const minutes=s=>{const m=Math.round((s||0)/60);return m<1?tr('moins d’une minute'):m<60?tr(m>1?'{n} minutes':'une minute',{n:m}):`${Math.floor(m/60)} h ${String(m%60).padStart(2,'0')}`};
export class Parties{
  constructor(){const d=lis(CLE);this.liste=Array.isArray(d?.liste)?d.liste.filter(p=>p&&ZC.includes(p.z)):[];this.suppr=d?.suppr||[];this.local=ecris(CLE,d||{liste:[],suppr:[]});this.att={};this.surChange=null;
    const v=lis(VIEUX);if(v&&ZC.includes(v.z)&&!this.liste.length){this.ajoute('Partie 1','normale',{z:v.z,e:v.e,etat:v.etat||{}});try{localStorage.removeItem(VIEUX)}catch{}}}
  nom(){let n=1;const m=n=>tr('Partie {n}',{n});while(this.liste.some(p=>nomP(p)===m(n)))n++;return m(n)}
  ajoute(nom,diff,s={z:'ronde',e:0,etat:{argent:40,buches:0}}){const p={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),nom:(nom||'').trim().slice(0,28)||this.nom(),diff,z:s.z,e:s.e,etat:{...s.etat},duree:s.duree||0,maj:Date.now(),cree:Date.now(),morts:0,fini:null};this.liste.push(p);this.note(p);return p}
  note(p){p.maj=Date.now();this.garde();this.envoie('p-'+p.id,p)}
  supprime(id){this.liste=this.liste.filter(p=>p.id!==id);this.suppr=[...this.suppr,id].slice(-60);this.garde();this.envoie('p-'+id,{id,suppr:true,maj:Date.now()})}
  garde(){this.local=ecris(CLE,{liste:this.liste,suppr:this.suppr})}
  tri(){return[...this.liste].sort((a,b)=>b.maj-a.maj)}
  derniere(){return this.tri().find(p=>!p.fini)||null}
  // --- copie dans le compte Claude de la personne, visible d'elle seule ; absente partout ailleurs
  async relie(reglages){try{const c=window.claude;if(!c?.use)return;const[db,user]=await Promise.all([c.use('db'),c.use('user')]);const id=db&&user?await user.id():null;if(!id)return;const col=db.collection('data/users/'+id),s=await col.get();this.col=col;let neuf=false;const vus={};
      for(const d of s.docs){const p=structuredClone(d.data()||{});if(d.id==='reglages'){vus.reglages=p;continue}if(!p.id)continue;vus[p.id]=p;if(p.suppr){if(this.liste.some(q=>q.id===p.id)){this.liste=this.liste.filter(q=>q.id!==p.id);neuf=true}continue}if(this.suppr.includes(p.id)||!ZC.includes(p.z))continue;const q=this.liste.find(q=>q.id===p.id);if(!q){this.liste.push(p);neuf=true}else if(p.maj>q.maj){Object.assign(q,p);neuf=true}}
      for(const p of this.liste)if(!vus[p.id]||p.maj>vus[p.id].maj)this.envoie('p-'+p.id,p);for(const i of this.suppr)if(vus[i]&&!vus[i].suppr)this.envoie('p-'+i,{id:i,suppr:true,maj:Date.now()});
      if(neuf)this.garde();reglages?.(vus.reglages||null);this.surChange?.()}catch(e){console.warn('sauvegarde en ligne indisponible',e?.code||e)}}
  envoie(doc,v){if(!this.col)return;this.att[doc]=structuredClone(v);if(!this.enCours)this.vide()}
  async vide(){this.enCours=true;for(let k;k=Object.keys(this.att)[0];){const v=this.att[k];delete this.att[k];for(let i=0;i<2;i++){try{await this.col.doc(k).set(v);break}catch(e){if(i||e?.code!=='unavailable'){console.warn('sauvegarde en ligne refusée',e?.code||e);break}await new Promise(r=>setTimeout(r,900+Math.random()*900))}}}this.enCours=false}
  ou(){return tr(this.col?'Vos parties sont gardées dans votre compte Claude. Vous seul les voyez.':this.local?'Vos parties sont gardées dans ce navigateur. Le code permet de reprendre sur un autre ordinateur.':'Ce navigateur ne garde rien en mémoire. Notez le code de reprise avant de quitter.')}
}
