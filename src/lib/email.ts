import nodemailer from 'nodemailer';

function getTransport() {
  const host = process.env.SMTP_HOST?.trim();
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  if (!host || !user || !pass) return null;

  return nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    auth: { user, pass },
  });
}

export async function sendOtpEmail(toEmail: string, code: string): Promise<{ delivered: boolean }> {
  const from = process.env.SMTP_FROM || 'RS MOTO LLP <no-reply@rsmoto.in>';
  const transport = getTransport();

  if (!transport) {
    console.log(`[RS MOTO LLP · EMAIL OTP] To: ${toEmail} | Code: ${code} (expires in 10 minutes)`);
    return { delivered: false };
  }

  await transport.sendMail({
    from,
    to: toEmail,
    subject: `${code} is your RS MOTO LLP verification code`,
    html: `
      <div style="background:#050505;color:#ffffff;font-family:Inter,Arial,sans-serif;padding:40px 24px;max-width:520px;margin:0 auto;border-radius:16px;border:1px solid #222;">
        <div style="font-size:12px;letter-spacing:0.22em;color:#E11D24;font-weight:700;text-transform:uppercase;">RS MOTO LLP · EV SPARE PARTS</div>
        <h1 style="font-size:26px;font-weight:700;margin:16px 0 8px;">Your Sign-In Code</h1>
        <p style="color:#a1a1aa;font-size:14px;line-height:1.6;margin:0 0 24px;">
          Use this one-time password to sign in to your RS MOTO LLP account. This code expires in <strong>10 minutes</strong>.
        </p>
        <div style="background:#111113;border:1px solid #2a2a2e;border-radius:12px;padding:20px;text-align:center;font-size:36px;font-weight:700;letter-spacing:0.3em;color:#ffffff;">
          ${code}
        </div>
        <p style="color:#71717a;font-size:12px;margin:24px 0 0;">
          If you did not request this code, you can safely ignore this email. Need help? Call +91 9582618173.
        </p>
      </div>
    `,
  });

  return { delivered: true };
}
