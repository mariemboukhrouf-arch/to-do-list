const formAjout = document.getElementById("form-ajout");
const champTache = document.getElementById("champ-tache");
const messageErreur = document.getElementById("message-erreur");
const compteurTaches = document.getElementById("compteur-taches");
const listeTaches = document.getElementById("liste-taches");
const boutonsFiltre = document.querySelectorAll(".btn-filtre");

const CLE_STORAGE = "esen_todo_taches";

let taches = JSON.parse(localStorage.getItem(CLE_STORAGE)) || [];
let filtreActuel = "toutes";

function sauvegarderTaches() {
    localStorage.setItem(CLE_STORAGE, JSON.stringify(taches));
}

function mettreAJourCompteur() {
    const restantes = taches.filter((t) => !t.terminee).length;
    compteurTaches.textContent =
        restantes <= 1 ? `${restantes} tâche restante` : `${restantes} tâches restantes`;
}

function afficherTaches() {
    listeTaches.innerHTML = "";
    mettreAJourCompteur();

    const tachesFiltrees = taches.filter((tache) => {
        if (filtreActuel === "actives") return !tache.terminee;
        if (filtreActuel === "terminees") return tache.terminee;
        return true;
    });

    if (tachesFiltrees.length === 0) {
        const messageVide = document.createElement("li");
        messageVide.className = "liste-vide";
        messageVide.textContent = "Aucune tâche à afficher dans cette catégorie.";
        listeTaches.appendChild(messageVide);
        return;
    }

    tachesFiltrees.forEach((tache) => {
        const li = document.createElement("li");
        li.className = `item-tache ${tache.terminee ? "terminee" : ""}`;

        const divGauche = document.createElement("div");
        divGauche.className = "tache-gauche";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = tache.terminee;
        checkbox.setAttribute("aria-label", `Marquer "${tache.texte}" comme terminée`);
        checkbox.addEventListener("change", () => basculerTache(tache.id));

        const spanTexte = document.createElement("span");
        spanTexte.className = "texte-tache";
        spanTexte.textContent = tache.texte;

        divGauche.appendChild(checkbox);
        divGauche.appendChild(spanTexte);

        const divActions = document.createElement("div");
        divActions.className = "actions-tache";

        const btnModifier = document.createElement("button");
        btnModifier.type = "button";
        btnModifier.className = "btn-action btn-modifier";
        btnModifier.textContent = "Modifier";
        btnModifier.addEventListener("click", () => modifierTache(tache.id));

        const btnSupprimer = document.createElement("button");
        btnSupprimer.type = "button";
        btnSupprimer.className = "btn-action btn-supprimer";
        btnSupprimer.textContent = "Supprimer";
        btnSupprimer.addEventListener("click", () => supprimerTache(tache.id));

        divActions.appendChild(btnModifier);
        divActions.appendChild(btnSupprimer);

        li.appendChild(divGauche);
        li.appendChild(divActions);
        listeTaches.appendChild(li);
    });
}

formAjout.addEventListener("submit", (evenement) => {
    evenement.preventDefault();
    const texte = champTache.value.trim();

    if (texte === "") {
        messageErreur.textContent = "Veuillez saisir une tâche avant d'ajouter.";
        return;
    }

    messageErreur.textContent = "";
    taches.push({
        id: Date.now(),
        texte: texte,
        terminee: false
    });

    sauvegarderTaches();
    afficherTaches();
    champTache.value = "";
    champTache.focus();
});

function basculerTache(id) {
    taches = taches.map((tache) =>
        tache.id === id ? { ...tache, terminee: !tache.terminee } : tache
    );
    sauvegarderTaches();
    afficherTaches();
}

function modifierTache(id) {
    const tacheCible = taches.find((t) => t.id === id);
    if (!tacheCible) return;

    const nouveauTexte = prompt("Modifier la tâche :", tacheCible.texte);
    if (nouveauTexte !== null && nouveauTexte.trim() !== "") {
        tacheCible.texte = nouveauTexte.trim();
        sauvegarderTaches();
        afficherTaches();
    }
}

function supprimerTache(id) {
    taches = taches.filter((tache) => tache.id !== id);
    sauvegarderTaches();
    afficherTaches();
}

boutonsFiltre.forEach((bouton) => {
    bouton.addEventListener("click", () => {
        boutonsFiltre.forEach((b) => b.classList.remove("actif"));
        bouton.classList.add("actif");
        filtreActuel = bouton.dataset.filtre;
        afficherTaches();
    });
});

afficherTaches();
