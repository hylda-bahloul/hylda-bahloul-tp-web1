// ===== Sélection des éléments de la page =====
const formulaire = document.querySelector("#formulaire");
const champ = document.querySelector("#nouvelle-tache");
const message = document.querySelector("#message");
const liste = document.querySelector("#liste");
const compteur = document.querySelector("#compteur");
const boutonsFiltre = document.querySelectorAll(".filtre");

const CLE_STOCKAGE = "taches-todo";

// ===== Données =====
// Chaque tâche est un objet : { id, texte, terminee }
let taches = chargerTaches();
let filtreActif = "toutes";

// Lit les tâches sauvegardées dans le navigateur (localStorage)
function chargerTaches() {
  try {
    return JSON.parse(localStorage.getItem(CLE_STOCKAGE)) || [];
  } catch (erreur) {
    return [];
  }
}

// Sauvegarde les tâches : elles seront encore là après rechargement
function sauvegarderTaches() {
  try {
    localStorage.setItem(CLE_STOCKAGE, JSON.stringify(taches));
  } catch (erreur) {
    // stockage indisponible : l'application continue sans sauvegarde
  }
}

// ===== Affichage =====
function tachesVisibles() {
  if (filtreActif === "actives") {
    return taches.filter((tache) => !tache.terminee);
  }
  if (filtreActif === "terminees") {
    return taches.filter((tache) => tache.terminee);
  }
  return taches;
}

function afficher() {
  liste.innerHTML = "";
  const visibles = tachesVisibles();

  if (visibles.length === 0) {
    const vide = document.createElement("li");
    vide.className = "vide";
    vide.textContent = "Aucune tâche à afficher.";
    liste.appendChild(vide);
  }

  visibles.forEach((tache) => {
    const element = document.createElement("li");
    element.className = "tache" + (tache.terminee ? " terminee" : "");
    element.dataset.id = tache.id;

    // Case à cocher (tâche terminée ou non)
    const coche = document.createElement("input");
    coche.type = "checkbox";
    coche.checked = tache.terminee;
    coche.setAttribute("aria-label", "Terminer la tâche : " + tache.texte);

    // Texte de la tâche (textContent évite d'injecter du HTML)
    const texte = document.createElement("span");
    texte.className = "texte";
    texte.textContent = tache.texte;

    // Bouton de suppression
    const supprimer = document.createElement("button");
    supprimer.type = "button";
    supprimer.className = "supprimer";
    supprimer.textContent = "🗑";
    supprimer.setAttribute("aria-label", "Supprimer la tâche : " + tache.texte);

    element.append(coche, texte, supprimer);
    liste.appendChild(element);
  });

  // Compteur de tâches restantes (non terminées)
  const restantes = taches.filter((tache) => !tache.terminee).length;
  compteur.textContent = restantes + (restantes > 1 ? " tâches restantes" : " tâche restante");
}

// ===== Actions =====
function ajouterTache(texte) {
  taches.push({ id: Date.now(), texte: texte, terminee: false });
  sauvegarderTaches();
  afficher();
}

function trouverTache(element) {
  const ligne = element.closest(".tache");
  if (!ligne) {
    return null;
  }
  return taches.find((tache) => tache.id === Number(ligne.dataset.id));
}

// ===== Événements =====
// Ajout d'une tâche (bouton Ajouter ou touche Entrée : même événement "submit")
formulaire.addEventListener("submit", (evenement) => {
  evenement.preventDefault();
  const texte = champ.value.trim();

  if (texte === "") {
    message.textContent = "Écris une tâche avant d'ajouter.";
    return;
  }

  message.textContent = "";
  ajouterTache(texte);
  champ.value = "";
  champ.focus();
});

// Cocher / décocher une tâche (délégation d'événement sur la liste)
liste.addEventListener("change", (evenement) => {
  if (evenement.target.type === "checkbox") {
    const tache = trouverTache(evenement.target);
    if (tache) {
      tache.terminee = evenement.target.checked;
      sauvegarderTaches();
      afficher();
    }
  }
});

// Supprimer une tâche
liste.addEventListener("click", (evenement) => {
  if (evenement.target.classList.contains("supprimer")) {
    const tache = trouverTache(evenement.target);
    if (tache) {
      taches = taches.filter((t) => t.id !== tache.id);
      sauvegarderTaches();
      afficher();
    }
  }
});

// Modifier une tâche : double-clic sur le texte
liste.addEventListener("dblclick", (evenement) => {
  if (evenement.target.classList.contains("texte")) {
    const tache = trouverTache(evenement.target);
    if (tache) {
      const nouveauTexte = prompt("Modifier la tâche :", tache.texte);
      if (nouveauTexte !== null && nouveauTexte.trim() !== "") {
        tache.texte = nouveauTexte.trim();
        sauvegarderTaches();
        afficher();
      }
    }
  }
});

// Filtres : toutes / actives / terminées
boutonsFiltre.forEach((bouton) => {
  bouton.addEventListener("click", () => {
    filtreActif = bouton.dataset.filtre;
    boutonsFiltre.forEach((b) => b.classList.toggle("actif", b === bouton));
    afficher();
  });
});

// Premier affichage au chargement de la page
afficher();
