// Vérifie que l'Espace APSA crée un code LS1 que l'application accepte.
const fs=require("fs"),{JSDOM}=require("jsdom"),{webcrypto}=require("crypto");
(async()=>{
const html=fs.readFileSync(require("path").join(__dirname,"..","app","apsa","index.html"),"utf8");
const dom=new JSDOM(html,{url:"https://x.test/apsa/",runScripts:"dangerously",beforeParse(w){Object.defineProperty(w,"crypto",{value:webcrypto});w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder;w.URL.createObjectURL=()=>"";w.confirm=()=>true;}});
const w=dom.window; await new Promise(r=>setTimeout(r,50));
const k=await webcrypto.subtle.generateKey({name:"ECDSA",namedCurve:"P-256"},true,["sign","verify"]);
const jwk=await webcrypto.subtle.exportKey("jwk",k.privateKey);
// charger la clé via la fonction de la page
await w.eval("chargerCle")(jwk).catch?.(()=>{});
await new Promise(r=>setTimeout(r,50));
w.document.querySelector("#clinique").value="Maison Test";
w.document.querySelector("#plan").value="A|60|10|5";
w.document.querySelector("#formule").value="31"; w.document.querySelector("#plan").dispatchEvent(new w.Event("input"));w.document.querySelector("#formule").dispatchEvent(new w.Event("input"));
console.log("prix:",w.document.querySelector("#prixAuto").textContent);
w.document.querySelector("#btnCreer").click(); await new Promise(r=>setTimeout(r,100));
const code=w.document.querySelector("#code").textContent; console.log("erreur:",w.document.querySelector("#erreur").textContent, "code:",code.slice(0,12));
const [,p,s]=code.split("."); const ok=await webcrypto.subtle.verify({name:"ECDSA",hash:"SHA-256"},await webcrypto.subtle.importKey("jwk",{kty:"EC",crv:"P-256",x:jwk.x,y:jwk.y},{name:"ECDSA",namedCurve:"P-256"},false,["verify"]),Buffer.from(s,"base64url"),new TextEncoder().encode(p));
console.log("signature ok:",ok, JSON.parse(Buffer.from(p,"base64url")));
// Code locataire (espace Annonces)
w.document.querySelector("#clinique").value="Amani Bisimwa"; w.document.querySelector("#plan").value="L|1|2|2"; w.document.querySelector("#plan").dispatchEvent(new w.Event("input"));
w.document.querySelector("#btnCreer").click(); await new Promise(r=>setTimeout(r,100));
const c2=w.document.querySelector("#code").textContent, p2=JSON.parse(Buffer.from(c2.split(".")[1],"base64url"));
console.log("code locataire :", p2.t==="L" && /^Locataire/.test(p2.f) ? "ok" : "ÉCHEC", p2.f);
})();
