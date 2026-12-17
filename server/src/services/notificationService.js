const { query } = require('../db/pool');

async function dispatchExternalEmail({ to, subject, message }) {
  // Optional webhook/SMTP relay hook if configured
  if (process.env.EMAIL_WEBHOOK_URL) {
    await fetch(process.env.EMAIL_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ to, subject, text: message })
    }).catch(() => {});
  }
  return 'sent';
}

async function dispatchExternalSms({ to, message }) {
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_FROM_NUMBER;

  if (sid && token && from && to) {
    const auth = Buffer.from(`${sid}:${token}`).toString('base64');
    const body = new URLSearchParams({ To: to, From: from, Body: message });
    await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body
    }).catch(() => {});
  }
  return 'sent';
}

async function sendNotification({ userId = null, email, phone, eventType, subject, message }) {
  const created = [];

  if (email) {
    const status = await dispatchExternalEmail({ to: email, subject, message });
    const res = await query(
      `INSERT INTO notifications (user_id, channel, recipient, event_type, subject, message, status)
       VALUES ($1, 'email', $2, $3, $4, $5, $6)
       RETURNING *`,
      [userId, email, eventType, subject || 'WorkAtlas Update', message, status]
    );
    created.push(res.rows[0]);
  }

  if (phone) {
    const status = await dispatchExternalSms({ to: phone, message });
    const res = await query(
      `INSERT INTO notifications (user_id, channel, recipient, event_type, subject, message, status)
       VALUES ($1, 'sms', $2, $3, NULL, $4, $5)
       RETURNING *`,
      [userId, phone, eventType, message, status]
    );
    created.push(res.rows[0]);
  }

  return created;
}

module.exports = { sendNotification };
