/**
 * Google Apps Script backend for the OHT application form.
 * Paste this into Extensions > Apps Script on the applications spreadsheet,
 * then deploy it as a Web App (see README.md for the exact steps).
 */

var NOTIFY_EMAIL = 'careers@dentaltherapy.sg';
var CV_FOLDER_NAME = 'OHT Application CVs';

function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var p = e.parameter;

  // Honeypot: real visitors never fill this in. Silently drop anything that does.
  if (p['hp-field']) {
    return jsonResponse_({ ok: true });
  }

  var cvLink = '';
  if (e.files && e.files['cv']) {
    var folder = getOrCreateCvFolder_();
    var saved = folder.createFile(e.files['cv']);
    saved.setName((p['full_name'] || 'Unnamed') + ' - ' + saved.getName());
    cvLink = saved.getUrl();
  }

  var row = [
    new Date(),
    p['full_name'] || '',
    p['mobile'] || '',
    p['email'] || '',
    p['qualification'] || '',
    p['sdc_register'] || '',
    p['spoken_chinese'] || '',
    p['years_practising'] || '',
    p['workplace_type'] || '',
    p['why_founding'] || '',
    cvLink,
    p['utm_source'] || '',
    p['utm_medium'] || '',
    p['utm_campaign'] || '',
  ];
  sheet.appendRow(row);

  MailApp.sendEmail({
    to: NOTIFY_EMAIL,
    subject: 'New OHT application: ' + (p['full_name'] || 'Unnamed'),
    body: [
      'A new application came in.',
      '',
      'Name: ' + (p['full_name'] || ''),
      'Mobile: ' + (p['mobile'] || ''),
      'Email: ' + (p['email'] || ''),
      'Qualification: ' + (p['qualification'] || ''),
      'SDC register: ' + (p['sdc_register'] || ''),
      'Spoken Chinese: ' + (p['spoken_chinese'] || ''),
      'Years practising: ' + (p['years_practising'] || ''),
      'Workplace type: ' + (p['workplace_type'] || ''),
      'Why a founding role: ' + (p['why_founding'] || ''),
      'CV: ' + (cvLink || '(not attached)'),
      '',
      'Came from: ' + [p['utm_source'], p['utm_medium'], p['utm_campaign']].filter(String).join(' / ') || 'direct',
      '',
      'Full record: ' + SpreadsheetApp.getActiveSpreadsheet().getUrl(),
    ].join('\n'),
  });

  return jsonResponse_({ ok: true });
}

function getOrCreateCvFolder_() {
  var parents = DriveApp.getFileById(SpreadsheetApp.getActiveSpreadsheet().getId()).getParents();
  var parentFolder = parents.hasNext() ? parents.next() : DriveApp.getRootFolder();
  var existing = parentFolder.getFoldersByName(CV_FOLDER_NAME);
  return existing.hasNext() ? existing.next() : parentFolder.createFolder(CV_FOLDER_NAME);
}

function jsonResponse_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
