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
PL:r(0,0,30,10,'#fff')+r(0,10,30,10,'#dc143c'),
GR:(()=>{let g='';for(let i=0;i<9;i++)g+=r(0,i*20/9,30,20/9+.02,i%2?'#fff':'#0d5eaf');return g+r(0,0,11.1,11.1,'#0d5eaf')+r(4.44,0,2.22,11.1,'#fff')+r(0,4.44,11.1,2.22,'#fff')})(),
CY:r(0,0,30,20,'#fff')+'<path d="M7 8.5l3-1.6 4 .4 3.2-1.3 3.4-.6 2.6-.9-1.6 1.9-2.8 1.5-2.4 1.6-2.6.3-1.2 1.2-2.2-.3-2.1.6-1.3-.9z" fill="#d57800"/><path d="M10 14.5q5 3 10 0M11 15.6l-1-1.1M13 16.6l-.6-1.3M17 16.6l.6-1.3M19 15.6l1-1.1" stroke="#4e5b31" stroke-width=".9" fill="none"/>',
TR:r(0,0,30,20,'#e30a17')+'<circle cx="11" cy="10" r="5" fill="#fff"/><circle cx="12.25" cy="10" r="4" fill="#e30a17"/>'+st(17.3,10,2.3,'#fff'),
AT:h('#c8102e','#fff','#c8102e'),
IE:v('#169b62','#fff','#ff883e'),
FI:r(0,0,30,20,'#fff')+r(8,0,5,20,'#002f6c')+r(0,7.5,30,5,'#002f6c'),
LU:h('#ed2939','#fff','#00a1de'),
CG:'<polygon points="0,0 20,0 0,20" fill="#009543"/><polygon points="30,0 30,20 10,20" fill="#dc241f"/><polygon points="20,0 30,0 10,20 0,20" fill="#fbde4a"/>',
CM:v('#007a5e','#ce1126','#fcd116')+st(15,10,2.6,'#fcd116'),
CI:v('#f77f00','#fff','#009e60'),
SN:v('#00853f','#fdef42','#e31b23')+st(15,10,2.6,'#00853f'),
NG:v('#008751','#fff','#008751'),
GH:h('#ce1126','#fcd116','#006b3f')+st(15,10,2.6,'#000'),
ZA:r(0,0,30,10,'#e03c31')+r(0,10,30,10,'#001489')+'<path d="M0 0L13 10H30M0 20L13 10" stroke="#fff" stroke-width="6.5" fill="none"/><path d="M0 0L13 10H30M0 20L13 10" stroke="#007749" stroke-width="4" fill="none"/><polygon points="0,2.6 9.6,10 0,17.4" fill="#ffb81c"/><polygon points="0,4.2 7.6,10 0,15.8" fill="#000"/>',
UG:(()=>{let g='';['#000','#fcdc04','#d90000','#000','#fcdc04','#d90000'].forEach((c,i)=>g+=r(0,i*20/6,30,20/6+.02,c));return g+'<circle cx="15" cy="10" r="3.6" fill="#fff"/><circle cx="15" cy="10" r="1.6" fill="#9ca69c"/>'})(),
EG:h('#ce1126','#fff','#000')+'<circle cx="15" cy="10" r="1.9" fill="#c09300"/>',
MA:r(0,0,30,20,'#c1272d')+st(15,10,4.6,'none').replace('fill="none"','fill="none" stroke="#006233" stroke-width=".9"'),
AO:r(0,0,30,10,'#cc092f')+r(0,10,30,10,'#000')+'<path d="M12 6.5a4.2 4.2 0 1 0 6 6" stroke="#ffcb00" stroke-width="1.1" fill="none"/>'+st(15.3,8.2,1.4,'#ffcb00'),
MZ:r(0,0,30,6.3,'#007168')+r(0,6.3,30,7.4,'#fff')+r(0,7.1,30,5.8,'#000')+r(0,13.7,30,6.3,'#fce100')+'<polygon points="0,0 13,10 0,20" fill="#d21034"/>'+st(5,10,2.6,'#fce100'),
AR:h('#74acdf','#fff','#74acdf')+'<circle cx="15" cy="10" r="1.9" fill="#f6b40e"/>',
CO:r(0,0,30,10,'#fcd116')+r(0,10,30,5,'#003893')+r(0,15,30,5,'#ce1126'),
PT:r(0,0,12,20,'#046a38')+r(12,0,18,20,'#da291c')+'<circle cx="12" cy="10" r="3.6" fill="#ffe900"/><circle cx="12" cy="10" r="2.3" fill="#da291c"/><rect x="11" y="8.4" width="2" height="2.8" rx=".6" fill="#fff"/>',
RU:h('#fff','#0039a6','#d52b1e'),
ML:v('#14b53a','#fcd116','#ce1126'),
BF:r(0,0,30,10,'#ef2b2d')+r(0,10,30,10,'#009e49')+st(15,10,3,'#fcd116'),
NE:h('#e05206','#fff','#0db02b')+'<circle cx="15" cy="10" r="2.1" fill="#e05206"/>',
TG:(()=>{let g='';for(let i=0;i<5;i++)g+=r(0,i*4,30,4.02,i%2?'#ffce00':'#006a4e');return g+r(0,0,12,12,'#d21034')+st(6,6,3.4,'#fff')})(),
BJ:r(0,0,12,20,'#008751')+r(12,0,18,10,'#fcd116')+r(12,10,18,10,'#e8112d'),
GN:v('#ce1126','#fcd116','#009460'),
GW:r(0,0,30,10,'#fcd116')+r(0,10,30,10,'#009e49')+r(0,0,10,20,'#ce1126')+st(5,10,2.8,'#000'),
GM:r(0,0,30,6.5,'#ce1126')+r(0,6.5,30,7,'#fff')+r(0,7.5,30,5,'#0c1c8c')+r(0,13.5,30,6.5,'#3a7728'),
SL:h('#1eb53a','#fff','#0072c6'),
LR:(()=>{let g='';for(let i=0;i<11;i++)g+=r(0,i*20/11,30,20/11+.02,i%2?'#fff':'#bf0a30');return g+r(0,0,9.1,9.1,'#002868')+st(4.55,4.55,3,'#fff')})(),
MR:r(0,0,30,20,'#00622d')+r(0,0,30,3,'#d01c1f')+r(0,17,30,3,'#d01c1f')+'<path d="M9.6 8.2a5.4 5.4 0 0 0 10.8 0a5.4 4.4 0 0 1-10.8 0z" fill="#ffc400"/>'+st(15,7.2,1.9,'#ffc400'),
TZ:'<polygon points="0,0 30,0 0,20" fill="#1eb53a"/><polygon points="30,0 30,20 0,20" fill="#00a3dd"/><path d="M-2 22L32 -2" stroke="#fcd116" stroke-width="7"/><path d="M-2 22L32 -2" stroke="#000" stroke-width="4.6"/>'
};
const L={US:['en','es'],CA:['en','fr'],FR:['fr'],BE:['fr','nl','de'],DE:['de'],GB:['en'],CN:['zh'],IN:['hi','en'],JP:['ja'],KR:['ko'],CH:['de','fr','it'],NL:['nl'],SE:['sv'],NO:['nb'],DK:['da'],AE:['ar','en','hi'],SA:['ar'],BR:['pt'],ES:['es'],IT:['it'],MX:['es'],AU:['en'],CD:['fr','ln','sw'],RW:['rw','en','fr','sw'],BI:['rn','fr'],KE:['sw','en'],TZ:['sw','en'],PT:['pt'],RU:['ru'],PL:['pl'],GR:['el'],CY:['el','tr'],TR:['tr'],AT:['de'],IE:['en'],FI:['sv','en'],LU:['fr','de'],CG:['fr','ln'],CM:['fr','en','ff'],CI:['fr','bm'],SN:['wo','fr','ff'],NG:['en','ha','yo'],GH:['en','ha'],ZA:['en'],UG:['en','sw'],EG:['ar'],MA:['ar','fr'],AO:['pt'],MZ:['pt'],AR:['es'],CO:['es'],ML:['bm','fr','ff'],BF:['fr','bm','ff'],NE:['ha','fr','ff'],TG:['fr','yo'],BJ:['fr','yo'],GN:['fr','ff'],GW:['pt','ff'],GM:['en','wo','ff'],SL:['en','ff'],LR:['en'],MR:['ar','ff','wo','fr']};
return {F,L};})();
(()=>{const G=$('globe');if(!G)return;const ks=['US','CA','FR','BE','DE','GB','CN','IN','JP','KR','CH','NL','SE','NO','DK','AE','SA','BR','ES','IT','MX','AU','RW','CD','BI','KE'];for(const k of Object.keys(FLAGS.F))if(!ks.includes(k))ks.push(k);
const svgU=s=>`url("data:image/svg+xml,${encodeURIComponent(s)}")`,NS='xmlns="http://www.w3.org/2000/svg"';
const url=k=>{const m=window.KMAP&&KMAP[k];if(!m)return svgU(`<svg ${NS} viewBox="0 0 30 20" preserveAspectRatio="none">${FLAGS.F[k]}</svg>`);const [x,y,w,h]=m.b;
return svgU(`<svg ${NS} viewBox="0 0 60 40" preserveAspectRatio="none"><defs><clipPath id="c"><path d="${m.d}"/></clipPath><radialGradient id="o" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#2f74d0"/><stop offset="1" stop-color="#0a2a66"/></radialGradient></defs><rect width="60" height="40" fill="url(#o)"/><path d="${m.d}" fill="#0006" transform="translate(.6 .8)"/><g clip-path="url(#c)"><svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 30 20" preserveAspectRatio="xMidYMid slice">${FLAGS.F[k]}</svg></g><path d="${m.d}" fill="none" stroke="#fff" stroke-width=".5" stroke-linejoin="round"/></svg>`)};
const a=G.querySelector('.g-a'),b=G.querySelector('.g-b');let i=0,top=a;a.style.backgroundImage=url(ks[0]);
setInterval(()=>{if(document.hidden)return;i=(i+1)%ks.length;const nx=top===a?b:a;nx.style.backgroundImage=url(ks[i]);nx.style.opacity=1;top.style.opacity=0;top=nx;G.dataset.k=ks[i]},2600);})();
})();
