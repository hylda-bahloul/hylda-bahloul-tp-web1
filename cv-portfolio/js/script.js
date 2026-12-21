// ===== 1. Mode sombre / clair =====
const racine = document.documentElement;
const boutonTheme = document.querySelector("#bouton-theme");

// Applique le thème choisi et change l'icône du bouton
function appliquerTheme(theme) {
  racine.dataset.theme = theme;
  boutonTheme.textContent = theme === "dark" ? "☀️" : "🌙";
}

// Au chargement : on reprend le thème sauvegardé (sinon celui de l'appareil)
let themeInitial = "light";
try {
  const sauvegarde = localStorage.getItem("theme-cv");
  if (sauvegarde) {
    themeInitial = sauvegarde;
  } else if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
    themeInitial = "dark";
  }
} catch (erreur) {
  // localStorage peut être indisponible : on garde le thème clair
}
appliquerTheme(themeInitial);

boutonTheme.addEventListener("click", () => {
  const nouveauTheme = racine.dataset.theme === "dark" ? "light" : "dark";
  appliquerTheme(nouveauTheme);
  try {
    localStorage.setItem("theme-cv", nouveauTheme);
  } catch (erreur) {
    // on ignore l'erreur
  }
});

// ===== 2. Bouton « retour en haut » =====
const boutonHaut = document.querySelector("#bouton-haut");

// Le bouton apparaît quand on a défilé de plus de 300 px
window.addEventListener("scroll", () => {
  boutonHaut.classList.toggle("visible", window.scrollY > 300);
});

boutonHaut.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// ===== 3. Barres de compétences animées =====
const sectionCompetences = document.querySelector("#competences");
const remplissages = document.querySelectorAll(".remplissage");

// Remplit chaque barre selon son attribut data-niveau
function remplirBarres() {
  remplissages.forEach((barre) => {
    barre.style.width = barre.dataset.niveau + "%";
  });
}

// L'animation démarre quand la section devient visible à l'écran
if ("IntersectionObserver" in window) {
  const observateur = new IntersectionObserver((entrees) => {
    if (entrees[0].isIntersecting) {
      remplirBarres();
      observateur.disconnect();
    }
  }, { threshold: 0.3 });
  observateur.observe(sectionCompetences);
} else {
  remplirBarres();
}

// ===== 4. Formulaire de contact avec validation =====
const formulaire = document.querySelector("#formulaire-contact");
const champNom = document.querySelector("#nom");
const champEmail = document.querySelector("#email");
const champMessage = document.querySelector("#message");
const confirmation = document.querySelector("#confirmation");

// Affiche (ou efface) le message d'erreur d'un champ
function afficherErreur(champ, idErreur, texte) {
  document.querySelector(idErreur).textContent = texte;
  champ.classList.toggle("invalide", texte !== "");
}

formulaire.addEventListener("submit", (evenement) => {
  evenement.preventDefault();      // empêche l'envoi réel de la page
  confirmation.textContent = "";
  let valide = true;

  // Nom : au moins 2 caractères
  if (champNom.value.trim().length < 2) {
    afficherErreur(champNom, "#erreur-nom", "Veuillez saisir votre nom (2 caractères minimum).");
    valide = false;
  } else {
    afficherErreur(champNom, "#erreur-nom", "");
  }

  // E-mail : format simple texte@domaine.extension
  const modeleEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!modeleEmail.test(champEmail.value.trim())) {
    afficherErreur(champEmail, "#erreur-email", "Veuillez saisir une adresse e-mail valide.");
    valide = false;
  } else {
    afficherErreur(champEmail, "#erreur-email", "");
  }

  // Message : au moins 10 caractères
  if (champMessage.value.trim().length < 10) {
    afficherErreur(champMessage, "#erreur-message", "Votre message doit contenir au moins 10 caractères.");
    valide = false;
  } else {
    afficherErreur(champMessage, "#erreur-message", "");
  }

  if (valide) {
    confirmation.textContent = "Merci " + champNom.value.trim() + " ! Votre message a bien été validé.";
    formulaire.reset();
  }
});
