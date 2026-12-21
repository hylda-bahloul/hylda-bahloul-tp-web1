// ===== 1. Menu hamburger (mobile) =====
const boutonMenu = document.querySelector("#bouton-menu");
const menu = document.querySelector("#menu-principal");

// Ouvre ou ferme le menu et met à jour l'icône + l'attribut d'accessibilité
function basculerMenu(ouvrir) {
  menu.classList.toggle("ouvert", ouvrir);
  boutonMenu.setAttribute("aria-expanded", String(ouvrir));
  boutonMenu.textContent = ouvrir ? "✕" : "☰";
  boutonMenu.setAttribute("aria-label", ouvrir ? "Fermer le menu" : "Ouvrir le menu");
}

boutonMenu.addEventListener("click", () => {
  basculerMenu(!menu.classList.contains("ouvert"));
});

// Quand on clique sur un lien du menu, on referme le menu
menu.querySelectorAll("a").forEach((lien) => {
  lien.addEventListener("click", () => basculerMenu(false));
});

// ===== 2. Formulaire de réservation =====
const formulaire = document.querySelector("#formulaire-reservation");
const champNom = document.querySelector("#nom");
const champDate = document.querySelector("#date");
const champPersonnes = document.querySelector("#personnes");
const confirmation = document.querySelector("#confirmation");

// Date du jour au format AAAA-MM-JJ (utilisée comme minimum du calendrier)
function dateDuJour() {
  const aujourdhui = new Date();
  const mois = String(aujourdhui.getMonth() + 1).padStart(2, "0");
  const jour = String(aujourdhui.getDate()).padStart(2, "0");
  return aujourdhui.getFullYear() + "-" + mois + "-" + jour;
}
champDate.min = dateDuJour();

// Affiche (ou efface) le message d'erreur d'un champ
function afficherErreur(champ, idErreur, texte) {
  document.querySelector(idErreur).textContent = texte;
  champ.classList.toggle("invalide", texte !== "");
}

formulaire.addEventListener("submit", (evenement) => {
  evenement.preventDefault();
  confirmation.textContent = "";
  let valide = true;

  // Nom : au moins 2 caractères
  if (champNom.value.trim().length < 2) {
    afficherErreur(champNom, "#erreur-nom", "Veuillez saisir votre nom.");
    valide = false;
  } else {
    afficherErreur(champNom, "#erreur-nom", "");
  }

  // Date : obligatoire et pas dans le passé
  if (champDate.value === "") {
    afficherErreur(champDate, "#erreur-date", "Veuillez choisir une date.");
    valide = false;
  } else if (champDate.value < dateDuJour()) {
    afficherErreur(champDate, "#erreur-date", "La date ne peut pas être dans le passé.");
    valide = false;
  } else {
    afficherErreur(champDate, "#erreur-date", "");
  }

  // Nombre de personnes : entier entre 1 et 20
  const nombre = Number(champPersonnes.value);
  if (champPersonnes.value === "" || !Number.isInteger(nombre) || nombre < 1 || nombre > 20) {
    afficherErreur(champPersonnes, "#erreur-personnes", "Entrez un nombre de personnes entre 1 et 20.");
    valide = false;
  } else {
    afficherErreur(champPersonnes, "#erreur-personnes", "");
  }

  if (valide) {
    const dateAffichee = new Date(champDate.value).toLocaleDateString("fr-FR");
    confirmation.textContent =
      "Merci " + champNom.value.trim() + " ! Table réservée pour " + nombre +
      (nombre > 1 ? " personnes" : " personne") + " le " + dateAffichee + ".";
    formulaire.reset();
    champPersonnes.value = 2;
  }
});
