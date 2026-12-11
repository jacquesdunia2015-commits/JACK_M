// Compteur d'entrées : détection de personnes + suivi simple de leur centre.
// Une personne est comptée quand son centre franchit la ligne dans le sens choisi.
import { t, locale, choixLangue, traduirePage } from './i18n.js';
const $ = s => document.querySelector(s);
choixLangue($('#langue')); traduirePage();
document.addEventListener('langue', () => { traduirePage(); listerCameras().catch(() => {}); });
const video = $('#video'), calque = $('#calque'), ctx = calque.getContext('2d');
const reglages = JSON.parse(localStorage.getItem('camera.reglages') || '{}');
for (const k of ['cle', 'ligne', 'sens']) if (reglages[k]) $('#' + k).value = reglages[k];
const sauver = () => localStorage.setItem('camera.reglages', JSON.stringify({ cle: $('#cle').value, ligne: $('#ligne').value, sens: $('#sens').value, source: $('#source').value }));
['cle', 'ligne', 'sens', 'source'].forEach(k => $('#' + k).addEventListener('change', sauver));

let modele = null, pistes = [], prochainId = 1, compte = 0, enAttente = 0;

async function listerCameras() {
  const cams = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'videoinput');
  $('#source').innerHTML = cams.map((c, i) => `<option value="${c.deviceId}">${c.label || t('Caméra {n}', { n: i + 1 })}</option>`).join('');
  if (reglages.source && cams.some(c => c.deviceId === reglages.source)) $('#source').value = reglages.source;
}

function etat(msg) { $('#etat').textContent = msg; }

// Envoi au serveur, avec reprise si le réseau coupe : aucune entrée n'est perdue
async function envoyer() {
  if (!enAttente) return;
  const n = Math.min(enAttente, 50);
  try {
    const r = await fetch('/api/camera/passage', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Cle-Camera': $('#cle').value }, body: JSON.stringify({ nombre: n, lieu: 'entrée' }) });
    if (r.status === 401) return etat(t('Clé refusée par le serveur : vérifiez-la.'));
    if (!r.ok) throw new Error();
    enAttente -= n;
    etat(t('En marche. Dernier envoi : {heure}', { heure: new Date().toLocaleTimeString(locale()) }));
  } catch { etat(t('Serveur injoignable : {n} entrée(s) en attente d\'envoi.', { n: enAttente })); }
}
setInterval(envoyer, 3000);

function position(b) {
  const [x, y, w, h] = b;
  return { x: (x + w / 2) / calque.width, y: (y + h / 2) / calque.height };
}

function suivre(detections) {
  const sens = $('#sens').value, ligne = $('#ligne').value / 100;
  const vertical = sens === 'bas' || sens === 'haut';
  const libres = new Set(pistes);
  const nouvelles = [];
  for (const d of detections) {
    const c = position(d.bbox);
    let meilleure = null, dist = 0.15;
    for (const p of libres) { const dd = Math.hypot(p.x - c.x, p.y - c.y); if (dd < dist) { dist = dd; meilleure = p; } }
    if (meilleure) {
      libres.delete(meilleure);
      const avant = vertical ? meilleure.y : meilleure.x, apres = vertical ? c.y : c.x;
      const franchit = (sens === 'bas' || sens === 'droite') ? avant < ligne && apres >= ligne : avant > ligne && apres <= ligne;
      if (franchit && !meilleure.compte) { meilleure.compte = true; compte++; enAttente++; $('#compte').textContent = compte; }
      Object.assign(meilleure, c, { vu: 0 });
      nouvelles.push(meilleure);
    } else nouvelles.push({ id: prochainId++, ...c, vu: 0, compte: false });
  }
  for (const p of libres) if (++p.vu < 8) nouvelles.push(p); // tolère quelques images manquées
  pistes = nouvelles;
}

function dessiner(detections) {
  ctx.clearRect(0, 0, calque.width, calque.height);
  const sens = $('#sens').value, l = $('#ligne').value / 100;
  ctx.strokeStyle = '#e11d48'; ctx.lineWidth = 3; ctx.beginPath();
  if (sens === 'bas' || sens === 'haut') { ctx.moveTo(0, l * calque.height); ctx.lineTo(calque.width, l * calque.height); }
  else { ctx.moveTo(l * calque.width, 0); ctx.lineTo(l * calque.width, calque.height); }
  ctx.stroke();
  ctx.strokeStyle = '#10b981'; ctx.lineWidth = 2;
  for (const d of detections) ctx.strokeRect(...d.bbox);
}

async function boucle() {
  const det = (await modele.detect(video)).filter(d => d.class === 'person' && d.score > 0.5);
  suivre(det); dessiner(det);
  setTimeout(boucle, 150);
}

$('#demarrer').onclick = async () => {
  if (!$('#cle').value) return etat(t('Collez d\'abord la clé de la caméra.'));
  $('#demarrer').disabled = true; sauver();
  try {
    etat(t('Ouverture de la caméra…'));
    const flux = await navigator.mediaDevices.getUserMedia({ video: { deviceId: $('#source').value || undefined, width: 640, height: 480 } });
    video.srcObject = flux; await video.play();
    calque.width = video.videoWidth || 640; calque.height = video.videoHeight || 480;
    await listerCameras();
    etat(t('Chargement du modèle de détection…'));
    if (typeof cocoSsd === 'undefined') throw new Error(t('Modèle indisponible : vérifiez la connexion Internet.'));
    modele ||= await cocoSsd.load({ base: 'lite_mobilenet_v2' });
    etat(t('En marche.'));
    boucle();
  } catch (e) { etat(t('Erreur : {message}', { message: e.message })); $('#demarrer').disabled = false; }
};
listerCameras().catch(() => {});
