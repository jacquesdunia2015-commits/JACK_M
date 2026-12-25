(function(){"use strict";
var D=window.ATLAS,P=D.prov,IND=D.ind,$=function(i){return document.getElementById(i)};
var svg=$("m"),NS="http://www.w3.org/2000/svg",VB0=[0,0,1000,985],cur="eb26",sel=-1,selT=-1;
var ROUGE=["#fde8c8","#f9b87a","#f08a4b","#d9542b","#a8261b"],VERT=["#e3f3e9","#a9dcbc","#6cbf8f","#2f9a63","#0b6a3f"],ND="var(--nd)";
function fmt(v,u){if(v==null)return"—";var s=String(v).replace(".",",");return u==="‰"?s+" ‰":s+" %"}
function el(t,a){var e=document.createElementNS(NS,t);for(var k in a)e.setAttribute(k,a[k]);return e}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
/* ---------- couches ---------- */
function couche(id){
 if(id==="eb26"){var cl=[[0,0,ND,"Aucun cas confirmé"],[1,20,"#f6c8c3","1 à 20 cas"],[21,200,"#eb8f86","21 à 200"],[201,1000,"#d4483d","201 à 1 000"],[1001,5000,"#a8261b","1 001 à 5 000"],[5001,1e9,"#6e1410","Plus de 5 000"]];
  return{titre:"Ebola (virus Bundibugyo), épidémie en cours : cas confirmés par province",def:"Cas confirmés cumulés au "+D.eb26.au+". Total RDC : "+D.eb26.cas.toLocaleString("fr-FR")+" cas confirmés et "+D.eb26.deces.toLocaleString("fr-FR")+" décès, dans "+D.eb26.zones+" zones de santé.",src:D.src.don,
   val:function(i){return D.eb26.p[P[i].n]||0},txt:function(i){var v=D.eb26.p[P[i].n];return v?v.toLocaleString("fr-FR")+" cas confirmés":"Aucun cas confirmé"},
   col:function(v){for(var k=0;k<cl.length;k++)if(v>=cl[k][0]&&v<=cl[k][1])return cl[k][2]},leg:cl.map(function(c){return[c[2],c[3]]})}}
 if(id==="ebh"){var cnt=function(i){var n=0;D.ebh.forEach(function(e){if(e[2]===P[i].n)n++});if(!n&&D.eb18.indexOf(P[i].n)>=0)n=1;return n};
  var cc=[ND,"#e6d3f0","#b98fd1","#7d4aa8"];
  return{titre:"Ebola : épidémies passées, de 1976 à 2025",def:"Nombre d’épidémies d’Ebola déclarées dans chaque province actuelle (Ituri et Sud-Kivu : cas lors de l’épidémie du Nord-Kivu de 2018 à 2020).",src:D.src.cdc,
   val:cnt,txt:function(i){var n=cnt(i);return n?n+(n>1?" épidémies":" épidémie"):"Aucune épidémie déclarée"},col:function(v){return cc[Math.min(v,3)]},leg:[[cc[0],"Aucune"],[cc[1],"1"],[cc[2],"2"],[cc[3],"3 ou plus"]]}}
 if(id==="chol"){return{titre:"Choléra en 2026",def:"De début 2026 à fin septembre 2026 : "+D.chol.cas+" cas suspects et "+D.chol.deces+" décès dans "+D.chol.prov+" provinces. Le Sud-Kivu, le Nord-Kivu et le Haut-Katanga réunissent près de 60 % des cas. La source ne nomme pas les autres provinces touchées.",src:D.src.chol,
   val:function(i){return D.chol.top.indexOf(P[i].n)>=0?1:0},txt:function(i){return D.chol.top.indexOf(P[i].n)>=0?"Parmi les 3 provinces les plus touchées":"Détail non publié par la source"},col:function(v){return v?"#2b6cb0":ND},leg:[["#2b6cb0","Parmi les 3 provinces les plus touchées"],[ND,"Pas de détail par province dans la source"]]}}
 var I=IND.filter(function(x){return x.id===id})[0],vals=D.val[id],mn=Math.min.apply(0,vals),mx=Math.max.apply(0,vals),pal=I.s>0?VERT:ROUGE,st=(mx-mn)/5;
 var br=[0,1,2,3,4].map(function(k){return[mn+st*k,mn+st*(k+1)]});
 return{titre:I.l+" (EDS-RDC 2023-2024)",def:I.d+". Moyenne nationale : "+fmt(D.nat[id],I.u)+(D.notenat[id]?" ("+D.notenat[id]+")":"")+". "+(I.s>0?"Plus foncé = meilleure situation.":"Plus foncé = situation plus grave."),src:D.src.eds,
  val:function(i){return vals[i]},txt:function(i){return fmt(vals[i],I.u)},col:function(v){var k=Math.min(4,Math.floor((v-mn)/(st||1)));return pal[k]},
  leg:br.map(function(b,k){return[pal[k],String(Math.round(b[0]*10)/10).replace(".",",")+" à "+String(Math.round(b[1]*10)/10).replace(".",",")+(I.u==="‰"?" ‰":" %")]})}
}
/* ---------- dessin ---------- */
var gP=el("g",{}),gT=el("g",{}),gL=el("g",{}),pth=[];
svg.appendChild(gP);svg.appendChild(gT);svg.appendChild(gL);
P.forEach(function(p,i){var e=el("path",{d:p.d,"class":"p",tabindex:"0",role:"button"});e.addEventListener("click",function(){choisir(i)});
 e.addEventListener("keydown",function(ev){if(ev.key==="Enter"||ev.key===" "){ev.preventDefault();choisir(i)}});
 e.addEventListener("mousemove",function(ev){bulle(ev,"<b>"+esc(p.n)+"</b><br>"+esc(C.txt(i)))});e.addEventListener("mouseleave",cache);pth.push(e);gP.appendChild(e)});
var C;
function peindre(){C=couche(cur);pth.forEach(function(e,i){e.setAttribute("fill",C.col(C.val(i)));e.setAttribute("aria-label",P[i].n+" : "+C.txt(i))});
 $("ct").textContent=C.titre;$("cd").textContent=C.def;$("cs").innerHTML='Source : <a href="'+C.src.u+'" target="_blank" rel="noopener">'+esc(C.src.t)+"</a>";
 $("leg").innerHTML=C.leg.map(function(l){return'<span><i style="background:'+l[0]+'"></i>'+esc(l[1])+"</span>"}).join("");tableau()}
function etiquettes(){gL.innerHTML="";if(sel>=0)return;P.forEach(function(p){var t=el("text",{x:p.c[0],y:p.c[1],"text-anchor":"middle"});t.textContent=p.n.replace(" (ville-province)","");gL.appendChild(t)})}
/* ---------- bulle ---------- */
var B=$("bulle");function bulle(ev,h){var r=$("carte").getBoundingClientRect();B.innerHTML=h;B.hidden=false;var x=ev.clientX-r.left+14,y=ev.clientY-r.top+14;if(x+250>r.width)x=r.width-250;B.style.left=Math.max(4,x)+"px";B.style.top=y+"px"}function cache(){B.hidden=true}
/* ---------- zoom ---------- */
function vb(a){svg.setAttribute("viewBox",a.join(" "))}
function boite(d){var n=d.match(/-?[\d.]+/g).map(Number),x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(var k=0;k<n.length;k+=2){x0=Math.min(x0,n[k]);x1=Math.max(x1,n[k]);y0=Math.min(y0,n[k+1]);y1=Math.max(y1,n[k+1])}var m=Math.max(x1-x0,y1-y0)*.08;return[x0-m,y0-m,x1-x0+2*m,y1-y0+2*m]}
function choisir(i){sel=i;selT=-1;cache();pth.forEach(function(e,k){e.classList.toggle("sel",k===i)});svg.classList.add("zoom");vb(boite(P[i].d));
 gT.innerHTML="";P[i].t.forEach(function(t,k){var o=el("path",{d:t.d,"class":"t"});gT.appendChild(o);var z=el("path",{d:t.d,"class":"tz",tabindex:"0",role:"button","aria-label":t.n});
  z.addEventListener("click",function(){terr(k)});z.addEventListener("keydown",function(ev){if(ev.key==="Enter"||ev.key===" "){ev.preventDefault();terr(k)}});
  z.addEventListener("mousemove",function(ev){bulle(ev,"<b>"+esc(t.n)+"</b><br>Territoire ou ville, province "+esc(P[i].n))});z.addEventListener("mouseleave",cache);gT.appendChild(z)});
 etiquettes();fil();panneau();if(window.innerWidth<900)$("pan").scrollIntoView({behavior:"smooth",block:"start"})}
function terr(k){selT=k;[].forEach.call(gT.querySelectorAll(".tz"),function(z,j){z.classList.toggle("sel",j===k)});fil();panneau()}
function retour(){sel=-1;selT=-1;svg.classList.remove("zoom");pth.forEach(function(e){e.classList.remove("sel")});gT.innerHTML="";vb(VB0);etiquettes();fil();panneau()}
function fil(){var h='<button type="button" id="f0">RDC</button>';if(sel>=0){h+=" › "+(selT>=0?'<button type="button" id="f1">'+esc(P[sel].n)+"</button> › "+esc(P[sel].t[selT].n):esc(P[sel].n))}
 $("fil").innerHTML=h;$("f0").onclick=retour;if($("f1"))$("f1").onclick=function(){choisir(sel)}}
/* ---------- panneau ---------- */
function panneau(){var h="";
 if(sel<0){h='<h2>République démocratique du Congo</h2><p class="chef">26 provinces · capitale : Kinshasa</p>'+
  '<div class="bloc rouge"><b>Ebola en cours (virus Bundibugyo).</b> '+D.eb26.cas.toLocaleString("fr-FR")+" cas confirmés et "+D.eb26.deces.toLocaleString("fr-FR")+" décès au "+D.eb26.au+", dans 8 provinces et "+D.eb26.zones+' zones de santé.<div class="src"><a href="'+D.src.don.u+'" target="_blank" rel="noopener">OMS, 18 déc. 2026</a></div></div>'+
  '<div class="bloc"><b>Choléra en 2026.</b> '+D.chol.cas+" cas suspects et "+D.chol.deces+" décès "+D.chol.periode+", dans "+D.chol.prov+' provinces.<div class="src"><a href="'+D.src.chol.u+'" target="_blank" rel="noopener">ONU Info, chiffres de l’OMS, 14 oct. 2026</a></div></div>'+
  '<div class="bloc"><b>Mpox.</b> '+D.mpox.cas+" cas confirmés et "+D.mpox.deces+" décès en "+D.mpox.mois+'. L’OMS signale que les chiffres récents peuvent être en retard à cause de la riposte contre Ebola.<div class="src"><a href="'+D.src.mpox.u+'" target="_blank" rel="noopener">OMS, rapport n° 69, 14 sept. 2026</a></div></div>'+
  '<p class="note">Touchez ou cliquez une province pour voir ses chiffres, ses épidémies et ses territoires.</p>'+table(-1)}
 else{var p=P[sel],n=p.n;h="<h2>"+esc(n)+'</h2><p class="chef">Chef-lieu : '+esc(p.ch)+" · "+p.t.length+" territoires et villes</p>";
  if(selT>=0)h+='<div class="bloc gris"><b>'+esc(p.t[selT].n)+'</b> (territoire ou ville). Aucune donnée sanitaire publique et fiable n’existe encore à ce niveau. Les chiffres ci-dessous sont ceux de la province.</div>';
  var e26=D.eb26.p[n];if(e26)h+='<div class="bloc rouge"><b>Ebola en cours :</b> '+e26.toLocaleString("fr-FR")+" cas confirmés au "+D.eb26.au+'.<div class="src"><a href="'+D.src.don.u+'" target="_blank" rel="noopener">OMS, 18 déc. 2026</a></div></div>';
  var eh=D.ebh.filter(function(e){return e[2]===n});if(eh.length||D.eb18.indexOf(n)>=0){h+='<div class="bloc"><b>Épidémies d’Ebola passées :</b><ul style="margin:6px 0 0;padding-inline-start:18px">'+eh.map(function(e){return"<li>"+e[0]+" : "+esc(e[1])+", "+e[3].toLocaleString("fr-FR")+" cas, "+e[4].toLocaleString("fr-FR")+" décès ("+esc(e[5])+")</li>"}).join("")+(D.eb18.indexOf(n)>=0?"<li>2018 à 2020 : cas lors de l’épidémie du Nord-Kivu</li>":"")+'</ul><div class="src"><a href="'+D.src.cdc.u+'" target="_blank" rel="noopener">CDC, historique des épidémies d’Ebola</a></div></div>'}
  if(D.chol.top.indexOf(n)>=0)h+='<div class="bloc"><b>Choléra 2026 :</b> parmi les 3 provinces les plus touchées du pays (avec près de 60 % des cas à elles trois).<div class="src"><a href="'+D.src.chol.u+'" target="_blank" rel="noopener">ONU Info, chiffres de l’OMS, 14 oct. 2026</a></div></div>';
  h+=table(sel)+'<p class="note">Les données sanitaires publiques s’arrêtent à la province. Touchez un territoire sur la carte pour le situer.</p>'}
 $("pan").innerHTML=h}
function table(i){var h='<h3>'+(i<0?"Moyennes nationales":"Indicateurs de santé")+'</h3><table><thead><tr><th>Indicateur</th><th style="text-align:end">'+(i<0?"RDC":"Province")+"</th>"+(i<0?"":'<th style="text-align:end">RDC</th>')+"</tr></thead><tbody>";
 IND.forEach(function(I){var v=i<0?D.nat[I.id]:D.val[I.id][i],mx=I.u==="‰"?200:100,c=I.s>0?"#2f9a63":"#d9542b";
  h+="<tr><td>"+esc(I.l)+'<div class="barre"><i style="width:'+Math.min(100,v/mx*100)+"%;background:"+c+'"></i>'+(i<0?"":'<b style="left:'+Math.min(100,D.nat[I.id]/mx*100)+'%"></b>')+'</div></td><td class="v">'+fmt(v,I.u)+"</td>"+(i<0?"":'<td class="v">'+fmt(D.nat[I.id],I.u)+"</td>")+"</tr>"});
 return h+'</tbody></table><div class="src">EDS-RDC 2023-2024 (<a href="'+D.src.eds.u+'" target="_blank" rel="noopener">The DHS Program</a>). '+(i<0?"":"Le trait sombre sur chaque barre marque la moyenne nationale. ")+"Mortalité des moins de 5 ans : 10 ans pour les provinces, 5 ans pour le pays.</div>"}
/* ---------- tableau des 26 provinces ---------- */
var ordre=1;function tableau(){var idx=P.map(function(p,i){return i});idx.sort(function(a,b){return ordre*(C.val(b)-C.val(a))||P[a].n.localeCompare(P[b].n,"fr")});
 $("tb").innerHTML=idx.map(function(i,k){return"<tr><td>"+(k+1)+'</td><td><a href="#carte" data-i="'+i+'">'+esc(P[i].n)+"</a></td><td>"+esc(P[i].ch)+'</td><td class="v">'+esc(C.txt(i))+"</td></tr>"}).join("");$("tt").textContent=C.titre;
 [].forEach.call($("tb").querySelectorAll("a"),function(a){a.onclick=function(ev){ev.preventDefault();choisir(+a.getAttribute("data-i"));$("carte").scrollIntoView({behavior:"smooth"})}})}
$("tri").onclick=function(){ordre=-ordre;$("tri").textContent=ordre>0?"Trier : du plus élevé au plus bas":"Trier : du plus bas au plus élevé";tableau()};
/* ---------- choix de la couche ---------- */
var S=$("couche");S.onchange=function(){cur=S.value;peindre();panneau()};
vb(VB0);peindre();etiquettes();fil();panneau();
})();
