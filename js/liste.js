// Sa liste : les fautes du joueur, ses bonnes actions qui en rayent une, et l'effet sur Lui.
import {tr} from './langue.js';
export const FAUTES={f_tel:'A menti au téléphone.',f_choc:'A mangé un chocolat qui n’était pas pour lui.',f_porte:'A gardé le portefeuille d’une dame.',f_bois:'A pris des bûches sans payer.',f_vitre:'A cassé une vitrine au lieu de chercher.',f_drap:'A soulevé le drap d’un homme qui l’avait prié de ne pas le faire.',f_montre:'A gardé la montre de Roland.',f_lettre:'A ouvert une lettre qui n’était pas la sienne.',f_cadeau:'A ouvert le cadeau d’un autre enfant.',f_zoe:'A menti à Zoé, encore.'};
export const BONNES={b_tel:'A dit la vérité au téléphone.',b_porte:'A rapporté un portefeuille.',b_poupee:'A relevé une poupée tombée.',b_montre:'A rendu sa montre à Roland.',b_lettre:'A retrouvé la lettre qu’il n’avait pas osé remettre.',b_zoe:'A dit la vérité à Zoé.'};
export const CLES=[...Object.keys(FAUTES),...Object.keys(BONNES)];
export const fautes=E=>Object.keys(FAUTES).filter(k=>E[k]).sort((a,b)=>E[a]-E[b]),bonnes=E=>Object.keys(BONNES).filter(k=>E[k]).sort((a,b)=>E[a]-E[b]);
export const niveau=E=>Math.max(0,fautes(E).length-bonnes(E).length);
// lignes du parchemin : [texte, rayée, classe]
export function lignes(E){const f=fautes(E),b=bonnes(E),n=Math.min(b.length,f.length),L=[['24 décembre 1957 : '+(E.f57?'A dit : « C’est Zoé. »':'(l’encre a coulé, la ligne est illisible)'),0,'vieux']];f.forEach((k,i)=>L.push([FAUTES[k],i<n,'']));b.forEach(k=>L.push([BONNES[k],0,'bien']));return L}
export const htmlListe=(E,esc)=>'<p class="nl">'+esc(tr('Simon Varenne, sept ans'))+'</p>'+lignes(E).map(([t,r,c])=>{const m=/^(24 décembre 1957 : )(.*)$/.exec(t);const x=m?tr(m[1])+tr(m[2]):tr(t);return'<p class="'+c+'">'+(r?'<s>'+esc(x)+'</s>':esc(x))+'</p>'}).join('');
