/* Bandeaux du site Kibo : monnaies (variation sur un jour) et bourses du monde.
   Vert = en hausse, rouge = en baisse. Mêmes sources que l'application. */
(function(){
const $=id=>document.getElementById(id);
const BXU='https://raw.githubusercontent.com/jacquesdunia2015-commits/JACK_M/kibo-donnees/bourses.json';
const CUR=['EUR','GBP','CAD','CNY','INR','JPY','CHF','RWF','KES','UGX','TZS','BIF','CDF','XAF','XOF','NGN','GHS','ZAR','MAD','EGP','BRL','MXN','AED','SAR','KRW','RUB','SEK','NOK','DKK'];
const flagE=c=>/^[A-Z]{2}$/.test(c||'')?String.fromCodePoint(...[...c].map(x=>127397+x.charCodeAt(0))):'';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const loc=()=>document.documentElement.lang||'fr';
const pct=c=>new Intl.NumberFormat(loc(),{maximumFractionDigits:2,minimumFractionDigits:2,style:'percent',signDisplay:'never'}).format(Math.abs(c));
const cls=c=>c==null||Math.abs(c)<5e-5?'':c>0?'up':'dn';
const tag=c=>{const k=cls(c);return k?`<s class="${k}">${c>0?'▲':'▼'} ${pct(c)}</s>`:''};
function put(id,items,note){const el=$(id);if(!el)return;el.innerHTML=items+note+items+note;el.style.animationDuration=Math.max(40,(items.match(/<span/g)||[]).length*5)+'s';el.closest('.tick').hidden=false}
let FXD=null,BX=null;
async function json(u){const r=await fetch(u,{cache:'no-store'});if(!r.ok)throw 0;return r.json()}
async function fx(){
  const day=d=>d.toISOString().slice(0,10),now=new Date(),y=new Date(now-864e5*2);
  const U=v=>[`https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@${v}/v1/currencies/usd.json`,`https://${v}.currency-api.pages.dev/v1/currencies/usd.json`];
  const get=async v=>{for(const u of U(v)){try{const j=await json(u);if(j&&j.usd)return j}catch(e){}}return null};
  const a=await get('latest');if(!a)return;const b=await get(day(y));FXD={a:a.usd,b:b&&b.usd};rFX()}
function rFX(){if(!FXD)return;const T=window.KTX||{};
  const it=CUR.filter(k=>FXD.a[k.toLowerCase()]).map(k=>{const l=k.toLowerCase(),v=FXD.a[l];const c=FXD.b&&FXD.b[l]?FXD.b[l]/v-1:null; // >0 : la monnaie s'apprécie face au dollar
    const n=new Intl.NumberFormat(loc(),{maximumFractionDigits:v>=100?0:v>=1?2:4}).format(v);return `<span>1 USD = <b class="${cls(c)}">${n}</b> ${k}${tag(c)}</span>`}).join('');
  put('tkFx',it,`<span><em>${esc(T.tkFxN||'')}</em></span>`)}
async function bx(){for(const u of [BXU,'app/bourses.json']){try{const j=await json(u);if(j&&j.i&&j.i.length&&(!BX||j.t>=BX.t)){BX=j;rBX()}if(BX&&u===BXU&&Date.now()-BX.t*1000<216e5)break}catch(e){}}}
function rBX(){if(!BX)return;const T=window.KTX||{};const nf=new Intl.NumberFormat(loc(),{maximumFractionDigits:2,minimumFractionDigits:2});
  const it=BX.i.map(x=>`<span>${flagE(x.c)} ${esc(x.n)} <b class="${cls(x.ch)}">${nf.format(x.v)}</b>${tag(x.ch)}</span>`).join('');
  const d=new Date(BX.t*1000).toLocaleString(loc(),{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
  put('tkBx',it,`<span><em>${esc((T.tkBxN||'{d}').replace('{d}',d))}</em></span>`)}
window.KiboBandeaux={render(){rFX();rBX()}};
fx();bx();setInterval(()=>{fx();bx()},9e5);
})();
