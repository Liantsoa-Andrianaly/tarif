// --- APERCU AVANT IMPRESSION
export const impressionPreview = (loading_page: boolean) => {
  // Vérifie si les données sont encore en chargement
  // Si oui, on affiche une alerte et on sort de la fonction
  if (loading_page) {
    alert("Les données sont encore en chargement.");
    return;
  }

  // Vérifie si le `qtBridge` existe dans `window`
  // et si la méthode `printPreview` est disponible
  // `qtBridge` est défini uniquement si l'application tourne dans PySide6
  if ((window as any).qtBridge && (window as any).qtBridge.printPreview) {
    // Appelle la fonction Python `printPreview` exposée par PySide6
    // pour générer un PDF de la page affichée
    (window as any).qtBridge.printPreview();
  } else {
    // Si `qtBridge` ou `printPreview` n'existe pas,
    // cela signifie qu'on est dans un navigateur classique,
    // donc on affiche une alerte à l'utilisateur
    if (localStorage.getItem("wrapper") === "false") {
      window.print(); // Fallback : ouvre la boîte de dialogue d'impression du navigateur
    }
    else {
      alert("Impression non disponible.");
    }
  }
};