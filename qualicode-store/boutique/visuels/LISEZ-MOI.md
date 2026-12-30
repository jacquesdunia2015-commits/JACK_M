# Visuels de la fiche Google Play — QualiCode

| Fichier | Où le mettre dans la Play Console |
|---|---|
| `image-presentation-1024x500-FR.png` | Fiche principale (français) → Image de présentation |
| `feature-graphic-1024x500-EN.png` | Fiche en anglais → Feature graphic |
| `capture-1-FR.png` … `capture-4-FR.png` | Fiche française → Captures d'écran du téléphone |
| `capture-1-EN.png` … `capture-4-EN.png` | Fiche anglaise → Phone screenshots |
| icône 512 × 512 | `assets/logo/qualicode-icon-512.png` |

- Captures : 1080 × 1920 px (format accepté par Google Play), prises sur le projet d'exemple « télétravail » de l'application, sans drapeau.
- Les captures brutes (`brutes/`) viennent de la version web ; l'écran est le même dans l'application Android, sauf le bouton « installer » 📲 en haut, absent sur Android. On peut les refaire depuis l'APK de test si on veut.
- Pour régénérer après une nouvelle capture : `python3 qualicode-store/outils/visuels_play.py`.
- L'interface montrée est en français, aussi sur les visuels anglais (seules les légendes sont traduites).
