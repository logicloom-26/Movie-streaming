import nodemailer from 'nodemailer';

export interface SuggestionEmailPayload {
  title: string;
  type: string;
  language?: string;
  description: string;
  userEmail?: string;
  userName?: string;
  submittedAt?: Date;
}

export async function sendSuggestionEmail(payload: SuggestionEmailPayload): Promise<{
  sent: boolean;
  messageId?: string;
  error?: string;
}> {
  const adminEmail = process.env.ADMIN_EMAIL || process.env.GMAIL_USER || 'mayekarsahil598@gmail.com';
  const gmailUser = process.env.GMAIL_USER || 'mayekarsahil598@gmail.com';
  const gmailPass = (process.env.GMAIL_APP_PASSWORD || process.env.GMAIL_PASS || '').replace(/\s+/g, '').trim();

  if (!gmailPass) {
    console.warn(
      '⚠️ [Mailer] GMAIL_APP_PASSWORD is not set in .env.local. The suggestion has been stored in MongoDB, but email was not sent. Add GMAIL_APP_PASSWORD to .env.local to enable direct Gmail delivery.'
    );
    return {
      sent: false,
      error: 'GMAIL_APP_PASSWORD not set in .env.local',
    };
  }

  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: gmailUser,
        pass: gmailPass,
      },
    });

    const submissionDate = (payload.submittedAt || new Date()).toLocaleString('en-US', {
      dateStyle: 'full',
      timeStyle: 'short',
    });

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0c0a09; color: #f5f5f5; margin: 0; padding: 24px; }
            .card { max-width: 600px; margin: 0 auto; background-color: #171717; border: 1px solid #262626; border-radius: 16px; overflow: hidden; box-shadow: 0 10px 25px rgba(0,0,0,0.5); }
            .header { background: linear-gradient(135deg, #dc2626 0%, #991b1b 100%); padding: 24px; text-align: center; }
            .header h1 { margin: 0; color: #ffffff; font-size: 22px; font-weight: 800; letter-spacing: -0.5px; }
            .header p { margin: 6px 0 0 0; color: #fecaca; font-size: 13px; }
            .content { padding: 28px; }
            .field-group { margin-bottom: 20px; }
            .label { font-size: 11px; text-transform: uppercase; letter-spacing: 1px; color: #a3a3a3; font-weight: 700; margin-bottom: 6px; }
            .value { font-size: 16px; color: #ffffff; font-weight: 600; }
            .description-box { background-color: #262626; border-left: 4px solid #dc2626; padding: 14px 16px; border-radius: 8px; color: #e5e5e5; font-size: 14px; line-height: 1.6; white-space: pre-wrap; }
            .meta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; padding: 16px; background-color: #0a0a0a; border-radius: 12px; margin-top: 24px; }
            .footer { padding: 20px; text-align: center; font-size: 12px; color: #737373; border-top: 1px solid #262626; }
            .badge { display: inline-block; padding: 4px 10px; border-radius: 6px; background-color: #dc2626; color: #fff; font-size: 12px; font-weight: 700; text-transform: uppercase; }
          </style>
        </head>
        <body>
          <div class="card">
            <div class="header">
              <h1>🎬 New Movie / Series Request</h1>
              <p>StreamVerse User Suggestion Notification</p>
            </div>
            <div class="content">
              <div class="field-group">
                <div class="label">Requested Title</div>
                <div class="value" style="font-size: 20px; color: #ffffff;">${payload.title}</div>
              </div>

              <div style="display: flex; gap: 12px; margin-bottom: 20px;">
                <div class="badge">${payload.type || 'Movie'}</div>
                ${payload.language ? `<div class="badge" style="background-color: #3b82f6;">${payload.language}</div>` : ''}
              </div>

              <div class="field-group">
                <div class="label">User's Description & Details</div>
                <div class="description-box">${payload.description || 'No additional details provided.'}</div>
              </div>

              <div class="meta-grid">
                <div>
                  <div class="label">Submitted By</div>
                  <div class="value" style="font-size: 14px;">${payload.userName || 'Anonymous Guest'}</div>
                  <div style="font-size: 12px; color: #a3a3a3;">${payload.userEmail || 'No email provided'}</div>
                </div>
                <div>
                  <div class="label">Date & Time</div>
                  <div class="value" style="font-size: 13px; color: #a3a3a3;">${submissionDate}</div>
                </div>
              </div>
            </div>
            <div class="footer">
              This request was sent from your StreamVerse website suggestion box and saved to your MongoDB database.
            </div>
          </div>
        </body>
      </html>
    `;

    const info = await transporter.sendMail({
      from: `"StreamVerse Requests" <${gmailUser}>`,
      to: adminEmail,
      subject: `🎬 [Movie Request] ${payload.title} (${payload.type})`,
      text: `New Movie Request: ${payload.title}\nType: ${payload.type}\nAudio: ${payload.language || 'Any'}\nDescription: ${payload.description}\nFrom: ${payload.userName || 'Guest'} (${payload.userEmail || 'N/A'})`,
      html,
    });

    console.log(`✅ [Mailer] Suggestion email successfully sent to ${adminEmail}! MessageId: ${info.messageId}`);
    return { sent: true, messageId: info.messageId };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    console.error('❌ [Mailer] Failed to send email via Gmail SMTP:', errorMsg);
    return { sent: false, error: errorMsg };
  }
}
