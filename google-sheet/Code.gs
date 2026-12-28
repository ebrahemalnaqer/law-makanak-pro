/**
 * @OnlyCurrentDoc
 * بيستقبل بيانات الموقع ويكتبها في الشيت ده بس.
 */
const PEOPLE = 'الناس', ANSWERS = 'الإجابات', SITE = 'ملف الموقع', IDEAS = 'اقتراحات';
const LABELS = {
  role: { ent: 'إنتربرينور', bd: 'بيزنس ديفلوبر', owner: 'بيزنس أونر' },
  stage: { idea: 'لسه فكرة', start: 'في البداية', grow: 'شغال وبكبر' },
  field: { shop: 'محل أو تجارة', online: 'بيع أونلاين', food: 'أكل ومطاعم', service: 'خدمات', tech: 'برامج وتطبيقات', factory: 'تصنيع وورش' },
  level: { beg: 'مبتدئ', mid: 'متوسط', pro: 'محترف' },
  cat: { sales: 'المبيعات', marketing: 'التسويق', pricing: 'التسعير', money: 'الفلوس والسيولة', team: 'الفريق', partners: 'الشركاء والموردين', idea: 'الفكرة والمنتج' }
};

// بيفتح الموقع. الصفحة محفوظة مضغوطة في ورقة "ملف الموقع" (بيعملها build.js).
function doGet() {
  const sh = sheet(SITE);
  const packed = sh.getRange(1, 1, sh.getLastRow(), 1).getValues().map(r => String(r[0]).slice(2)).join('');
  const html = Utilities.ungzip(Utilities.newBlob(Utilities.base64Decode(packed), 'application/x-gzip')).getDataAsString('UTF-8');
  return HtmlService.createHtmlOutput(html).setTitle('لو مكانك | مشاكل بيزنس حقيقية').addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const d = JSON.parse(e.postData.contents);
    if (!/^[a-f0-9]{32}$/.test(d.id)) return reply({ ok: false });
    lock.waitLock(20000);
    if (d.forget === true) { forget(d.id); return reply({ ok: true }); }
    if (d.suggest === true) return reply({ ok: saveIdea(d) });
    if (d.consent !== true) return reply({ ok: false });
    savePerson(d);
    saveAnswers(d);
    return reply({ ok: true });
  } catch (err) {
    console.error(err);
    return reply({ ok: false });
  } finally {
    lock.releaseLock();
  }
}

// مشكلة اقترحها زائر. من غير اسم ومن غير الرقم بتاع حسابه.
function saveIdea(d) {
  const sh = sheet(IDEAS), t = String(d.text || '').trim();
  if (t.length < 10 || sh.getLastRow() > 3000) return false;
  put(sh, sh.getLastRow() + 1, [new Date(), text(t, 600), label('role', d.role)]);
  return true;
}

function savePerson(d) {
  const sh = sheet(PEOPLE), now = new Date(), at = rowsById(sh, d.id)[0];
  const first = at ? sh.getRange(at, 2).getValue() : now;
  const pain = (Array.isArray(d.pain) ? d.pain : []).slice(0, 2).map(k => LABELS.cat[k]).filter(Boolean).join('، ');
  const row = [d.id, first, now, text(d.name, 30), label('role', d.role), label('stage', d.stage), label('field', d.field), pain,
    count(d.done), count(d.right), count(d.asked), count(d.lessons), count(d.exams), label('level', d.level), count(d.pro)];
  put(sh, at || sh.getLastRow() + 1, row);
}

function saveAnswers(d) {
  const sh = sheet(ANSWERS), mine = {};
  rowsById(sh, d.id).forEach(r => { mine[sh.getRange(r, 2).getValue()] = r; });
  (Array.isArray(d.answers) ? d.answers : []).slice(0, 150).forEach(a => {
    if (!/^[a-z0-9-]{1,40}$/.test(a.case)) return;
    const row = [d.id, a.case, new Date(), text(d.name, 30), label('cat', a.cat), text(a.title, 200), yes(a.cause), text(a.pick, 300), yes(a.twist)];
    const at = mine[a.case] || sh.getLastRow() + 1;
    put(sh, at, row);
    mine[a.case] = at;
  });
}

function put(sh, at, row) {
  if (at > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), 500);
  sh.getRange(at, 1, 1, row.length).setValues([row]);
}

function forget(id) {
  [PEOPLE, ANSWERS].forEach(name => {
    const sh = sheet(name);
    rowsById(sh, id).reverse().forEach(r => sh.deleteRow(r));
  });
}

function rowsById(sh, id) {
  const n = sh.getLastRow() - 1;
  if (n < 1) return [];
  return sh.getRange(2, 1, n, 1).getValues().flatMap((r, i) => r[0] === id ? [i + 2] : []);
}

const sheet = name => SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
const label = (group, key) => LABELS[group][key] || '';
const count = n => Math.min(Math.max(parseInt(n, 10) || 0, 0), 1000);
const yes = v => v === true ? 'صح' : v === false ? 'غلط' : '';
// علامة ' بتخلي جوجل يعامل اللي الزائر كتبه كنص، مش معادلة.
const text = (v, max) => { const t = String(v == null ? '' : v).slice(0, max); return t && "'" + t; };
const reply = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
