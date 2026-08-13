# Guide — Suivi Terrain des Ambassadeurs

Ce paquet fait trois choses ensemble :
1. Un **Google Sheet** qui stocke chaque départ/retour de terrain — partageable,
   consultable à tout moment, comme un vrai journal d'activité.
2. Un petit **script Google (Apps Script)** qui sert de pont entre le site et
   ce Sheet — c'est lui qui permet au site d'écrire dans le tableau.
3. Un **site web** (à publier sur GitHub Pages) que chaque Ambassadeur ouvre
   sur son téléphone pour déclarer son départ, puis son retour.

Il y a une vraie raison technique à cette organisation en trois parties :
**un site publié sur GitHub Pages est un site "statique"** — il ne peut, par
lui-même, ni se souvenir de rien ni écrire nulle part. Il a besoin d'un
endroit où envoyer les données. C'est le rôle du Google Sheet + Apps Script,
et c'est gratuit, sans compte technique supplémentaire à créer.

**Ordre à respecter : configure d'abord le Google Sheet (parties 1 et 2),
seulement ensuite le site (parties 3 et 4).** Le site ne peut pas fonctionner
tant que le Sheet n'existe pas.

---

## Partie 1 — Créer le Google Sheet

1. Va sur [sheets.google.com](https://sheets.google.com) → **Vierge** pour
   créer une nouvelle feuille.
2. Renomme-la, par exemple **"NEXI ACADEMY — Suivi Terrain"** (clique sur
   "Feuille sans titre" en haut à gauche).
3. En bas, renomme l'onglet **"Feuille 1"** en **"Suivi Terrain"** exactement
   (double-clique sur l'onglet en bas pour le renommer). C'est important : le
   script cherche un onglet portant ce nom précis.
4. Ne touche pas aux colonnes — le script les crée tout seul au premier
   enregistrement.

## Partie 2 — Installer le script Apps Script

1. Dans ton nouveau Google Sheet, en haut : **Extensions → Apps Script**.
   Un nouvel onglet s'ouvre, avec un fichier `Code.gs` vide (juste une
   fonction `myFunction`).
2. Supprime tout le contenu par défaut.
3. Ouvre le fichier **`apps-script/Code.gs`** fourni dans ce paquet, copie
   tout son contenu, colle-le à la place.
4. Sauvegarde (icône disquette, ou `Ctrl+S`).
5. En haut à droite, clique **Déployer → Nouveau déploiement**.
6. À côté de "Sélectionner le type", clique l'icône ⚙️ → choisis
   **Application Web**.
7. Configure :
   - **Exécuter en tant que** : Moi (ton compte Google)
   - **Qui a accès** : Tous les utilisateurs (*"Anyone"*)
8. Clique **Déployer**. Google va te demander d'autoriser le script à accéder
   à ta feuille — accepte (c'est ton propre script, sur ta propre feuille).
9. Une **URL** apparaît, du type :
   `https://script.google.com/macros/s/AKfycb.../exec`
   **Copie-la** — c'est la seule chose à récupérer ici.

> Si tu modifies le script plus tard, il faut le redéployer :
> **Déployer → Gérer les déploiements → ✏️ (modifier) → Nouvelle version → Déployer.**
> Republier ne change pas l'URL, donc pas besoin de retoucher `config.js` après.

## Partie 3 — Relier le site à ton Google Sheet

1. Ouvre le dossier du site dans VS Code (comme pour le site principal).
2. Ouvre le fichier **`config.js`**.
3. Colle l'URL récupérée à l'étape précédente à la place de
   `"COLLER_ICI_VOTRE_URL_APPS_SCRIPT"`.
4. Toujours dans `config.js`, remplis la liste `AMBASSADEURS` avec les vrais
   noms de tes Ambassadeurs Partenaires. Garde les mêmes identifiants
   (`AMB-01`, `AMB-02`...) que dans le classeur de suivi opérationnel, pour
   pouvoir recouper les deux facilement plus tard :

```js
AMBASSADEURS: [
  { id: "AMB-01", nom: "Grâce Mbuyi" },
  { id: "AMB-02", nom: "Joseph Kalala" },
],
```

5. Sauvegarde.

## Partie 4 — Tester en local, puis publier sur GitHub

**Tester d'abord en local**, avant de publier :
- Installe l'extension **Live Server** dans VS Code (voir le guide du site
  principal si besoin), ouvre `index.html` avec **"Open with Live Server"**.
- Essaie un aller-retour complet : choisis un Ambassadeur, déclare un départ,
  reviens sur "Historique" pour vérifier que la ligne apparaît, puis
  déclare le retour du même Ambassadeur.
- Ouvre ton Google Sheet à côté : tu dois voir la ligne apparaître et se
  compléter en direct.

**Publier sur GitHub Pages** une fois que le test fonctionne :
1. Crée un nouveau dépôt sur [github.com](https://github.com) (par exemple
   `nexi-suivi-terrain`).
2. Dans VS Code, utilise l'onglet **Source Control** (icône de branche) pour
   initialiser un dépôt Git dans ce dossier, ou utilise le terminal intégré
   (`` Ctrl+` ``) :
   ```
   git init
   git add .
   git commit -m "Suivi terrain ambassadeurs"
   git branch -M main
   git remote add origin https://github.com/TON-COMPTE/nexi-suivi-terrain.git
   git push -u origin main
   ```
3. Sur GitHub, dans le dépôt : **Settings → Pages** → sous "Branch", choisis
   **main** → **Save**.
4. GitHub te donne une adresse du type
   `https://ton-compte.github.io/nexi-suivi-terrain/` — c'est le lien à
   partager avec tes Ambassadeurs.

---

## Comment ça marche, concrètement

| Étape | Ce que fait l'Ambassadeur | Ce qui se passe |
|---|---|---|
| Départ | Choisit son nom, le quartier, le créneau prévu, clique "Enregistrer" | Une nouvelle ligne est créée dans le Sheet, statut "En cours" |
| Retour | Choisit son nom, clique "Retrouver ma sortie en cours" | Le site va chercher, dans le Sheet, sa ligne "En cours" du jour |
| Retour (suite) | Indique le nombre d'abonnements obtenus, clique "Enregistrer" | La même ligne est complétée : heure de retour, abonnements, statut "Terminé" |
| N'importe quand | Ouvre "Historique" | Voit les 15 dernières sorties de toute l'équipe |

Chaque ligne du Sheet correspond à **une sortie** (un aller-retour), pas à un
Ambassadeur — un même Ambassadeur peut avoir plusieurs lignes, une par jour
de terrain.

## Limites à connaître

- **Un seul départ actif par Ambassadeur et par jour.** Si quelqu'un oublie
  d'enregistrer son retour et repart le lendemain, l'ancienne ligne reste
  "En cours" indéfiniment — à corriger à la main dans le Sheet si besoin
  (change simplement le Statut en "Terminé").
- **Pas de mot de passe.** N'importe qui possédant le lien peut déclarer un
  départ au nom de n'importe quel Ambassadeur de la liste. Pour une petite
  équipe qui se connaît, c'est en général suffisant ; si tu veux restreindre
  l'accès plus tard (compte par Ambassadeur, mot de passe), dis-le-moi.
- **Ce Google Sheet est séparé de ton classeur Excel de suivi opérationnel.**
  Les deux se complètent (l'un est le journal détaillé du terrain, l'autre la
  vue de gestion globale) mais ne se mettent pas à jour l'un l'autre
  automatiquement. Si tu veux qu'ils communiquent, on peut en discuter.

---

Si une étape bloque (message d'erreur, page blanche, ligne qui n'apparaît
pas dans le Sheet), dis-moi exactement ce que tu vois — idéalement avec une
capture d'écran — et je corrige.
