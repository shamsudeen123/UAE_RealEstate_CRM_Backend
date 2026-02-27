const nodemailer = require('nodemailer');

// ---------------------------------------------------------------------------
// Transporter — created lazily so server still boots without email config
// ---------------------------------------------------------------------------
let _transporter = null;

function getTransporter() {
  if (_transporter) return _transporter;

  if (!process.env.EMAIL_HOST || !process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    return null; // Email not configured — reminders will log but not send
  }

  _transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: Number(process.env.EMAIL_PORT) || 587,
    secure: process.env.EMAIL_SECURE === 'true',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  return _transporter;
}

// ---------------------------------------------------------------------------
// Base HTML wrapper
// ---------------------------------------------------------------------------
function wrapHtml(title, bodyHtml) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
  <style>
    body { font-family: Arial, sans-serif; background: #f4f6f8; margin: 0; padding: 0; }
    .container { max-width: 600px; margin: 32px auto; background: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.08); }
    .header { background: #1a2e4a; padding: 24px 32px; }
    .header h1 { color: #c9a227; margin: 0; font-size: 20px; letter-spacing: 0.5px; }
    .header p { color: #8fa8c8; margin: 4px 0 0; font-size: 13px; }
    .body { padding: 28px 32px; color: #2d3748; }
    .body h2 { font-size: 18px; color: #1a2e4a; margin: 0 0 16px; }
    .info-row { display: flex; justify-content: space-between; border-bottom: 1px solid #edf2f7; padding: 10px 0; font-size: 14px; }
    .info-row:last-child { border-bottom: none; }
    .label { color: #718096; font-weight: 600; }
    .value { color: #2d3748; text-align: right; }
    .badge { display: inline-block; padding: 3px 10px; border-radius: 9999px; font-size: 12px; font-weight: 600; }
    .badge-gold { background: #fef3c7; color: #92400e; }
    .badge-blue { background: #dbeafe; color: #1e40af; }
    .cta { margin: 24px 0 0; }
    .btn { display: inline-block; padding: 12px 24px; background: #c9a227; color: #1a2e4a; text-decoration: none; border-radius: 6px; font-weight: 700; font-size: 14px; }
    .footer { background: #f7f9fb; padding: 16px 32px; text-align: center; font-size: 12px; color: #a0aec0; border-top: 1px solid #edf2f7; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>UAE Real Estate CRM</h1>
      <p>Automated Reminder</p>
    </div>
    <div class="body">
      ${bodyHtml}
    </div>
    <div class="footer">
      &copy; ${new Date().getFullYear()} UAE Real Estate CRM &mdash; This is an automated notification. Do not reply to this email.
    </div>
  </div>
</body>
</html>`;
}

// ---------------------------------------------------------------------------
// Send helper
// ---------------------------------------------------------------------------
async function sendMail({ to, subject, html }) {
  const transporter = getTransporter();
  if (!transporter) {
    console.log(`[Email] Not configured — would have sent to ${to}: "${subject}"`);
    return false;
  }
  try {
    const from = process.env.EMAIL_FROM || `"UAE Real Estate CRM" <${process.env.EMAIL_USER}>`;
    await transporter.sendMail({ from, to, subject, html });
    console.log(`[Email] Sent to ${to}: "${subject}"`);
    return true;
  } catch (err) {
    console.error(`[Email] Failed to send to ${to}:`, err.message);
    return false;
  }
}

// ---------------------------------------------------------------------------
// Template: Viewing Confirmation (sent immediately on create / reschedule)
// ---------------------------------------------------------------------------
async function sendViewingConfirmation({ toEmail, agentEmail, clientName, propertyTitle, propertyAddress, scheduledAt, isReschedule = false }) {
  const dateStr = new Date(scheduledAt).toLocaleDateString('en-AE', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });
  const timeStr = new Date(scheduledAt).toLocaleTimeString('en-AE', {
    hour: '2-digit', minute: '2-digit', hour12: true,
  });

  const heading = isReschedule ? 'Viewing Rescheduled' : 'Viewing Confirmed';
  const intro = isReschedule
    ? 'A property viewing has been <strong>rescheduled</strong>. Please note the updated date and time below.'
    : 'A property viewing has been <strong>successfully scheduled</strong>. Details are below.';

  const bodyHtml = `
    <h2>${heading}</h2>
    <p style="color:#4a5568; font-size:14px; margin-bottom:20px;">${intro}</p>
    <div>
      <div class="info-row"><span class="label">Client: </span><span class="value">${clientName || '—'}</span></div>
      <div class="info-row"><span class="label">Property: </span><span class="value">${propertyTitle || '—'}</span></div>
      ${propertyAddress ? `<div class="info-row"><span class="label">Location: </span><span class="value">${propertyAddress}</span></div>` : ''}
      <div class="info-row"><span class="label">Date: </span><span class="value">${dateStr}</span></div>
      <div class="info-row"><span class="label">Time: </span><span class="value"><span class="badge badge-gold">${timeStr}</span></span></div>
    </div>
    <div class="cta">
      <p style="font-size:13px; color:#718096; margin-top:16px;">You will receive another reminder the day before the viewing.</p>
    </div>
  `;

  const html = wrapHtml(heading, bodyHtml);
  const subject = `${heading}: ${propertyTitle} — ${dateStr} at ${timeStr}`;

  // Always include the configured EMAIL_USER (main admin inbox) as well
  const adminEmail = process.env.EMAIL_USER || null;
  const recipients = [toEmail, agentEmail, adminEmail].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i);
  for (const email of recipients) {
    await sendMail({ to: email, subject, html });
  }
}

// ---------------------------------------------------------------------------
// Template: Viewing Reminder
// ---------------------------------------------------------------------------
async function sendViewingReminder({ toEmail, agentEmail, clientName, propertyTitle, propertyAddress, scheduledAt }) {
  const dateStr = new Date(scheduledAt).toLocaleDateString('en-AE', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });
  const timeStr = new Date(scheduledAt).toLocaleTimeString('en-AE', {
    hour: '2-digit', minute: '2-digit', hour12: true,
  });

  const bodyHtml = `
    <h2>Property Viewing Tomorrow</h2>
    <p style="color:#4a5568; font-size:14px; margin-bottom:20px;">
      This is a reminder that a property viewing is scheduled for <strong>tomorrow</strong>.
    </p>
    <div>
      <div class="info-row"><span class="label">Client</span><span class="value">${clientName || '—'}</span></div>
      <div class="info-row"><span class="label">Property</span><span class="value">${propertyTitle || '—'}</span></div>
      ${propertyAddress ? `<div class="info-row"><span class="label">Address</span><span class="value">${propertyAddress}</span></div>` : ''}
      <div class="info-row"><span class="label">Date</span><span class="value">${dateStr}</span></div>
      <div class="info-row"><span class="label">Time</span><span class="value"><span class="badge badge-gold">${timeStr}</span></span></div>
    </div>
    <div class="cta">
      <p style="font-size:13px; color:#718096;">Please ensure all required documents and access arrangements are confirmed in advance.</p>
    </div>
  `;

  const html = wrapHtml('Viewing Reminder', bodyHtml);
  const subject = `Viewing Reminder: ${propertyTitle} — ${dateStr}`;

  const adminEmail = process.env.EMAIL_USER || null;
  const recipients = [toEmail, agentEmail, adminEmail].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i);
  for (const email of recipients) {
    await sendMail({ to: email, subject, html });
  }
}

// ---------------------------------------------------------------------------
// Template: Lead Follow-Up Reminder
// ---------------------------------------------------------------------------
async function sendLeadFollowUpReminder({ toEmail, agentName, clientName, leadStatus, notes, followUpDate, propertyTitle }) {
  const dateStr = new Date(followUpDate).toLocaleDateString('en-AE', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });

  const bodyHtml = `
    <h2>Lead Follow-Up Due Today</h2>
    <p style="color:#4a5568; font-size:14px; margin-bottom:20px;">
      You have a scheduled follow-up for today, ${dateStr}.
    </p>
    <div>
      <div class="info-row"><span class="label">Client</span><span class="value">${clientName || '—'}</span></div>
      ${propertyTitle ? `<div class="info-row"><span class="label">Property</span><span class="value">${propertyTitle}</span></div>` : ''}
      <div class="info-row">
        <span class="label">Lead Status</span>
        <span class="value"><span class="badge badge-blue">${(leadStatus || 'new').toUpperCase()}</span></span>
      </div>
      ${notes ? `<div class="info-row"><span class="label">Notes</span><span class="value" style="max-width:300px">${notes}</span></div>` : ''}
      <div class="info-row"><span class="label">Follow-Up Date</span><span class="value">${dateStr}</span></div>
    </div>
    <div class="cta">
      <p style="font-size:13px; color:#718096;">Log into the CRM to update the lead status after your follow-up.</p>
    </div>
  `;

  const html = wrapHtml('Lead Follow-Up Reminder', bodyHtml);
  const subject = `Follow-Up Due: ${clientName} — ${dateStr}`;

  await sendMail({ to: toEmail, subject, html });
}

module.exports = { sendViewingConfirmation, sendViewingReminder, sendLeadFollowUpReminder, sendMail };
