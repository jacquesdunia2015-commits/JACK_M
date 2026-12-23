/* Outils du guide d'utilisation : imprimer, modifier le texte (gardé sur l'appareil),
   télécharger en Word (.docx modifiable), taille du texte. Fonctionne sans internet. */
(function(){
'use strict';
const L={
fr:['Imprimer','Modifier le texte','Terminer la modification','Télécharger en Word','Rétablir le texte d’origine','Texte plus petit','Texte plus grand','Aller au guide','Outils du guide','Mode modification : touchez le texte pour l’écrire. Vos changements sont gardés sur cet appareil.','Texte d’origine rétabli.','Fichier prêt.','Ce guide contient vos modifications.'],
en:['Print','Edit the text','Finish editing','Download as Word','Restore the original text','Smaller text','Larger text','Skip to the guide','Guide tools','Editing mode: tap the text to change it. Your changes are kept on this device.','Original text restored.','File ready.','This guide contains your changes.'],
rw:['Capura','Hindura inyandiko','Rangiza guhindura','Kuramo muri Word','Garura inyandiko y’umwimerere','Inyuguti nto','Inyuguti nini','Jya ku gitabo','Ibikoresho by’igitabo','Uburyo bwo guhindura: kanda ku nyandiko kugira ngo uyihindure. Ibyo uhinduye bibikwa kuri iki gikoresho.','Inyandiko y’umwimerere yagaruwe.','Dosiye irateguye.','Iki gitabo kirimo ibyo wahinduye.'],
sw:['Chapisha','Hariri maandishi','Maliza kuhariri','Pakua kama Word','Rudisha maandishi ya asili','Maandishi madogo','Maandishi makubwa','Nenda kwenye mwongozo','Zana za mwongozo','Hali ya kuhariri: gusa maandishi ili kuyabadilisha. Mabadiliko yako yanahifadhiwa kwenye kifaa hiki.','Maandishi ya asili yamerudishwa.','Faili iko tayari.','Mwongozo huu una mabadiliko yako.'],
ln:['Bimisa na papye','Bongola makomi','Silisa kobongola','Kitisa na Word','Zongisa makomi ya ebandeli','Makomi ya mike','Makomi ya minene','Kende na buku','Bisaleli ya buku','Ndenge ya kobongola: simba makomi mpo na kobongola yango. Mbongwana na yo ebombami na esaleli oyo.','Makomi ya ebandeli ezongi.','Fisye ezali malamu.','Buku oyo ezali na mbongwana na yo.'],
rn:['Capa','Hindura inyandiko','Heza guhindura','Kurura muri Word','Subiza inyandiko y’intango','Indome ntoya','Indome nini','Ja ku gitabu','Ibikoresho vy’igitabu','Uburyo bwo guhindura: kora ku nyandiko kugira uyihindure. Ivyo uhinduye bibikwa kuri iki gikoresho.','Inyandiko y’intango yasubijwe.','Idosiye iriteguye.','Iki gitabu kirimwo ivyo wahinduye.'],
es:['Imprimir','Editar el texto','Terminar la edición','Descargar en Word','Restaurar el texto original','Texto más pequeño','Texto más grande','Ir a la guía','Herramientas de la guía','Modo edición: toque el texto para cambiarlo. Sus cambios se guardan en este dispositivo.','Texto original restaurado.','Archivo listo.','Esta guía contiene sus cambios.'],
pt:['Imprimir','Editar o texto','Terminar a edição','Descarregar em Word','Repor o texto original','Texto mais pequeno','Texto maior','Ir para o guia','Ferramentas do guia','Modo de edição: toque no texto para o alterar. As suas alterações ficam guardadas neste aparelho.','Texto original reposto.','Ficheiro pronto.','Este guia contém as suas alterações.'],
it:['Stampa','Modifica il testo','Fine modifica','Scarica in Word','Ripristina il testo originale','Testo più piccolo','Testo più grande','Vai alla guida','Strumenti della guida','Modalità modifica: tocca il testo per cambiarlo. Le modifiche restano su questo dispositivo.','Testo originale ripristinato.','File pronto.','Questa guida contiene le tue modifiche.'],
de:['Drucken','Text bearbeiten','Bearbeitung beenden','Als Word herunterladen','Originaltext wiederherstellen','Kleinere Schrift','Größere Schrift','Zur Anleitung springen','Werkzeuge der Anleitung','Bearbeitungsmodus: Tippen Sie auf den Text, um ihn zu ändern. Ihre Änderungen bleiben auf diesem Gerät.','Originaltext wiederhergestellt.','Datei bereit.','Diese Anleitung enthält Ihre Änderungen.'],
nl:['Afdrukken','Tekst bewerken','Bewerken afronden','Downloaden als Word','Originele tekst herstellen','Kleinere tekst','Grotere tekst','Naar de handleiding','Hulpmiddelen van de handleiding','Bewerkmodus: tik op de tekst om hem te wijzigen. Uw wijzigingen blijven op dit apparaat.','Originele tekst hersteld.','Bestand klaar.','Deze handleiding bevat uw wijzigingen.'],
ru:['Печать','Изменить текст','Закончить правку','Скачать в Word','Вернуть исходный текст','Мельче','Крупнее','Перейти к руководству','Инструменты руководства','Режим правки: нажмите на текст, чтобы изменить его. Изменения хранятся на этом устройстве.','Исходный текст восстановлен.','Файл готов.','В этом руководстве есть ваши изменения.'],
zh:['打印','编辑文字','完成编辑','下载 Word 文件','恢复原文','缩小文字','放大文字','跳到指南','指南工具','编辑模式：点按文字即可修改。修改保存在本设备上。','已恢复原文。','文件已就绪。','本指南包含您的修改。'],
hi:['प्रिंट करें','पाठ बदलें','बदलाव पूरा करें','Word में डाउनलोड करें','मूल पाठ वापस लाएँ','छोटे अक्षर','बड़े अक्षर','गाइड पर जाएँ','गाइड के उपकरण','बदलाव मोड: पाठ को छूकर बदलें। आपके बदलाव इसी उपकरण पर रखे जाते हैं।','मूल पाठ वापस आ गया।','फ़ाइल तैयार है।','इस गाइड में आपके बदलाव हैं।'],
ar:['طباعة','تعديل النص','إنهاء التعديل','تنزيل بصيغة Word','استعادة النص الأصلي','نص أصغر','نص أكبر','الانتقال إلى الدليل','أدوات الدليل','وضع التعديل: المس النص لتغييره. تُحفظ تعديلاتك على هذا الجهاز.','تمت استعادة النص الأصلي.','الملف جاهز.','يحتوي هذا الدليل على تعديلاتك.'],
ja:['印刷','文章を編集','編集を終える','Word でダウンロード','元の文章に戻す','文字を小さく','文字を大きく','ガイドへ移動','ガイドのツール','編集モード：文章をタップして書き換えられます。変更はこの端末に保存されます。','元の文章に戻しました。','ファイルの準備ができました。','このガイドにはあなたの変更が含まれています。'],
ko:['인쇄','글 편집','편집 끝내기','Word로 내려받기','원래 글로 되돌리기','글자 작게','글자 크게','설명서로 이동','설명서 도구','편집 모드: 글을 눌러 고치세요. 변경 내용은 이 기기에 저장됩니다.','원래 글로 되돌렸습니다.','파일이 준비되었습니다.','이 설명서에는 사용자의 변경 내용이 있습니다.'],
sv:['Skriv ut','Redigera texten','Avsluta redigering','Ladda ner som Word','Återställ originaltexten','Mindre text','Större text','Gå till guiden','Guidens verktyg','Redigeringsläge: tryck på texten för att ändra den. Dina ändringar sparas på den här enheten.','Originaltexten återställd.','Filen är klar.','Den här guiden innehåller dina ändringar.'],
nb:['Skriv ut','Rediger teksten','Avslutt redigering','Last ned som Word','Gjenopprett originalteksten','Mindre tekst','Større tekst','Gå til veiledningen','Verktøy for veiledningen','Redigeringsmodus: trykk på teksten for å endre den. Endringene lagres på denne enheten.','Originalteksten er gjenopprettet.','Filen er klar.','Denne veiledningen inneholder endringene dine.'],
da:['Udskriv','Rediger teksten','Afslut redigering','Hent som Word','Gendan originalteksten','Mindre tekst','Større tekst','Gå til vejledningen','Vejledningens værktøjer','Redigeringstilstand: tryk på teksten for at ændre den. Dine ændringer gemmes på denne enhed.','Originalteksten er gendannet.','Filen er klar.','Denne vejledning indeholder dine ændringer.'],
pl:['Drukuj','Edytuj tekst','Zakończ edycję','Pobierz jako Word','Przywróć oryginalny tekst','Mniejszy tekst','Większy tekst','Przejdź do przewodnika','Narzędzia przewodnika','Tryb edycji: dotknij tekstu, aby go zmienić. Zmiany są zapisywane na tym urządzeniu.','Przywrócono oryginalny tekst.','Plik gotowy.','Ten przewodnik zawiera Twoje zmiany.'],
tr:['Yazdır','Metni düzenle','Düzenlemeyi bitir','Word olarak indir','Orijinal metni geri getir','Daha küçük yazı','Daha büyük yazı','Kılavuza geç','Kılavuz araçları','Düzenleme modu: değiştirmek için metne dokunun. Değişiklikleriniz bu cihazda saklanır.','Orijinal metin geri getirildi.','Dosya hazır.','Bu kılavuz değişikliklerinizi içeriyor.'],
el:['Εκτύπωση','Επεξεργασία κειμένου','Τέλος επεξεργασίας','Λήψη σε Word','Επαναφορά αρχικού κειμένου','Μικρότερα γράμματα','Μεγαλύτερα γράμματα','Μετάβαση στον οδηγό','Εργαλεία οδηγού','Λειτουργία επεξεργασίας: αγγίξτε το κείμενο για να το αλλάξετε. Οι αλλαγές σας μένουν σε αυτή τη συσκευή.','Το αρχικό κείμενο επανήλθε.','Το αρχείο είναι έτοιμο.','Αυτός ο οδηγός περιέχει τις αλλαγές σας.'],
ha:['Buga','Gyara rubutu','Gama gyarawa','Sauke a Word','Mayar da rubutun asali','Ƙaramin rubutu','Babban rubutu','Je zuwa jagora','Kayan aikin jagora','Yanayin gyara: taɓa rubutu don canza shi. Ana adana canje-canjenka a wannan na’ura.','An mayar da rubutun asali.','Fayil ya shirya.','Wannan jagora yana ɗauke da canje-canjenka.'],
yo:['Tẹ̀ jáde','Ṣàtúnṣe ọ̀rọ̀','Parí àtúnṣe','Gbà á sílẹ̀ ní Word','Dá ọ̀rọ̀ àkọ́kọ́ padà','Ọ̀rọ̀ kékeré','Ọ̀rọ̀ ńlá','Lọ sí ìtọ́sọ́nà','Irinṣẹ́ ìtọ́sọ́nà','Ipò àtúnṣe: fọwọ́ kan ọ̀rọ̀ láti yí i padà. A ń pa àwọn àyípadà rẹ mọ́ sórí ẹ̀rọ yìí.','A ti dá ọ̀rọ̀ àkọ́kọ́ padà.','Fáìlì ti ṣetán.','Ìtọ́sọ́nà yìí ní àwọn àyípadà rẹ nínú.'],
wo:['Imprime','Soppi mbind mi','Jeexal coppite gi','Yebbi ko ci Word','Delloo mbind mu njëkk mi','Mbind mu tuuti','Mbind mu mag','Dem ci gindikaay bi','Jumtukaay yu gindikaay bi','Anam coppite: laal mbind mi ngir soppi ko. Say coppite dañuy des ci jumtukaay bii.','Mbind mu njëkk mi dellu na.','Fisie bi pare na.','Gindikaay bii am na say coppite.'],
bm:['A gɛn ka bɔ','Sɛbɛn yɛlɛma','Yɛlɛmali laban','A jigin Word la','Sɛbɛn fɔlɔ segin','Sɛbɛn fitinin','Sɛbɛn belebele','Taa ladilikan na','Ladilikan baarakɛminɛnw','Yɛlɛmali cogoya: sɛbɛn maga walasa k’a yɛlɛma. I ka yɛlɛmaliw bɛ mara nin minɛn in kan.','Sɛbɛn fɔlɔ seginna.','Fisiye labɛnna.','Nin ladilikan in na i ka yɛlɛmaliw bɛ a la.'],
ff:['Muulde','Waylu binndi ndii','Gasnu waylugol','Aawto e Word','Artir binndi adii','Binndi pamari','Binndi mawni','Yah to gollirɗe','Kuutorɗe gollirɗe','Mbaydi waylugol: meemu binndi ngam waylude ɗi. Bayle maa ina njogaa e kaɓirgol ngol.','Binndi adii artiraama.','Fiilde nde jeyaama.','Ndee gollirɗe ina waɗi bayle maa.']
};
const doc=document.getElementById('guideDoc');if(!doc)return;
const lang=(document.documentElement.lang||'fr').split('-')[0],t=L[lang]||L.en,rtl=document.documentElement.dir==='rtl';
const KEY='kibo-guide-'+lang,KFS='kibo-guide-taille',orig=doc.innerHTML;
const st=(()=>{try{return localStorage}catch(e){return null}})();
const get=k=>{try{return st&&st.getItem(k)}catch(e){return null}},put=(k,v)=>{try{st&&(v==null?st.removeItem(k):st.setItem(k,v))}catch(e){}};
const css=document.createElement('style');
css.textContent=`.skip{position:absolute;inset-inline-start:8px;top:-60px;background:var(--ink);color:var(--bg);padding:8px 14px;border-radius:4px;z-index:9;font-weight:700}.skip:focus{top:8px}
.gtools{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0 10px;align-items:center}
.gtools button{font:inherit;font-size:15px;font-weight:700;padding:9px 14px;min-height:44px;border-radius:6px;border:2px solid var(--ink);background:var(--bg);color:var(--ink);cursor:pointer}
.gtools button.main{background:var(--brick);border-color:var(--brick);color:#fff}
.gtools button[aria-pressed=true]{background:var(--ink);color:var(--bg)}
.gtools button:focus-visible,a:focus-visible,#guideDoc:focus-visible{outline:3px solid #0a3161;outline-offset:3px}
.gnote{font-size:15px;color:var(--soft);margin:0 0 8px;min-height:1.4em}
#guideDoc[contenteditable=true]{outline:2px dashed var(--brick);outline-offset:8px;border-radius:2px}
@media print{.gtools,.gnote,.skip{display:none!important}#guideDoc{outline:none!important}}`;
document.head.appendChild(css);
// lien d'évitement (clavier, lecteurs d'écran)
const skip=document.createElement('a');skip.className='skip';skip.href='#guideDoc';skip.textContent=t[7];document.body.prepend(skip);
doc.tabIndex=-1;
const bar=document.createElement('div');bar.className='gtools';bar.setAttribute('role','toolbar');bar.setAttribute('aria-label',t[8]);
const note=document.createElement('p');note.className='gnote';note.setAttribute('role','status');note.setAttribute('aria-live','polite');
const B=(txt,cls,fn,lab)=>{const b=document.createElement('button');b.type='button';b.textContent=txt;if(cls)b.className=cls;if(lab)b.setAttribute('aria-label',lab);b.onclick=fn;bar.appendChild(b);return b};
const say=m=>{note.textContent=m};
B('🖨 '+t[0],'main',()=>{if(doc.isContentEditable)stopEdit();try{window.print()}catch(e){}});
const eb=B('✎ '+t[1],'',()=>doc.isContentEditable?stopEdit():startEdit());eb.setAttribute('aria-pressed','false');
B('⬇ '+t[3],'',async()=>save(await docx(),fileName()));
const rb=B('↺ '+t[4],'',()=>{put(KEY,null);doc.innerHTML=orig;rb.hidden=true;stopEdit();say(t[10])});
B('A−','',()=>size(-1),t[5]);B('A+','',()=>size(1),t[6]);
doc.before(bar,note);
// texte modifié gardé sur l'appareil
const saved=get(KEY);if(saved&&saved!==orig){doc.innerHTML=saved;say(t[12])}else rb.hidden=true;
let tm;doc.addEventListener('input',()=>{clearTimeout(tm);tm=setTimeout(()=>{put(KEY,doc.innerHTML);rb.hidden=false},400)});
function startEdit(){doc.contentEditable='true';doc.spellcheck=true;eb.textContent='✓ '+t[2];eb.setAttribute('aria-pressed','true');say(t[9]);doc.focus()}
function stopEdit(){if(!doc.isContentEditable)return;doc.contentEditable='false';eb.textContent='✎ '+t[1];eb.setAttribute('aria-pressed','false');put(KEY,doc.innerHTML===orig?null:doc.innerHTML);if(doc.innerHTML!==orig)rb.hidden=false}
// liens du guide : pas de navigation pendant la modification
doc.addEventListener('click',e=>{if(doc.isContentEditable&&e.target.closest('a'))e.preventDefault()});
// taille du texte
let fs=+get(KFS)||0;const apply=()=>{document.body.style.fontSize=fs?(17+fs*2)+'px':''};apply();
function size(d){fs=Math.max(-2,Math.min(6,fs+d));put(KFS,fs||null);apply()}
function fileName(){return 'Guide-Kibo-'+lang+'.docx'}
// enregistrement : Claude (téléchargements), partage sur téléphone, ou lien de téléchargement
const DLQ=(()=>{try{return window.claude&&typeof claude.use==='function'?Promise.resolve(claude.use('downloads')).catch(()=>null):Promise.resolve(null)}catch(e){return Promise.resolve(null)}})();
async function save(blob,name){const dl=await Promise.race([DLQ,new Promise(r=>setTimeout(()=>r(null),1500))]);
  if(dl){try{await dl.save({filename:name,data:blob});say(t[11])}catch(e){if(!e||e.code!=='declined')say(String(e&&e.message||e))}return}
  const file=(()=>{try{return new File([blob],name,{type:blob.type})}catch(e){return null}})();
  if(file&&matchMedia('(pointer:coarse)').matches&&navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file],title:name});say(t[11]);return}catch(e){if(e&&e.name==='AbortError')return}}
  const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),6e4);say(t[11])}
// Word : vrai .docx (zip sans compression) construit à partir du texte affiché, modifications comprises
const CRC=(()=>{const T=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;T[n]=c>>>0}return u=>{let c=~0;for(let i=0;i<u.length;i++)c=T[(c^u[i])&255]^(c>>>8);return (~c)>>>0}})();
function zip(files){const enc=new TextEncoder(),out=[],cd=[];let off=0;const le=(n,b)=>{const a=new Uint8Array(b);for(let i=0;i<b;i++)a[i]=(n>>>(8*i))&255;return a};
  for(const [name,txt] of files){const nm=enc.encode(name),d=typeof txt==='string'?enc.encode(txt):txt,crc=CRC(d);
    const h=[le(0x04034b50,4),le(20,2),le(0x0800,2),le(0,2),le(0,2),le(0x21,2),le(crc,4),le(d.length,4),le(d.length,4),le(nm.length,2),le(0,2),nm];
    cd.push([le(0x02014b50,4),le(20,2),le(20,2),le(0x0800,2),le(0,2),le(0,2),le(0x21,2),le(crc,4),le(d.length,4),le(d.length,4),le(nm.length,2),le(0,2),le(0,2),le(0,2),le(0,2),le(0,4),le(off,4),nm]);
    for(const p of [...h,d]){out.push(p);off+=p.length}}
  let cs=0;for(const r of cd)for(const p of r){out.push(p);cs+=p.length}
  out.push(le(0x06054b50,4),le(0,2),le(0,2),le(files.length,2),le(files.length,2),le(cs,4),le(off,4),le(0,2));
  return new Blob(out,{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'})}
async function docx(){const x=v=>String(v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  const R=rtl?'<w:rtl/>':'',bi=rtl?'<w:bidi/>':'';
  // morceaux de texte d'un élément, gras conservé
  const runs=(el,o)=>{const out=[];const walk=(n,b)=>{for(const c of n.childNodes){if(c.nodeType===3){const s=c.nodeValue.replace(/\s+/g,' ');if(s)out.push([s,b])}else if(c.nodeType===1){if(c.matches('ol,ul'))continue;walk(c,b||/^(B|STRONG|H\d)$/.test(c.tagName))}}};walk(el,!!o.b);
    if(out.length){out[0][0]=out[0][0].replace(/^ /,'');out[out.length-1][0]=out[out.length-1][0].replace(/ $/,'')}
    return out.filter(r=>r[0]).map(([s,b])=>`<w:r><w:rPr>${b?'<w:b/><w:bCs/>':''}${o.c?`<w:color w:val="${o.c}"/>`:''}${o.sz?`<w:sz w:val="${o.sz}"/><w:szCs w:val="${o.sz}"/>`:''}${R}</w:rPr><w:t xml:space="preserve">${x(s)}</w:t></w:r>`).join('')};
  const P=(el,o={},pre='')=>{let r=runs(el,o);if(pre)r=`<w:r><w:rPr>${R}</w:rPr><w:t xml:space="preserve">${x(pre)}</w:t></w:r>`+r;
    return `<w:p><w:pPr>${bi}${o.st?`<w:pStyle w:val="${o.st}"/>`:''}<w:spacing w:before="${o.bf||0}" w:after="${o.af==null?100:o.af}"/>${o.ind?`<w:ind w:start="${o.ind}" w:hanging="300"/>`:''}${o.box?'<w:shd w:val="clear" w:color="auto" w:fill="F2EFEA"/><w:pBdr><w:left w:val="single" w:sz="24" w:space="8" w:color="C8371E"/></w:pBdr>':''}${o.line?'<w:pBdr><w:top w:val="single" w:sz="12" w:space="4" w:color="0A3161"/></w:pBdr>':''}</w:pPr>${r}</w:p>`};
  const list=(el,lvl)=>{let s='',i=0;for(const li of el.children){if(li.tagName!=='LI')continue;i++;s+=P(li,{ind:360*(lvl+1),af:60},el.tagName==='OL'?i+'. ':'• ');for(const sub of li.querySelectorAll(':scope>ol,:scope>ul'))s+=list(sub,lvl+1)}return s};
  let b='';const walk=n=>{for(const el of n.children){const g=el.tagName;
    if(g==='NAV'||el.classList.contains('toc'))continue;
    if(g==='H1')b+=P(el,{st:'Title',b:1,sz:44,c:'141210',af:160});
    else if(g==='H2')b+=P(el,{st:'Heading1',b:1,sz:32,c:'0A3161',bf:320,af:100,line:1});
    else if(g==='H3')b+=P(el,{st:'Heading2',b:1,sz:26,c:'141210',bf:200,af:60});
    else if(g==='OL'||g==='UL')b+=list(el,0);
    else if(el.classList.contains('box'))b+=P(el,{box:1,bf:120,af:160});
    else if(g==='P'||g==='LI')b+=P(el);
    else if(el.children.length)walk(el);else if(el.textContent.trim())b+=P(el)}};
  // en-tête APSA : logo, coordonnées sous le logo, nom de l'application
  let logo=null,hd='';const ap=document.querySelector('.apsa');
  if(ap){try{const r=await fetch(ap.querySelector('img').getAttribute('src'));if(r.ok)logo=new Uint8Array(await r.arrayBuffer())}catch(e){logo=null}
    const C=(txt,o={})=>`<w:p><w:pPr>${bi}<w:jc w:val="center"/><w:spacing w:before="0" w:after="${o.af||40}"/></w:pPr><w:r><w:rPr>${o.b?'<w:b/><w:bCs/>':''}<w:color w:val="${o.c||'142A22'}"/><w:sz w:val="${o.sz||18}"/><w:szCs w:val="${o.sz||18}"/>${R}</w:rPr><w:t xml:space="preserve">${x(txt)}</w:t></w:r></w:p>`;
    if(logo){const W=1800000,H=Math.round(W*245/640);hd+=`<w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="0" w:after="80"/></w:pPr><w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${W}" cy="${H}"/><wp:docPr id="1" name="Logo APSA" descr="APSA, Actions pour la Promotion de la Santé en Afrique"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="1" name="logo-apsa.png"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rIdLogo"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${W}" cy="${H}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`}
    const ps=ap.querySelectorAll('p');if(ps[0])for(const l of ps[0].innerHTML.split(/<br\s*\/?>/i)){const d=document.createElement('div');d.innerHTML=l;if(d.textContent.trim())hd+=C(d.textContent.trim())}
    if(ps[1])hd+=C(ps[1].textContent.trim(),{b:1,sz:30,c:'0A3161',af:240})}
  b=hd;
  walk(doc);
  const lg=x(document.documentElement.lang||'fr');
  const docXml=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"><w:body>${b}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="567" w:footer="567" w:gutter="0"/>${bi}</w:sectPr></w:body></w:document>`;
  const sty=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Arial" w:eastAsia="Microsoft YaHei"/><w:sz w:val="24"/><w:szCs w:val="24"/><w:lang w:val="${lg}" w:bidi="${rtl?lg:'ar-SA'}"/></w:rPr></w:rPrDefault></w:docDefaults>`+
    `<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>`+
    `<w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:basedOn w:val="Normal"/><w:qFormat/></w:style>`+
    `<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:outlineLvl w:val="0"/></w:pPr></w:style>`+
    `<w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:outlineLvl w:val="1"/></w:pPr></w:style></w:styles>`;
  return zip([['[Content_Types].xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>'],
    ['_rels/.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'],
    ['word/_rels/document.xml.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>'+(logo?'<Relationship Id="rIdLogo" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/logo-apsa.png"/>':'')+'</Relationships>'],
    ['word/document.xml',docXml],['word/styles.xml',sty],...(logo?[['word/media/logo-apsa.png',logo]]:[])])}
window.kiboGuideDocx=docx;
})();
