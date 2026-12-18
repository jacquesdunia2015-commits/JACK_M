/**
 * Logo officiel de l'APSA, l'association qui porte l'application.
 * Un seul fichier pour tout le site : `public/apsa-logo.svg`.
 */
export default function SignatureApsa({ largeur = 170 }: { largeur?: number }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- fichier SVG statique
    <img
      className="signature-apsa"
      src="/apsa-logo.svg"
      alt="APSA, Actions pour la Promotion de la Santé en Afrique"
      width={largeur}
      height={Math.round(largeur * 0.42)}
    />
  );
}
