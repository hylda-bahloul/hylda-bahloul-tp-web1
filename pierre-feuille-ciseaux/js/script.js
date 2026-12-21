// ===== Données du jeu =====
const OBJECTIF = 5;   // le premier à 5 points gagne la partie

// Pour chaque choix : son emoji, son nom, et ce qu'il bat
const choix = {
  pierre: { emoji: "✊", nom: "Pierre", bat: "ciseaux" },
  feuille: { emoji: "✋", nom: "Feuille", bat: "pierre" },
  ciseaux: { emoji: "✌️", nom: "Ciseaux", bat: "feuille" }
};

// ===== Éléments de la page =====
const boutonsChoix = document.querySelectorAll(".choix-bouton");
const scoreJoueurAffiche = document.querySelector("#score-joueur");
const scoreOrdinateurAffiche = document.querySelector("#score-ordinateur");
const resultatAffiche = document.querySelector("#resultat");
const detailAffiche = document.querySelector("#detail");
const boutonRejouer = document.querySelector("#rejouer");
const historique = document.querySelector("#historique");

// ===== État du jeu =====
let scoreJoueur = 0;
let scoreOrdinateur = 0;
let partieTerminee = false;

// L'ordinateur choisit au hasard entre pierre, feuille et ciseaux
function choixOrdinateur() {
  const noms = Object.keys(choix);
  return noms[Math.floor(Math.random() * noms.length)];
}

// Compare les deux choix : renvoie "gagne", "perdu" ou "egalite"
function determinerResultat(joueur, ordinateur) {
  if (joueur === ordinateur) {
    return "egalite";
  }
  return choix[joueur].bat === ordinateur ? "gagne" : "perdu";
}

// Affiche le message de la manche (avec une petite animation CSS)
function afficherResultat(texte, classe, detail) {
  resultatAffiche.textContent = texte;
  resultatAffiche.className = "resultat " + classe;
  // on retire puis remet la classe d'animation pour la relancer à chaque manche
  void resultatAffiche.offsetWidth;
  resultatAffiche.classList.add("anime");
  detailAffiche.textContent = detail;
}

// Ajoute une ligne en haut de l'historique
function ajouterHistorique(joueur, ordinateur, resultat) {
  const ligne = document.createElement("li");
  const texteResultat = { gagne: "gagné", perdu: "perdu", egalite: "égalité" }[resultat];
  ligne.textContent = choix[joueur].emoji + " contre " + choix[ordinateur].emoji + " : " + texteResultat;
  historique.prepend(ligne);
}

// Bloque ou débloque les boutons de choix
function activerBoutons(actif) {
  boutonsChoix.forEach((bouton) => {
    bouton.disabled = !actif;
  });
}

// Joue une manche
function jouer(choixJoueur) {
  if (partieTerminee) {
    return;
  }

  const choixOrdi = choixOrdinateur();
  const resultat = determinerResultat(choixJoueur, choixOrdi);
  const detail = "Tu as joué " + choix[choixJoueur].emoji + " " + choix[choixJoueur].nom +
    " – l'ordinateur a joué " + choix[choixOrdi].emoji + " " + choix[choixOrdi].nom + ".";

  if (resultat === "gagne") {
    scoreJoueur++;
    afficherResultat("Manche gagnée ! 🎉", "gagne", detail);
  } else if (resultat === "perdu") {
    scoreOrdinateur++;
    afficherResultat("Manche perdue 😕", "perdu", detail);
  } else {
    afficherResultat("Égalité 🤝", "egalite", detail);
  }

  scoreJoueurAffiche.textContent = scoreJoueur;
  scoreOrdinateurAffiche.textContent = scoreOrdinateur;
  ajouterHistorique(choixJoueur, choixOrdi, resultat);

  // Fin de partie : le premier à 5 points
  if (scoreJoueur === OBJECTIF || scoreOrdinateur === OBJECTIF) {
    partieTerminee = true;
    activerBoutons(false);
    const message = scoreJoueur === OBJECTIF
      ? "🏆 Bravo, tu gagnes la partie !"
      : "💻 L'ordinateur gagne la partie.";
    afficherResultat(message, scoreJoueur === OBJECTIF ? "gagne" : "perdu", detail + " Clique sur « Rejouer ».");
  }
}

// Remet tout à zéro
function reinitialiser() {
  scoreJoueur = 0;
  scoreOrdinateur = 0;
  partieTerminee = false;
  scoreJoueurAffiche.textContent = "0";
  scoreOrdinateurAffiche.textContent = "0";
  resultatAffiche.textContent = "À toi de jouer !";
  resultatAffiche.className = "resultat";
  detailAffiche.textContent = "";
  historique.innerHTML = "";
  activerBoutons(true);
}

// ===== Événements =====
boutonsChoix.forEach((bouton) => {
  bouton.addEventListener("click", () => jouer(bouton.dataset.choix));
});

boutonRejouer.addEventListener("click", reinitialiser);
