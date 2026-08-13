/**
 * NEXI ACADEMY — Suivi Terrain des Ambassadeurs
 * ================================================
 * Ce script transforme un Google Sheet en petite base de données
 * accessible depuis le site (index.html / script.js).
 *
 * INSTALLATION — voir GUIDE_SUIVI_TERRAIN.md pour le détail complet.
 * En résumé :
 *   1. Dans le Google Sheet, renomme le premier onglet "Suivi Terrain".
 *   2. Extensions → Apps Script.
 *   3. Supprime le code d'exemple, colle tout ce fichier.
 *   4. Déployer → Nouveau déploiement → Application Web
 *      (Exécuter en tant que : Moi · Accès : Tous).
 *   5. Copie l'URL obtenue dans config.js (APPS_SCRIPT_URL).
 */

const SHEET_NAME = 'Suivi Terrain';

const HEADERS = [
  'SessionID', 'AmbassadeurID', 'AmbassadeurNom', 'Date', 'HeureDepart',
  'Quartier', 'CreneauFinPrevu', 'HeureRetour', 'NombreAbonnements',
  'Statut', 'Notes',
];

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = ss.getSheets()[0]; // fallback: premier onglet
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
  }
  return sheet;
}

function jsonOut_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function formatDateCell_(value) {
  if (Object.prototype.toString.call(value) === '[object Date]') {
    return Utilities.formatDate(value, Session.getScriptTimeZone(), 'yyyy-MM-dd');
  }
  return value;
}

/* ============================================================
   GET — lecture (findOpenSession, history)
   ============================================================ */
function doGet(e) {
  try {
    const action = e.parameter.action;
    const sheet = getSheet_();
    const data = sheet.getDataRange().getValues();
    const headers = data[0];
    const rows = data.slice(1);

    if (action === 'findOpenSession') {
      const ambassadeurId = e.parameter.ambassadeurId;
      const today = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd');

      for (let i = rows.length - 1; i >= 0; i--) {
        const row = rows[i];
        const rowAmbassadeurId = String(row[1]);
        const rowStatut = String(row[9]);
        const rowDate = Utilities.formatDate(new Date(row[3]), Session.getScriptTimeZone(), 'yyyy-MM-dd');
        if (rowAmbassadeurId === ambassadeurId && rowStatut === 'En cours' && rowDate === today) {
          return jsonOut_({ status: 'ok', session: rowFromIndex_(headers, row) });
        }
      }
      return jsonOut_({ status: 'none' });
    }

    if (action === 'history') {
      const limit = Number(e.parameter.limit || 20);
      const items = rows.slice(-limit).map((r) => rowFromIndex_(headers, r));
      return jsonOut_({ status: 'ok', items });
    }

    return jsonOut_({ status: 'error', message: 'Action GET inconnue.' });
  } catch (err) {
    return jsonOut_({ status: 'error', message: String(err) });
  }
}

function rowFromIndex_(headers, row) {
  return {
    sessionId: row[0],
    ambassadeurId: row[1],
    ambassadeurNom: row[2],
    date: formatDateCell_(row[3]),
    heureDepart: row[4],
    quartier: row[5],
    creneauFinPrevu: row[6],
    heureRetour: row[7],
    nombreAbonnements: row[8],
    statut: row[9],
    notes: row[10],
  };
}

/* ============================================================
   POST — écriture (depart, retour)
   ============================================================ */
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const sheet = getSheet_();

    if (data.action === 'depart') {
      const sessionId = Utilities.getUuid();
      sheet.appendRow([
        sessionId,
        data.ambassadeurId || '',
        data.ambassadeurNom || '',
        data.date || '',
        data.heureDepart || '',
        data.quartier || '',
        data.creneauFinPrevu || '',
        '',            // HeureRetour — vide au départ
        '',            // NombreAbonnements — vide au départ
        'En cours',
        '',
      ]);
      return jsonOut_({ status: 'ok', sessionId });
    }

    if (data.action === 'retour') {
      const range = sheet.getDataRange();
      const values = range.getValues();
      for (let i = 1; i < values.length; i++) {
        if (values[i][0] === data.sessionId) {
          sheet.getRange(i + 1, 8).setValue(data.heureRetour || '');       // HeureRetour
          sheet.getRange(i + 1, 9).setValue(data.nombreAbonnements ?? ''); // NombreAbonnements
          sheet.getRange(i + 1, 10).setValue('Terminé');                  // Statut
          if (data.notes) sheet.getRange(i + 1, 11).setValue(data.notes); // Notes
          return jsonOut_({ status: 'ok' });
        }
      }
      return jsonOut_({ status: 'error', message: 'Session introuvable — départ non retrouvé.' });
    }

    return jsonOut_({ status: 'error', message: 'Action POST inconnue.' });
  } catch (err) {
    return jsonOut_({ status: 'error', message: String(err) });
  }
}
