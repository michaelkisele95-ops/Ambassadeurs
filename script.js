// =========================================================
// Suivi Terrain — script.js
// Talks to the Google Apps Script backend configured in
// config.js. No other server involved.
// =========================================================

const state = {
  currentSessionId: null,
};

document.addEventListener('DOMContentLoaded', () => {
  populateAmbassadorSelects();
  wireNavigation();
  wireDepartForm();
  wireRetourForms();
  showScreen('home');
});

/* =========================================================
   Navigation between screens
   ========================================================= */
function showScreen(name) {
  document.querySelectorAll('[data-screen]').forEach((el) => {
    el.hidden = el.id !== `screen-${name}`;
  });
  if (name === 'depart') prefillDepartTimes();
  if (name === 'historique') loadHistory();
  if (name === 'retour') resetRetourFlow();
  window.scrollTo({ top: 0 });
}

function wireNavigation() {
  document.querySelectorAll('[data-goto]').forEach((el) => {
    el.addEventListener('click', () => showScreen(el.dataset.goto));
  });
}

/* =========================================================
   Helpers
   ========================================================= */
function populateAmbassadorSelects() {
  const selects = [document.getElementById('departAmbassadeur'), document.getElementById('retourAmbassadeur')];
  selects.forEach((select) => {
    if (!select) return;
    select.innerHTML = '<option value="" disabled selected>Choisis ton nom</option>';
    CONFIG.AMBASSADEURS.forEach((a) => {
      const opt = document.createElement('option');
      opt.value = a.id;
      opt.textContent = a.nom;
      select.appendChild(opt);
    });
  });
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function nowHHMM() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function todayFR() {
  return new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
}

function backendReady() {
  return CONFIG.APPS_SCRIPT_URL && !CONFIG.APPS_SCRIPT_URL.startsWith('COLLER_ICI');
}

function setStatus(el, message, kind) {
  el.textContent = message;
  el.className = 'form-status' + (kind ? ` is-${kind}` : '');
}

/* =========================================================
   Départ
   ========================================================= */
function prefillDepartTimes() {
  document.getElementById('departHeureDebut').value = nowHHMM();
  document.getElementById('departHeureFin').value = '';
  document.getElementById('departDateAffiche').textContent = `Départ enregistré pour aujourd'hui — ${todayFR()}`;
  setStatus(document.getElementById('departStatus'), '', null);
}

function wireDepartForm() {
  const form = document.getElementById('formDepart');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const statusEl = document.getElementById('departStatus');

    if (!backendReady()) {
      setStatus(statusEl, "Le fichier config.js n'a pas encore été relié au Google Sheet — voir le guide de mise en place.", 'error');
      return;
    }

    const ambassadeurId = document.getElementById('departAmbassadeur').value;
    const ambassadeur = CONFIG.AMBASSADEURS.find((a) => a.id === ambassadeurId);
    const payload = {
      action: 'depart',
      ambassadeurId,
      ambassadeurNom: ambassadeur ? ambassadeur.nom : '',
      date: todayISO(),
      heureDepart: document.getElementById('departHeureDebut').value,
      creneauFinPrevu: document.getElementById('departHeureFin').value,
      quartier: document.getElementById('departQuartier').value,
    };

    setBusy(form, true);
    setStatus(statusEl, 'Enregistrement en cours…', 'pending');

    try {
      const result = await callBackend(payload);
      if (result.status === 'ok') {
        form.reset();
        showConfirmation(
          'Bon terrain !',
          `Ton départ pour ${payload.quartier} est enregistré. N'oublie pas de revenir enregistrer ton retour à la fin de ta sortie.`
        );
      } else {
        setStatus(statusEl, result.message || "Une erreur est survenue, réessaie.", 'error');
      }
    } catch (err) {
      setStatus(statusEl, "Impossible de joindre le Google Sheet. Vérifie ta connexion et réessaie.", 'error');
    } finally {
      setBusy(form, false);
    }
  });
}

/* =========================================================
   Retour
   ========================================================= */
function resetRetourFlow() {
  document.getElementById('formChercher').hidden = false;
  document.getElementById('formRetour').hidden = true;
  document.getElementById('formRetour').reset();
  setStatus(document.getElementById('chercherStatus'), '', null);
  setStatus(document.getElementById('retourStatus'), '', null);
  state.currentSessionId = null;
}

function wireRetourForms() {
  const formChercher = document.getElementById('formChercher');
  const formRetour = document.getElementById('formRetour');

  formChercher.addEventListener('submit', async (e) => {
    e.preventDefault();
    const statusEl = document.getElementById('chercherStatus');

    if (!backendReady()) {
      setStatus(statusEl, "Le fichier config.js n'a pas encore été relié au Google Sheet — voir le guide de mise en place.", 'error');
      return;
    }

    const ambassadeurId = document.getElementById('retourAmbassadeur').value;
    setBusy(formChercher, true);
    setStatus(statusEl, 'Recherche de ta sortie en cours…', 'pending');

    try {
      const result = await callBackend({ action: 'findOpenSession', ambassadeurId }, 'GET');
      if (result.status === 'ok' && result.session) {
        state.currentSessionId = result.session.sessionId;
        renderSessionRecap(result.session);
        formChercher.hidden = true;
        formRetour.hidden = false;
        setStatus(statusEl, '', null);
      } else {
        setStatus(statusEl, "Aucune sortie en cours trouvée pour aujourd'hui. As-tu bien enregistré ton départ ?", 'error');
      }
    } catch (err) {
      setStatus(statusEl, "Impossible de joindre le Google Sheet. Vérifie ta connexion et réessaie.", 'error');
    } finally {
      setBusy(formChercher, false);
    }
  });

  formRetour.addEventListener('submit', async (e) => {
    e.preventDefault();
    const statusEl = document.getElementById('retourStatus');

    const payload = {
      action: 'retour',
      sessionId: state.currentSessionId,
      heureRetour: nowHHMM(),
      nombreAbonnements: Number(document.getElementById('retourAbonnements').value || 0),
      notes: document.getElementById('retourNotes').value,
    };

    setBusy(formRetour, true);
    setStatus(statusEl, 'Enregistrement en cours…', 'pending');

    try {
      const result = await callBackend(payload);
      if (result.status === 'ok') {
        formRetour.reset();
        showConfirmation(
          'Bien joué !',
          `Ton retour est enregistré avec ${payload.nombreAbonnements} abonnement(s). Merci pour ta sortie du jour.`
        );
      } else {
        setStatus(statusEl, result.message || "Une erreur est survenue, réessaie.", 'error');
      }
    } catch (err) {
      setStatus(statusEl, "Impossible de joindre le Google Sheet. Vérifie ta connexion et réessaie.", 'error');
    } finally {
      setBusy(formRetour, false);
    }
  });
}

function renderSessionRecap(session) {
  const el = document.getElementById('sessionRecap');
  el.innerHTML = `
    <p><strong>Quartier :</strong> ${escapeHtml(session.quartier)}</p>
    <p><strong>Départ :</strong> ${escapeHtml(session.heureDepart)} — créneau prévu jusqu'à ${escapeHtml(session.creneauFinPrevu || '—')}</p>
  `;
}

/* =========================================================
   Historique
   ========================================================= */
async function loadHistory() {
  const statusEl = document.getElementById('historiqueStatus');
  const listEl = document.getElementById('historyList');
  listEl.innerHTML = '';

  if (!backendReady()) {
    setStatus(statusEl, "Le fichier config.js n'a pas encore été relié au Google Sheet — voir le guide de mise en place.", 'error');
    return;
  }

  setStatus(statusEl, 'Chargement…', 'pending');
  try {
    const result = await callBackend({ action: 'history', limit: 15 }, 'GET');
    if (result.status === 'ok' && result.items) {
      setStatus(statusEl, '', null);
      if (!result.items.length) {
        listEl.innerHTML = '<p class="form-status">Aucune sortie enregistrée pour l\'instant.</p>';
        return;
      }
      result.items.slice().reverse().forEach((item) => {
        const div = document.createElement('div');
        div.className = 'history-item';
        const enCours = item.statut !== 'Terminé';
        div.innerHTML = `
          <div class="h-top">
            <span class="h-name">${escapeHtml(item.ambassadeurNom)}</span>
            <span class="h-status ${enCours ? 'encours' : 'termine'}">${enCours ? 'En cours' : 'Terminé'}</span>
          </div>
          <div class="h-detail">
            ${escapeHtml(item.quartier)} · ${escapeHtml(item.date)} · départ ${escapeHtml(item.heureDepart)}${item.heureRetour ? ' → retour ' + escapeHtml(item.heureRetour) : ''}
            ${item.nombreAbonnements !== '' && item.nombreAbonnements !== undefined ? ' · ' + item.nombreAbonnements + ' abonnement(s)' : ''}
          </div>
        `;
        listEl.appendChild(div);
      });
    } else {
      setStatus(statusEl, "Impossible de charger l'historique pour le moment.", 'error');
    }
  } catch (err) {
    setStatus(statusEl, "Impossible de joindre le Google Sheet. Vérifie ta connexion et réessaie.", 'error');
  }
}

/* =========================================================
   Confirmation screen
   ========================================================= */
function showConfirmation(title, text) {
  document.getElementById('confirmationTitle').textContent = title;
  document.getElementById('confirmationText').textContent = text;
  showScreen('confirmation');
}

/* =========================================================
   Backend call
   Sent as text/plain to avoid triggering a CORS preflight,
   which Google Apps Script Web Apps don't handle. The Apps
   Script code parses the JSON body itself.
   ========================================================= */
async function callBackend(payload, method = 'POST') {
  if (method === 'GET') {
    const params = new URLSearchParams(payload).toString();
    const res = await fetch(`${CONFIG.APPS_SCRIPT_URL}?${params}`, { method: 'GET' });
    return res.json();
  }
  const res = await fetch(CONFIG.APPS_SCRIPT_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(payload),
  });
  return res.json();
}

function setBusy(form, busy) {
  form.querySelectorAll('button').forEach((b) => { b.disabled = busy; });
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str == null ? '' : String(str);
  return div.innerHTML;
}
