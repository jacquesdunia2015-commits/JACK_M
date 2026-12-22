# Textes ajoutés le 20/12 (comptes). Reprend les traductions de Kibo quand le texte français est le même.
import json, subprocess
I = json.loads(subprocess.check_output(["node","-e",'global.window={};require("/home/claude/kibo/i18n.js");process.stdout.write(JSON.stringify(window.I18N))']))
nouv = json.load(open("chaines2.json"))
anc = json.load(open("chaines.json"))
extra = ["Connexion","Protégez vos loyers","Se connecter","Créer le compte","Nouveau mot de passe","Mot de passe","Plus tard","Annuler","8 caractères minimum","un chiffre","un signe (* # @ ! …)"]
fr = [x for x in nouv if x not in anc] + extra
PROPRES = {
 "Créez un compte avec un nom d'utilisateur et un mot de passe : il faudra les saisir pour ouvrir LocaSuivi. Vos données sont chiffrées sur cet appareil.": {
   "en": "Create an account with a username and a password: you will need them to open LocaSuivi. Your data is encrypted on this device.",
   "sw": "Fungua akaunti kwa jina la mtumiaji na nenosiri: utahitaji kuyaandika ili kufungua LocaSuivi. Data yako imesimbwa kwenye kifaa hiki.",
   "ln": "Fungola konti na nkombo ya mosaleli mpe liloba ya sekele: okosengela kokoma yango mpo na kofungola LocaSuivi. Bansango na yo ebombami na sekele na esaleli oyo."},
 "Votre navigateur ne permet pas le chiffrement : ouvrez LocaSuivi en https ou installez l'application.": {
   "en": "Your browser does not allow encryption: open LocaSuivi over https or install the app.",
   "sw": "Kivinjari chako hakiruhusu usimbaji: fungua LocaSuivi kupitia https au sakinisha programu.",
   "ln": "Navigateur na yo endimaka sekele te: fungola LocaSuivi na https to tia programme."},
 "Bienvenue {u} dans l'application LocaSuivi !": {"en": "Welcome {u} to the LocaSuivi app!", "sw": "Karibu {u} kwenye programu ya LocaSuivi!", "ln": "Boyei malamu {u} na programme LocaSuivi!"},
 "Votre compte est prêt. Suivez vos loyers, vos locataires et vos paiements en toute tranquillité.": {
   "en": "Your account is ready. Keep track of your rents, tenants and payments with peace of mind.",
   "sw": "Akaunti yako iko tayari. Fuatilia kodi zako, wapangaji wako na malipo yako kwa utulivu.",
   "ln": "Konti na yo ezali pene. Landa lifuti na yo, bafandi na yo mpe bafuti na yo na kimya."},
 "Protégez vos loyers": {"en": "Protect your rent records", "sw": "Linda kumbukumbu za kodi zako", "ln": "Batela buku ya lifuti na yo"},
 "Copié.": {},
}
LUAKG = {"lua": {"Connexion": "Kubuela", "Se connecter": "Kubuela", "Mot de passe": "Dîyi dia musokoko", "Nom d'utilisateur": "Dina dia musadidi", "Verrouiller": "Kukanga", "Mon compte": "Kônte wanyi", "Annuler": "Kulekela", "Continuer": "Kutungunuka", "Retour": "Kupingana"},
         "kg": {"Connexion": "Kukota", "Se connecter": "Kukota", "Mot de passe": "Mpova ya kinsweki", "Nom d'utilisateur": "Zina ya musadi", "Verrouiller": "Kukanga", "Mon compte": "Konti na mono", "Annuler": "Kubikisa", "Continuer": "Kulanda", "Retour": "Kuvutuka"}}
out = {"en": {}, "sw": {}, "ln": {}, "lua": LUAKG["lua"], "kg": LUAKG["kg"]}
manque = []
for s in fr:
    if s in PROPRES:
        for k, v in PROPRES[s].items(): out[k][s] = v
        continue
    i = I["ids"].get(s)
    if i is None: manque.append(s); continue
    for k in ("en", "sw", "ln"):
        if I[k].get(i): out[k][s] = I[k][i]
json.dump(out, open("nouveaux.json", "w"), ensure_ascii=False, indent=1)
print("manque:", manque); print({k: len(v) for k, v in out.items()})
