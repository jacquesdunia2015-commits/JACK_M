/* Le mot « Kibo » change de couleur toutes les 0,4 s, aux couleurs des drapeaux des 20 premiers pays. */
(function(){const C=['#0a3161','#b31942','#d80621','#0055a4','#ef4135','#ffce00','#dd0000','#012169','#c8102e','#ee1c25','#ff9933','#138808','#009c3b','#bc002d','#0047a0','#006aa7','#00a1de','#fad201','#20603d','#007fff','#ce1021','#ef3340','#002776','#ffdf00'];
let i=0;const els=()=>document.querySelectorAll('.kibo-w');const slow=matchMedia('(prefers-reduced-motion: reduce)').matches;
setInterval(()=>{if(document.hidden)return;i=(i+1)%C.length;els().forEach((e,j)=>e.style.color=C[(i+j*5)%C.length])},slow?2000:400);})();
