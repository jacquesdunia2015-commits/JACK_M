const fs=require("fs");const s=fs.readFileSync(process.argv[2],"utf8");
const set=new Set();
for(const m of s.matchAll(/\bT\(\s*"((?:[^"\\]|\\.)*)"/g)) set.add(JSON.parse('"'+m[1]+'"'));
// champ(nom, "lib") and pied(.., "lib") labels and VUES / lists
for(const m of s.matchAll(/champ\("[^"]+",\s*"((?:[^"\\]|\\.)*)"/g)) set.add(JSON.parse('"'+m[1]+'"'));
for(const m of s.matchAll(/pied\([^)]*?,\s*"((?:[^"\\]|\\.)*)"\)/g)) set.add(JSON.parse('"'+m[1]+'"'));
const extra=["Tableau de bord","Paiements","Baux","Logements","Locataires","Calendrier","Rapports","Réglages","Guide","Appartement","Maison","Studio","Chambre","Magasin","Bureau","Dépôt","Terrain","Autre","Espèces","Banque","Tout","Impayés","Loyers à venir","Fins de bail","Enregistrer","Découverte","Bailleur","Agence"];
extra.forEach(x=>set.add(x));
fs.writeFileSync(process.argv[3],JSON.stringify([...set],null,1));console.log(set.size);
