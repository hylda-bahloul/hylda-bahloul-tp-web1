// ===== Données de conversion =====
// Longueur et masse : chaque unité a un "facteur" par rapport à l'unité de base
// (mètre pour la longueur, kilogramme pour la masse).
// Température : les formules sont gérées à part (fonctions plus bas).
const categories = {
  longueur: [
    { code: "m", nom: "Mètre (m)", facteur: 1 },
    { code: "km", nom: "Kilomètre (km)", facteur: 1000 },
    { code: "cm", nom: "Centimètre (cm)", facteur: 0.01 },
    { code: "mm", nom: "Millimètre (mm)", facteur: 0.001 },
    { code: "mi", nom: "Mile (mi)", facteur: 1609.344 },
    { code: "in", nom: "Pouce (in)", facteur: 0.0254 }
  ],
  masse: [
    { code: "kg", nom: "Kilogramme (kg)", facteur: 1 },
    { code: "g", nom: "Gramme (g)", facteur: 0.001 },
    { code: "mg", nom: "Milligramme (mg)", facteur: 0.000001 },
    { code: "t", nom: "Tonne (t)", facteur: 1000 },
    { code: "lb", nom: "Livre (lb)", facteur: 0.45359237 },
    { code: "oz", nom: "Once (oz)", facteur: 0.028349523125 }
  ],
  temperature: [
    { code: "C", nom: "Celsius (°C)" },
    { code: "F", nom: "Fahrenheit (°F)" },
    { code: "K", nom: "Kelvin (K)" }
  ]
};

// Valeurs minimales possibles (zéro absolu) pour chaque unité de température
const zeroAbsolu = { C: -273.15, F: -459.67, K: 0 };

// ===== Éléments de la page =====
const selectCategorie = document.querySelector("#categorie");
const champValeur = document.querySelector("#valeur");
const selectDepart = document.querySelector("#unite-depart");
const selectArrivee = document.querySelector("#unite-arrivee");
const boutonInverser = document.querySelector("#inverser");
const zoneErreur = document.querySelector("#erreur");
const zoneResultat = document.querySelector("#resultat");

// ===== Fonctions =====

// Remplit les deux listes d'unités selon la catégorie choisie
function remplirUnites() {
  const unites = categories[selectCategorie.value];
  selectDepart.innerHTML = "";
  selectArrivee.innerHTML = "";

  unites.forEach((unite) => {
    selectDepart.add(new Option(unite.nom, unite.code));
    selectArrivee.add(new Option(unite.nom, unite.code));
  });

  // Par défaut, l'unité d'arrivée est la deuxième de la liste
  selectArrivee.selectedIndex = 1;
}

// Convertit une température : on passe toujours par les degrés Celsius
function convertirTemperature(valeur, de, vers) {
  let celsius;
  if (de === "C") {
    celsius = valeur;
  } else if (de === "F") {
    celsius = (valeur - 32) * 5 / 9;
  } else {
    celsius = valeur - 273.15;
  }

  if (vers === "C") {
    return celsius;
  }
  if (vers === "F") {
    return celsius * 9 / 5 + 32;
  }
  return celsius + 273.15;
}

// Convertit longueur ou masse : valeur -> unité de base -> unité d'arrivée
function convertirAvecFacteurs(valeur, unites, de, vers) {
  const uniteDe = unites.find((u) => u.code === de);
  const uniteVers = unites.find((u) => u.code === vers);
  return valeur * uniteDe.facteur / uniteVers.facteur;
}

// Arrondit et formate le nombre (ex : 1 234,5678)
function formater(nombre) {
  return nombre.toLocaleString("fr-FR", { maximumFractionDigits: 4 });
}

// Fonction principale : lit les champs, vérifie, convertit et affiche
function mettreAJour() {
  zoneErreur.textContent = "";
  const texte = champValeur.value.trim().replace(",", ".");

  // Cas 1 : champ vide -> on attend simplement une saisie
  if (texte === "") {
    zoneResultat.textContent = "Saisis une valeur pour commencer.";
    return;
  }

  // Cas 2 : valeur non numérique
  const valeur = Number(texte);
  if (!Number.isFinite(valeur)) {
    zoneErreur.textContent = "Erreur : veuillez saisir un nombre valide (ex : 12,5).";
    zoneResultat.textContent = "—";
    return;
  }

  const categorie = selectCategorie.value;
  const unites = categories[categorie];
  const de = selectDepart.value;
  const vers = selectArrivee.value;
  let resultat;

  if (categorie === "temperature") {
    // Une température ne peut pas être sous le zéro absolu
    if (valeur < zeroAbsolu[de]) {
      zoneErreur.textContent = "Erreur : cette température est inférieure au zéro absolu.";
      zoneResultat.textContent = "—";
      return;
    }
    resultat = convertirTemperature(valeur, de, vers);
  } else {
    resultat = convertirAvecFacteurs(valeur, unites, de, vers);
  }

  const nomDe = unites.find((u) => u.code === de).nom;
  const nomVers = unites.find((u) => u.code === vers).nom;
  zoneResultat.textContent = formater(valeur) + " " + nomDe + " = " + formater(resultat) + " " + nomVers;
}

// ===== Événements =====
// Changement de catégorie : on recharge les unités puis on recalcule
selectCategorie.addEventListener("change", () => {
  remplirUnites();
  mettreAJour();
});

// Le résultat se met à jour dès qu'on tape ou qu'on change une unité
champValeur.addEventListener("input", mettreAJour);
selectDepart.addEventListener("change", mettreAJour);
selectArrivee.addEventListener("change", mettreAJour);

// Bouton pour inverser les deux unités
boutonInverser.addEventListener("click", () => {
  const ancienDepart = selectDepart.value;
  selectDepart.value = selectArrivee.value;
  selectArrivee.value = ancienDepart;
  mettreAJour();
});

// Initialisation au chargement de la page
remplirUnites();
mettreAJour();
