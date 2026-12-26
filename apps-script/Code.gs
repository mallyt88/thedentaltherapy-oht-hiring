/**
 * Google Apps Script backend for the OHT application form.
 * Standalone script (not attached to any spreadsheet or Drive file) -
 * create it directly at script.google.com, then deploy it as a Web App
 * (see README.md for the exact steps).
 *
 * Each submission is emailed straight to NOTIFY_EMAIL, with the CV
 * attached to the email. Nothing is written to Sheets or saved to Drive.
 */

var NOTIFY_EMAIL = 'careers@dentaltherapy.sg';

function doPost(e) {
  var p = e.parameter;

  // Honeypot: real visitors never fill this in. Silently drop anything that does.
  if (p['hp-field']) {
    return jsonResponse_({ ok: true });
  }

  var attachments = [];
  if (e.files && e.files['cv']) {
    attachments.push(e.files['cv']);
  }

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
      'CV: ' + (attachments.length ? 'attached to this email' : '(not attached)'),
      '',
      'Came from: ' + ([p['utm_source'], p['utm_medium'], p['utm_campaign']].filter(String).join(' / ') || 'direct'),
    ].join('\n'),
    attachments: attachments,
  });

  return jsonResponse_({ ok: true });
}

function jsonResponse_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
