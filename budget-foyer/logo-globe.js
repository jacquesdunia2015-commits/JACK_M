/* Logo Kibo et globe aux drapeaux, repris de l'application (app/index.html). */
(function(){const $=id=>document.getElementById(id);
const FLAGS=(()=>{
const r=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
const v=(a,b,c)=>r(0,0,10,20,a)+r(10,0,10,20,b)+r(20,0,10,20,c);
const h=(a,b,c)=>r(0,0,30,6.67,a)+r(0,6.67,30,6.67,b)+r(0,13.33,30,6.67,c);
const st=(cx,cy,R,c)=>{let p='';for(let i=0;i<10;i++){const a=Math.PI/5*i-Math.PI/2,q=i%2?R*.4:R;p+=(cx+q*Math.cos(a)).toFixed(2)+','+(cy+q*Math.sin(a)).toFixed(2)+' '}return `<polygon points="${p}" fill="${c}"/>`};
const uj=(w,hh)=>`<svg x="0" y="0" width="${w}" height="${hh}" viewBox="0 0 30 20" preserveAspectRatio="none">${r(0,0,30,20,'#012169')}<path d="M0 0L30 20M30 0L0 20" stroke="#fff" stroke-width="4"/><path d="M0 0L30 20M30 0L0 20" stroke="#c8102e" stroke-width="1.4"/><path d="M15 0V20M0 10H30" stroke="#fff" stroke-width="6"/><path d="M15 0V20M0 10H30" stroke="#c8102e" stroke-width="3.4"/></svg>`;
let us=r(0,0,30,20,'#b31942');for(let i=1;i<13;i+=2)us+=r(0,i*20/13,30,20/13,'#fff');us+=r(0,0,12,10.77,'#0a3161');for(let y=0;y<3;y++)for(let x=0;x<4;x++)us+=`<circle cx="${1.8+x*2.8}" cy="${1.8+y*3.4}" r=".55" fill="#fff"/>`;
const leaf='<path fill="#d80621" d="M15 3.6l1.2 2.4 1.5-.7-.5 3.2 1.9-1.6.4 1.1 1.9-.4-.7 2.1.8.4-3.1 2.4.4 1.2-2.9-.4v2.8h-.6v-2.8l-2.9.4.4-1.2-3.1-2.4.8-.4-.7-2.1 1.9.4.4-1.1 1.9 1.6-.5-3.2 1.5.7z"/>';
const F={
US:us, CA:r(0,0,30,20,'#fff')+r(0,0,7.5,20,'#d80621')+r(22.5,0,7.5,20,'#d80621')+leaf,
FR:v('#0055a4','#fff','#ef4135'), BE:v('#000','#fdda24','#ef3340'), DE:h('#000','#dd0000','#ffce00'), GB:uj(30,20),
CN:r(0,0,30,20,'#ee1c25')+st(5,5,3,'#ff0')+st(10,2,1,'#ff0')+st(12,4.5,1,'#ff0')+st(12,7.5,1,'#ff0')+st(10,10,1,'#ff0'),
IN:h('#ff9933','#fff','#138808')+'<circle cx="15" cy="10" r="2.3" fill="none" stroke="#000080" stroke-width=".7"/>',
JP:r(0,0,30,20,'#fff')+'<circle cx="15" cy="10" r="6" fill="#bc002d"/>',
KR:r(0,0,30,20,'#fff')+'<path d="M10 10a5 5 0 0 1 10 0z" fill="#cd2e3a"/><path d="M10 10a5 5 0 0 0 10 0z" fill="#0047a0"/><path d="M3 4l3-2M24 2l3 2M3 16l3 2M24 18l3-2" stroke="#000" stroke-width="1.6"/>',
CH:r(0,0,30,20,'#da291c')+r(13.5,4,3,12,'#fff')+r(9,8.5,12,3,'#fff'),
NL:h('#ae1c28','#fff','#21468b'), IT:v('#009246','#fff','#ce2b37'), ES:r(0,0,30,20,'#aa151b')+r(0,5,30,10,'#f1bf00'),
SE:r(0,0,30,20,'#006aa7')+r(9,0,4,20,'#fecc00')+r(0,8,30,4,'#fecc00'),
NO:r(0,0,30,20,'#ba0c2f')+r(8,0,6,20,'#fff')+r(0,7,30,6,'#fff')+r(9.5,0,3,20,'#00205b')+r(0,8.5,30,3,'#00205b'),
DK:r(0,0,30,20,'#c8102e')+r(9,0,3,20,'#fff')+r(0,8.5,30,3,'#fff'),
AE:r(0,0,30,6.67,'#00732f')+r(0,6.67,30,6.67,'#fff')+r(0,13.33,30,6.67,'#000')+r(0,0,8,20,'#ff0000'),
SA:r(0,0,30,20,'#006c35')+'<path d="M7 8h16M8 11h14M9 14.5h12" stroke="#fff" stroke-width="1"/>',
BR:r(0,0,30,20,'#009c3b')+'<polygon points="15,2.5 27,10 15,17.5 3,10" fill="#ffdf00"/><circle cx="15" cy="10" r="4.3" fill="#002776"/>',
MX:v('#006847','#fff','#ce1126')+'<circle cx="15" cy="10" r="2" fill="#8c5a2b"/>',
AU:r(0,0,30,20,'#012169')+uj(15,10)+st(7.5,15,2,'#fff')+st(23,5,1.2,'#fff')+st(20,10,1.2,'#fff')+st(26,9,1.2,'#fff')+st(23,16,1.2,'#fff'),
CD:r(0,0,30,20,'#007fff')+'<path d="M-2 22L32 -2" stroke="#f7d618" stroke-width="7"/><path d="M-2 22L32 -2" stroke="#ce1021" stroke-width="4.6"/>'+st(5,4.5,3,'#f7d618'),
RW:r(0,0,30,10,'#00a1de')+r(0,10,30,5,'#fad201')+r(0,15,30,5,'#20603d')+'<circle cx="24" cy="5" r="2.4" fill="#fad201"/>',
BI:'<polygon points="0,0 30,0 15,10" fill="#ce1126"/><polygon points="0,20 30,20 15,10" fill="#ce1126"/><polygon points="0,0 0,20 15,10" fill="#1eb53a"/><polygon points="30,0 30,20 15,10" fill="#1eb53a"/><path d="M0 0L30 20M30 0L0 20" stroke="#fff" stroke-width="2.4"/><circle cx="15" cy="10" r="4.5" fill="#fff"/>'+st(15,8,1.1,'#ce1126')+st(13,11.3,1.1,'#ce1126')+st(17,11.3,1.1,'#ce1126'),
KE:r(0,0,30,20,'#fff')+r(0,0,30,6,'#000')+r(0,7,30,6,'#bb0000')+r(0,14,30,6,'#006600')+'<ellipse cx="15" cy="10" rx="2.6" ry="5" fill="#bb0000" stroke="#000" stroke-width=".6"/>',
PT:r(0,0,12,20,'#046a38')+r(12,0,18,20,'#da291c')+'<circle cx="12" cy="10" r="3.6" fill="#ffe900"/><circle cx="12" cy="10" r="2.3" fill="#da291c"/><rect x="11" y="8.4" width="2" height="2.8" rx=".6" fill="#fff"/>',
RU:h('#fff','#0039a6','#d52b1e'),
TZ:'<polygon points="0,0 30,0 0,20" fill="#1eb53a"/><polygon points="30,0 30,20 0,20" fill="#00a3dd"/><path d="M-2 22L32 -2" stroke="#fcd116" stroke-width="7"/><path d="M-2 22L32 -2" stroke="#000" stroke-width="4.6"/>'
};
const L={US:['en','es'],CA:['en','fr'],FR:['fr'],BE:['fr','nl','de'],DE:['de'],GB:['en'],CN:['zh'],IN:['hi','en'],JP:['ja'],KR:['ko'],CH:['de','fr','it'],NL:['nl'],SE:['sv'],NO:['nb'],DK:['da'],AE:['ar','en','hi'],SA:['ar'],BR:['pt'],ES:['es'],IT:['it'],MX:['es'],AU:['en'],CD:['fr','ln','sw'],RW:['rw','en','fr','sw'],BI:['rn','fr'],KE:['sw','en'],TZ:['sw','en'],PT:['pt'],RU:['ru']};
return {F,L};})();
(()=>{const G=$('globe');if(!G)return;const ks=['US','CA','FR','BE','DE','GB','CN','IN','JP','KR','CH','NL','SE','NO','DK','AE','SA','BR','ES','IT','MX','AU','RW','CD','BI','KE'];for(const k of Object.keys(FLAGS.F))if(!ks.includes(k))ks.push(k);
const svgU=s=>`url("data:image/svg+xml,${encodeURIComponent(s)}")`,NS='xmlns="http://www.w3.org/2000/svg"';
const url=k=>{const m=window.KMAP&&KMAP[k];if(!m)return svgU(`<svg ${NS} viewBox="0 0 30 20" preserveAspectRatio="none">${FLAGS.F[k]}</svg>`);const [x,y,w,h]=m.b;
return svgU(`<svg ${NS} viewBox="0 0 60 40" preserveAspectRatio="none"><defs><clipPath id="c"><path d="${m.d}"/></clipPath><radialGradient id="o" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#2f74d0"/><stop offset="1" stop-color="#0a2a66"/></radialGradient></defs><rect width="60" height="40" fill="url(#o)"/><path d="${m.d}" fill="#0006" transform="translate(.6 .8)"/><g clip-path="url(#c)"><svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 30 20" preserveAspectRatio="xMidYMid slice">${FLAGS.F[k]}</svg></g><path d="${m.d}" fill="none" stroke="#fff" stroke-width=".5" stroke-linejoin="round"/></svg>`)};
const a=G.querySelector('.g-a'),b=G.querySelector('.g-b');let i=0,top=a;a.style.backgroundImage=url(ks[0]);
setInterval(()=>{if(document.hidden)return;i=(i+1)%ks.length;const nx=top===a?b:a;nx.style.backgroundImage=url(ks[i]);nx.style.opacity=1;top.style.opacity=0;top=nx;G.dataset.k=ks[i]},2600);})();
})();
