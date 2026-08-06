const { Resend } = require('resend');

/* ── client ────────────────────────────────────────────────── */
/* Railway (and most PaaS hosts) block outbound SMTP (25/465/587) to
   prevent spam abuse, so raw nodemailer+Gmail hangs forever with no
   error. Resend sends over HTTPS instead, which isn't blocked. */

let _resend = null;
function getResend() {
  const key = process.env.RESEND_API_KEY;
  if (!key) return null;
  if (!_resend) _resend = new Resend(key);
  return _resend;
}

const FROM = process.env.EMAIL_FROM || 'Quickie <onboarding@resend.dev>';

/* ── shared styles ─────────────────────────────────────────── */

const BASE = `
  font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
  background: #0B1020;
  color: #ffffff;
  margin: 0; padding: 0;
`;

function wrap(body) {
  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#0B1020;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0B1020;padding:40px 16px;">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#111827;border-radius:20px;overflow:hidden;border:1px solid rgba(255,255,255,0.08);">

        <!-- header -->
        <tr>
          <td style="background:linear-gradient(135deg,#1a0a2e,#0B1020);padding:36px 40px 28px;text-align:center;border-bottom:1px solid rgba(255,255,255,0.06);">
            <div style="font-size:28px;font-weight:900;color:#EC4899;letter-spacing:-1px;">⚡ Quickie</div>
            <div style="color:rgba(255,255,255,0.35);font-size:12px;margin-top:4px;letter-spacing:2px;text-transform:uppercase;">Dexter Park · Boston</div>
          </td>
        </tr>

        <!-- body -->
        <tr><td style="padding:36px 40px;">${body}</td></tr>

        <!-- footer -->
        <tr>
          <td style="background:#0d1117;padding:20px 40px;text-align:center;border-top:1px solid rgba(255,255,255,0.06);">
            <p style="color:rgba(255,255,255,0.25);font-size:11px;margin:0;">
              © ${new Date().getFullYear()} Quickie · Boston, MA · You're receiving this because you joined our waitlist.
            </p>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body></html>`;
}

/* ── template: waitlist signup ─────────────────────────────── */

function signupHtml(email) {
  return wrap(`
    <p style="color:#EC4899;font-size:11px;font-weight:700;letter-spacing:3px;text-transform:uppercase;margin:0 0 14px;">You're in 🎉</p>
    <h1 style="color:#ffffff;font-size:32px;font-weight:900;letter-spacing:-1px;margin:0 0 16px;line-height:1.1;">
      Welcome to the<br>Quickie waitlist.
    </h1>
    <p style="color:rgba(255,255,255,0.55);font-size:15px;line-height:1.6;margin:0 0 28px;">
      Hey! You just secured your spot for Quickie — hyperlocal grocery delivery for Dexter Park residents. We're launching soon and you'll be the first to know.
    </p>

    <!-- points pill -->
    <div style="background:linear-gradient(135deg,#EC4899,#9333EA);border-radius:16px;padding:24px;text-align:center;margin:0 0 28px;">
      <div style="color:rgba(255,255,255,0.7);font-size:11px;font-weight:700;letter-spacing:3px;text-transform:uppercase;margin-bottom:8px;">Your launch reward</div>
      <div style="color:#ffffff;font-size:56px;font-weight:900;line-height:1;margin-bottom:4px;">50</div>
      <div style="color:rgba(255,255,255,0.85);font-size:18px;font-weight:700;">Points</div>
      <div style="color:rgba(255,255,255,0.5);font-size:12px;margin-top:6px;">Redeemable on your first order</div>
    </div>

    <!-- what's next -->
    <div style="margin:0 0 28px;">
      <p style="color:rgba(255,255,255,0.35);font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;margin:0 0 16px;">What happens next</p>
      ${[
        ['📧', "We'll email you when we launch", "We're working fast — keep an eye on your inbox"],
        ['⚡', 'Under 10-min delivery', 'From building store to your door, faster than a pizza'],
        ['💰', 'Zero markups', 'Store prices + flat $2 delivery fee, nothing hidden'],
      ].map(([icon, title, sub]) => `
        <div style="display:flex;align-items:flex-start;gap:14px;margin-bottom:16px;">
          <div style="width:40px;height:40px;background:rgba(236,72,153,0.1);border:1px solid rgba(236,72,153,0.2);border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0;text-align:center;line-height:40px;">${icon}</div>
          <div>
            <div style="color:#ffffff;font-size:14px;font-weight:700;margin-bottom:2px;">${title}</div>
            <div style="color:rgba(255,255,255,0.4);font-size:12px;line-height:1.5;">${sub}</div>
          </div>
        </div>
      `).join('')}
    </div>

  `);
}

/* ── template: demo / checkout complete ────────────────────── */

function checkoutHtml(email, items = [], total = 0) {
  const itemRows = items.length > 0
    ? items.map(i => `
        <tr>
          <td style="padding:8px 0;color:rgba(255,255,255,0.7);font-size:14px;border-bottom:1px solid rgba(255,255,255,0.05);">
            ${i.emoji || ''} ${i.name} <span style="color:rgba(255,255,255,0.35);">×${i.qty}</span>
          </td>
          <td style="padding:8px 0;color:#ffffff;font-size:14px;font-weight:700;text-align:right;border-bottom:1px solid rgba(255,255,255,0.05);">
            $${(Number(i.price) * i.qty).toFixed(2)}
          </td>
        </tr>
      `).join('')
    : '';

  return wrap(`
    <p style="color:#EC4899;font-size:11px;font-weight:700;letter-spacing:3px;text-transform:uppercase;margin:0 0 14px;">Thank you 🛒</p>
    <h1 style="color:#ffffff;font-size:32px;font-weight:900;letter-spacing:-1px;margin:0 0 16px;line-height:1.1;">
      Your demo order<br>is confirmed.
    </h1>
    <p style="color:rgba(255,255,255,0.55);font-size:15px;line-height:1.6;margin:0 0 28px;">
      Thanks for trying Quickie! You've just experienced how fast your groceries could arrive. We're working to make this real for every Dexter Park resident — and you're helping us get there.
    </p>

    ${itemRows ? `
    <!-- order items -->
    <div style="background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:16px;padding:20px 24px;margin:0 0 24px;">
      <p style="color:rgba(255,255,255,0.35);font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;margin:0 0 14px;">Your demo cart</p>
      <table width="100%" cellpadding="0" cellspacing="0">
        ${itemRows}
        <tr>
          <td style="padding:12px 0 0;color:rgba(255,255,255,0.4);font-size:13px;">Delivery fee</td>
          <td style="padding:12px 0 0;color:rgba(255,255,255,0.4);font-size:13px;text-align:right;">$2.00</td>
        </tr>
        <tr>
          <td style="padding:6px 0 0;color:#ffffff;font-size:15px;font-weight:900;">Total</td>
          <td style="padding:6px 0 0;color:#EC4899;font-size:15px;font-weight:900;text-align:right;">$${(Number(total)).toFixed(2)}</td>
        </tr>
      </table>
    </div>
    ` : ''}

    <!-- points pill -->
    <div style="background:linear-gradient(135deg,#EC4899,#9333EA);border-radius:16px;padding:24px;text-align:center;margin:0 0 28px;">
      <div style="color:rgba(255,255,255,0.7);font-size:11px;font-weight:700;letter-spacing:3px;text-transform:uppercase;margin-bottom:8px;">Points reserved for you</div>
      <div style="color:#ffffff;font-size:56px;font-weight:900;line-height:1;margin-bottom:4px;">50</div>
      <div style="color:rgba(255,255,255,0.85);font-size:18px;font-weight:700;">Points</div>
      <div style="color:rgba(255,255,255,0.5);font-size:12px;margin-top:6px;">Auto-applied to your first real order</div>
    </div>

    <!-- what's next -->
    <div style="margin:0 0 28px;">
      <p style="color:rgba(255,255,255,0.35);font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;margin:0 0 16px;">We'll see you when we're live</p>
      ${[
        ['🚀', "We're launching soon"],
        ['📬', "Watch your inbox"],
        ['⚡', "Your cart, ready to go"],
      ].map(([icon, title, sub]) => `
        <div style="display:flex;align-items:flex-start;gap:14px;margin-bottom:16px;">
          <div style="width:40px;height:40px;background:rgba(236,72,153,0.1);border:1px solid rgba(236,72,153,0.2);border-radius:12px;font-size:18px;text-align:center;line-height:40px;flex-shrink:0;">${icon}</div>
          <div>
            <div style="color:#ffffff;font-size:14px;font-weight:700;margin-bottom:2px;">${title}</div>
            <div style="color:rgba(255,255,255,0.4);font-size:12px;line-height:1.5;">${sub}</div>
          </div>
        </div>
      `).join('')}
    </div>

  `);
}

/* ── exported send functions ───────────────────────────────── */

async function sendWaitlistEmail(email) {
  const resend = getResend();
  if (!resend) {
    console.log('📭 [mailer] RESEND_API_KEY not set — skipping waitlist email');
    return;
  }
  try {
    const { error } = await resend.emails.send({
      from: FROM,
      to: email,
      subject: "You're on the Quickie waitlist 🎉",
      html: signupHtml(email),
    });
    if (error) throw new Error(error.message || JSON.stringify(error));
    console.log(`✉️  [mailer] waitlist email sent → ${email}`);
  } catch (err) {
    console.error(`[mailer] failed to send waitlist email to ${email}:`, err.message);
  }
}

async function sendCheckoutEmail(email, items = [], total = 0) {
  const resend = getResend();
  if (!resend) {
    console.log('📭 [mailer] RESEND_API_KEY not set — skipping checkout email');
    return;
  }
  try {
    const { error } = await resend.emails.send({
      from: FROM,
      to: email,
      subject: 'Thanks for trying Quickie — your points are saved 🛒',
      html: checkoutHtml(email, items, total),
    });
    if (error) throw new Error(error.message || JSON.stringify(error));
    console.log(`✉️  [mailer] checkout email sent → ${email}`);
  } catch (err) {
    console.error(`[mailer] failed to send checkout email to ${email}:`, err.message);
  }
}

module.exports = { sendWaitlistEmail, sendCheckoutEmail };
