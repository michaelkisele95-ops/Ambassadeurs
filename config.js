// =========================================================
// CONFIGURATION — à modifier toi-même, pas de code à toucher
// =========================================================

const CONFIG = {

  // Colle ici l'URL de ton application web Google Apps Script,
  // obtenue à l'étape "Déployer" (voir GUIDE_SUIVI_TERRAIN.md).
  // Elle ressemble à :
  // "https://script.google.com/macros/s/AKfycb.../exec"
  APPS_SCRIPT_URL: "https://script.google.com/macros/s/AKfycbxZKFa_Hc3ToJ6JJXXR8RmOMPa4Tu9eRxFh2IGT7mkjA6F3mrLHR4VPFR8uF4w8HT8zGA/exec",

  // La liste des Ambassadeurs Partenaires actifs.
  // Garde le même "id" que dans le classeur de suivi opérationnel
  // (AMB-01, AMB-02, ...) pour pouvoir recouper les deux facilement.
  // Ajoute ou retire une ligne à chaque nouvel Ambassadeur.
  AMBASSADEURS: [
    { id: "AMB-01", nom: "Anas NSUNGU" },
    { id: "AMB-02", nom: "Béniciel KALUBI" },
    { id: "AMB-03", nom: "Clemence NGOY" },
    { id: "AMB-04", nom: "Djahad DJUMA" },
    { id: "AMB-05", nom: "Dieu-merci MOZA" },
    { id: "AMB-06", nom: "Ilda NUMBI" },
    { id: "AMB-07", nom: "Kevin NTUMBA" },
    { id: "AMB-08", nom: "Neige NGUNDA" },
    { id: "AMB-09", nom: "Romain MWENYI" },
    { id: "AMB-10", nom: "Fleurville BUKASA" },
  ],
};
