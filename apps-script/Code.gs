/**
 * RSVP back end for the Tanay & Maitree itinerary website.
 *
 * Paste this into the guest list sheet: Extensions > Apps Script.
 * Then Deploy > New deployment > Web app, with
 *   Execute as: Me
 *   Who has access: Anyone
 * and copy the web app URL into RSVP_URL in the website's index.html.
 *
 * The website can only:
 *   - list the display names (and their IDs), so guests can find themselves
 *   - read one household's seats and current reply
 *   - save one household's reply (count, events and phone)
 * It never sends phone numbers back to the browser.
 */

const SHEET_NAME = 'Guests';
const COL = { id: 1, name: 2, seats: 3, response: 4, attending: 5, events: 6, phone: 7, when: 8, updates: 9 };
const EVENT_CHOICES = ['All events', 'Pithi & Sangeet', 'Wedding'];
const LAST_COL = 9;

function doGet(e) {
  const action = (e && e.parameter && e.parameter.action) || 'list';
  try {
    if (action === 'list') return json({ ok: true, guests: listGuests_() });
    if (action === 'get') return json(getGuest_(String(e.parameter.id || '')));
    return json({ ok: false, error: 'Unknown request.' });
  } catch (err) {
    return json({ ok: false, error: 'Something went wrong. Please try again.' });
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    const data = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    return json(saveReply_(data));
  } catch (err) {
    return json({ ok: false, error: 'Your reply could not be saved. Please try again.' });
  } finally {
    try { lock.releaseLock(); } catch (_) {}
  }
}

/* ---------- helpers ---------- */

function sheet_() {
  const sh = SpreadsheetApp.getActive().getSheetByName(SHEET_NAME);
  if (!sh) throw new Error('Missing Guests tab');
  return sh;
}

function rows_() {
  const sh = sheet_();
  const last = sh.getLastRow();
  if (last < 2) return { sh: sh, values: [] };
  return { sh: sh, values: sh.getRange(2, 1, last - 1, LAST_COL).getValues() };
}

/** Gives every named row a short random ID the first time it is listed. */
function listGuests_() {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const r = rows_();
    const out = [];
    r.values.forEach(function (row, i) {
      const name = String(row[COL.name - 1]).trim();
      if (!name) return;
      let id = String(row[COL.id - 1]).trim();
      if (!id) {
        id = Utilities.getUuid().replace(/-/g, '').slice(0, 10);
        r.sh.getRange(i + 2, COL.id).setNumberFormat('@').setValue(id);
      }
      out.push({ id: id, name: name });
    });
    out.sort(function (a, b) { return a.name.localeCompare(b.name); });
    return out;
  } finally {
    lock.releaseLock();
  }
}

function findRow_(id) {
  if (!id) return null;
  const r = rows_();
  for (let i = 0; i < r.values.length; i++) {
    if (String(r.values[i][COL.id - 1]).trim() === id) return { sh: r.sh, rowNum: i + 2, row: r.values[i] };
  }
  return null;
}

function getGuest_(id) {
  const f = findRow_(id);
  if (!f) return { ok: false, error: 'We could not find that name. Please pick it again from the list.' };
  const row = f.row;
  const when = row[COL.when - 1];
  return {
    ok: true,
    id: id,
    name: String(row[COL.name - 1]),
    seats: Math.max(1, parseInt(row[COL.seats - 1], 10) || 1),
    response: String(row[COL.response - 1] || ''),
    attending: row[COL.attending - 1] === '' ? null : Number(row[COL.attending - 1]),
    events: String(row[COL.events - 1] || ''),
    respondedOn: when instanceof Date
      ? Utilities.formatDate(when, 'Asia/Kolkata', 'd MMM yyyy')
      : ''
  };
}

function saveReply_(data) {
  const id = String(data.id || '').trim();
  const f = findRow_(id);
  if (!f) return { ok: false, error: 'We could not find that name. Please pick it again from the list.' };

  const seats = Math.max(1, parseInt(f.row[COL.seats - 1], 10) || 1);
  const count = parseInt(data.count, 10);
  if (isNaN(count) || count < 0 || count > seats) {
    return { ok: false, error: 'Please choose between 0 and ' + seats + ' guests.' };
  }

  let events = String(data.events || '').trim();
  if (events === 'Haldi & Sangeet') events = 'Pithi & Sangeet'; // older wording from the website
  if (count > 0 && EVENT_CHOICES.indexOf(events) === -1) {
    return { ok: false, error: 'Please choose which celebrations you will attend.' };
  }
  if (count === 0) events = '';

  const digits = String(data.phone || '').replace(/[^\d+]/g, '');
  const bare = digits.replace(/\D/g, '');
  if (bare.length < 10 || bare.length > 15) {
    return { ok: false, error: 'Please enter a valid phone number, with the country code if outside India.' };
  }

  const sh = f.sh, r = f.rowNum;
  const hadReply = String(f.row[COL.response - 1] || '') !== '';
  const updates = (parseInt(f.row[COL.updates - 1], 10) || 0) + (hadReply ? 1 : 0);

  sh.getRange(r, COL.phone).setNumberFormat('@');
  sh.getRange(r, COL.response, 1, 6).setValues([[
    count > 0 ? 'Attending' : 'Not attending',
    count,
    events,
    digits,
    new Date(),
    updates
  ]]);

  return { ok: true, name: String(f.row[COL.name - 1]), count: count, events: events, updated: hadReply };
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
