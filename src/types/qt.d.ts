// On exporte un objet vide pour transformer ce fichier en module TypeScript.
// Cela permet à TypeScript de traiter ce fichier séparément et de ne pas mélanger 
// les déclarations globales avec d'autres fichiers.
export {};

// --- Déclaration globale ---
declare global {
  // Ici on étend l'interface native `Window` de TypeScript
  // pour informer le compilateur qu'il peut y avoir une propriété `qtBridge`.
  interface Window {
    // `qtBridge` est optionnel (le `?`) car il n'existe que
    // lorsque l'application est exécutée dans PySide6 avec QWebEngine
    qtBridge?: {
      // Déclare une méthode `printPreview` qui ne prend aucun paramètre
      // et ne retourne rien (`void`). Cela correspond à la fonction Python
      // exposée via PySide6 pour générer un PDF depuis la page Web.
      printPreview: () => void;

    };
  }
}