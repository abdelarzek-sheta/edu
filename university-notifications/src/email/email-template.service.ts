import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

// ─────────────────────────────────────────────────────────────────────────────
//  Base layout wrapper — shared by all templates
// ─────────────────────────────────────────────────────────────────────────────
function layout(content: string, config: { primaryColor: string; logoUrl: string; appName: string }): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta http-equiv="X-UA-Compatible" content="IE=edge" />
  <title>${config.appName}</title>
  <!--[if mso]><noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript><![endif]-->
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background: #f4f6f9; color: #1a1a2e; }
    .wrapper { max-width: 600px; margin: 0 auto; padding: 24px 16px; }
    .card { background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 2px 12px rgba(0,0,0,0.08); }
    .header { background: ${config.primaryColor}; padding: 32px 40px; text-align: center; }
    .header img { height: 48px; }
    .header h1 { color: #ffffff; font-size: 22px; font-weight: 700; margin-top: 16px; }
    .body { padding: 40px; }
    .greeting { font-size: 16px; font-weight: 600; margin-bottom: 12px; }
    .text { font-size: 15px; line-height: 1.7; color: #444; margin-bottom: 16px; }
    .highlight-box { background: #f0f4ff; border-left: 4px solid ${config.primaryColor}; border-radius: 6px; padding: 16px 20px; margin: 20px 0; }
    .highlight-box .label { font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px; color: #888; margin-bottom: 4px; }
    .highlight-box .value { font-size: 16px; font-weight: 700; color: #1a1a2e; }
    .cta { text-align: center; margin: 32px 0 24px; }
    .btn { display: inline-block; background: ${config.primaryColor}; color: #ffffff !important; text-decoration: none; padding: 14px 36px; border-radius: 8px; font-size: 15px; font-weight: 600; letter-spacing: 0.3px; }
    .divider { height: 1px; background: #e8eaf0; margin: 24px 0; }
    .footer { text-align: center; padding: 20px 40px 32px; }
    .footer p { font-size: 12px; color: #aaa; line-height: 1.6; }
    .footer a { color: #888; }
    @media (max-width: 480px) {
      .body { padding: 24px 20px; }
      .header { padding: 24px 20px; }
    }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="card">
      <div class="header">
        <img src="${config.logoUrl}" alt="${config.appName} logo" onerror="this.style.display='none'" />
        <h1>${config.appName}</h1>
      </div>
      <div class="body">
        ${content}
      </div>
      <div class="footer">
        <p>© ${new Date().getFullYear()} ${config.appName}. All rights reserved.</p>
        <p>If you did not expect this email, please <a href="#">contact support</a>.</p>
      </div>
    </div>
  </div>
</body>
</html>`;
}

// ─────────────────────────────────────────────────────────────────────────────
@Injectable()
export class EmailTemplateService {
  private readonly primaryColor: string;
  private readonly logoUrl: string;
  private readonly appName: string;

  constructor(private readonly config: ConfigService) {
    this.primaryColor = this.config.get('BRAND_COLOR', '#4F46E5');
    this.logoUrl      = this.config.get('LOGO_URL', 'https://university.edu/logo.png');
    this.appName      = this.config.get('APP_NAME', 'University Management System');
  }

  private wrap(content: string): string {
    return layout(content, {
      primaryColor: this.primaryColor,
      logoUrl:      this.logoUrl,
      appName:      this.appName,
    });
  }

  // ── Grade Posted ─────────────────────────────────────────────────────────
  gradePosted(ctx: {
    fullName: string;
    courseCode?: string;
    courseTitle?: string;
    gradeLetter?: string;
    gradeNumeric?: number;
    offeringId?: string;
    actionUrl: string;
  }): string {
    return this.wrap(`
      <p class="greeting">Hello, ${ctx.fullName} 👋</p>
      <p class="text">Your grade has been posted for the following course:</p>

      <div class="highlight-box">
        <div class="label">Course</div>
        <div class="value">${ctx.courseCode ?? ''} — ${ctx.courseTitle ?? ''}</div>
      </div>

      <div class="highlight-box">
        <div class="label">Grade</div>
        <div class="value">${ctx.gradeLetter ?? ''} &nbsp;·&nbsp; ${ctx.gradeNumeric ?? ''}%</div>
      </div>

      <div class="cta">
        <a href="${ctx.actionUrl}" class="btn">View My Grades</a>
      </div>

      <p class="text" style="font-size:13px;color:#999;">
        If you have questions about your grade, please contact your instructor.
      </p>
    `);
  }

  // ── Assignment Due ────────────────────────────────────────────────────────
  assignmentDue(ctx: {
    fullName: string;
    assignmentTitle?: string;
    courseTitle?: string;
    dueDate?: string;
    hoursUntilDue?: number;
    actionUrl: string;
  }): string {
    return this.wrap(`
      <p class="greeting">Hello, ${ctx.fullName} ⏰</p>
      <p class="text">
        You have an assignment due soon. Don't forget to submit on time!
      </p>

      <div class="highlight-box">
        <div class="label">Assignment</div>
        <div class="value">${ctx.assignmentTitle ?? ''}</div>
      </div>

      <div class="highlight-box">
        <div class="label">Course</div>
        <div class="value">${ctx.courseTitle ?? ''}</div>
      </div>

      <div class="highlight-box" style="border-color:#ef4444;background:#fff5f5;">
        <div class="label">Due Date</div>
        <div class="value" style="color:#ef4444;">${ctx.dueDate ?? ''} &nbsp;(${ctx.hoursUntilDue ?? '?'}h remaining)</div>
      </div>

      <div class="cta">
        <a href="${ctx.actionUrl}" class="btn">Submit Assignment</a>
      </div>
    `);
  }

  // ── Assignment Graded ─────────────────────────────────────────────────────
  assignmentGraded(ctx: {
    fullName: string;
    assignmentTitle?: string;
    courseTitle?: string;
    pointsAwarded?: number;
    maxPoints?: number;
    feedback?: string;
    actionUrl: string;
  }): string {
    const pct = ctx.pointsAwarded != null && ctx.maxPoints
      ? Math.round((ctx.pointsAwarded / ctx.maxPoints) * 100)
      : null;

    return this.wrap(`
      <p class="greeting">Hello, ${ctx.fullName} ✅</p>
      <p class="text">Your assignment has been graded:</p>

      <div class="highlight-box">
        <div class="label">Assignment</div>
        <div class="value">${ctx.assignmentTitle ?? ''}</div>
      </div>

      <div class="highlight-box">
        <div class="label">Score</div>
        <div class="value">${ctx.pointsAwarded ?? ''} / ${ctx.maxPoints ?? ''} points ${pct != null ? `(${pct}%)` : ''}</div>
      </div>

      ${ctx.feedback ? `
        <div class="highlight-box" style="background:#f0fdf4;border-color:#22c55e;">
          <div class="label">Instructor Feedback</div>
          <div class="value" style="font-weight:400;font-size:14px;color:#333;">${ctx.feedback}</div>
        </div>
      ` : ''}

      <div class="cta">
        <a href="${ctx.actionUrl}" class="btn">View Submission</a>
      </div>
    `);
  }

  // ── Payment Due ───────────────────────────────────────────────────────────
  paymentDue(ctx: {
    fullName: string;
    invoiceTitle?: string;
    amount?: number;
    currency?: string;
    dueDate?: string;
    actionUrl: string;
  }): string {
    return this.wrap(`
      <p class="greeting">Hello, ${ctx.fullName} 💳</p>
      <p class="text">You have an outstanding invoice that requires your attention:</p>

      <div class="highlight-box">
        <div class="label">Invoice</div>
        <div class="value">${ctx.invoiceTitle ?? ''}</div>
      </div>

      <div class="highlight-box" style="border-color:#f59e0b;background:#fffbeb;">
        <div class="label">Amount Due</div>
        <div class="value" style="color:#d97706;">${ctx.currency ?? 'EGP'} ${ctx.amount?.toLocaleString() ?? ''}</div>
      </div>

      <div class="highlight-box" style="border-color:#ef4444;background:#fff5f5;">
        <div class="label">Due Date</div>
        <div class="value" style="color:#ef4444;">${ctx.dueDate ?? ''}</div>
      </div>

      <div class="cta">
        <a href="${ctx.actionUrl}" class="btn">Pay Now</a>
      </div>

      <p class="text" style="font-size:13px;color:#999;">
        Late payments may result in enrollment restrictions. Please pay before the due date.
      </p>
    `);
  }

  // ── Payment Confirmed ─────────────────────────────────────────────────────
  paymentConfirmed(ctx: {
    fullName: string;
    invoiceTitle?: string;
    amount?: number;
    currency?: string;
    actionUrl: string;
  }): string {
    return this.wrap(`
      <p class="greeting">Hello, ${ctx.fullName} 🎉</p>
      <p class="text">Your payment has been received and confirmed. Thank you!</p>

      <div class="highlight-box" style="border-color:#22c55e;background:#f0fdf4;">
        <div class="label">Payment For</div>
        <div class="value">${ctx.invoiceTitle ?? ''}</div>
      </div>

      <div class="highlight-box" style="border-color:#22c55e;background:#f0fdf4;">
        <div class="label">Amount Paid</div>
        <div class="value" style="color:#16a34a;">${ctx.currency ?? 'EGP'} ${ctx.amount?.toLocaleString() ?? ''}</div>
      </div>

      <div class="cta">
        <a href="${ctx.actionUrl}" class="btn">View Receipt</a>
      </div>
    `);
  }

  // ── Meeting Scheduled ─────────────────────────────────────────────────────
  meetingScheduled(ctx: {
    fullName: string;
    meetingTitle?: string;
    courseTitle?: string;
    startTime?: string;
    platform?: string;
    actionUrl: string;
  }): string {
    return this.wrap(`
      <p class="greeting">Hello, ${ctx.fullName} 📅</p>
      <p class="text">A new meeting has been scheduled for you:</p>

      <div class="highlight-box">
        <div class="label">Meeting Title</div>
        <div class="value">${ctx.meetingTitle ?? ''}</div>
      </div>

      ${ctx.courseTitle ? `
        <div class="highlight-box">
          <div class="label">Course</div>
          <div class="value">${ctx.courseTitle}</div>
        </div>
      ` : ''}

      <div class="highlight-box">
        <div class="label">Date & Time</div>
        <div class="value">${ctx.startTime ?? ''}</div>
      </div>

      <div class="highlight-box">
        <div class="label">Platform</div>
        <div class="value" style="text-transform:capitalize;">${ctx.platform ?? ''}</div>
      </div>

      <div class="cta">
        <a href="${ctx.actionUrl}" class="btn">Join Meeting</a>
      </div>

      <p class="text" style="font-size:13px;color:#999;">
        Please be ready a few minutes before the scheduled time.
      </p>
    `);
  }

  // ── Request Update ────────────────────────────────────────────────────────
  requestUpdate(ctx: {
    fullName: string;
    requestType?: string;
    status?: string;
    note?: string;
    actionUrl: string;
  }): string {
    const statusColors: Record<string, string> = {
      approved:  '#22c55e',
      completed: '#22c55e',
      rejected:  '#ef4444',
      in_review: '#f59e0b',
      pending:   '#6b7280',
    };
    const color = statusColors[ctx.status ?? ''] ?? '#6b7280';

    return this.wrap(`
      <p class="greeting">Hello, ${ctx.fullName} 📋</p>
      <p class="text">Your student affairs request has been updated:</p>

      <div class="highlight-box">
        <div class="label">Request Type</div>
        <div class="value">${(ctx.requestType ?? '').replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())}</div>
      </div>

      <div class="highlight-box" style="border-color:${color};background:#fafafa;">
        <div class="label">Status</div>
        <div class="value" style="color:${color};text-transform:capitalize;">
          ${(ctx.status ?? '').replace(/_/g, ' ')}
        </div>
      </div>

      ${ctx.note ? `
        <div class="highlight-box">
          <div class="label">Note from Staff</div>
          <div class="value" style="font-weight:400;font-size:14px;color:#333;">${ctx.note}</div>
        </div>
      ` : ''}

      <div class="cta">
        <a href="${ctx.actionUrl}" class="btn">Track Request</a>
      </div>
    `);
  }

  // ── Generic fallback ──────────────────────────────────────────────────────
  generic(ctx: {
    fullName: string;
    title: string;
    body?: string;
    actionUrl: string;
  }): string {
    return this.wrap(`
      <p class="greeting">Hello, ${ctx.fullName} 👋</p>
      <p class="text">${ctx.body ?? ctx.title}</p>

      ${ctx.actionUrl ? `
        <div class="cta">
          <a href="${ctx.actionUrl}" class="btn">View Details</a>
        </div>
      ` : ''}
    `);
  }

  // ── OTP / Password Reset ──────────────────────────────────────────────────
  otpCode(ctx: { fullName: string; otp: string; purpose: string; expiresInMinutes: number }): string {
    return this.wrap(`
      <p class="greeting">Hello, ${ctx.fullName} 🔐</p>
      <p class="text">
        You requested a verification code for: <strong>${ctx.purpose}</strong>
      </p>

      <div style="text-align:center;margin:32px 0;">
        <div style="display:inline-block;background:#f4f6f9;border:2px dashed #c7d2fe;border-radius:12px;padding:20px 48px;">
          <p style="font-size:36px;font-weight:800;letter-spacing:8px;color:#4F46E5;font-family:monospace;">
            ${ctx.otp}
          </p>
        </div>
      </div>

      <p class="text" style="text-align:center;color:#888;font-size:13px;">
        This code expires in <strong>${ctx.expiresInMinutes} minutes</strong>.
        Do not share it with anyone.
      </p>

      <div class="divider"></div>

      <p class="text" style="font-size:13px;color:#aaa;">
        If you did not request this code, please ignore this email and your account will remain secure.
      </p>
    `);
  }

  // ── Welcome Email ─────────────────────────────────────────────────────────
  welcome(ctx: {
    fullName: string;
    role: string;
    email: string;
    tempPassword?: string;
    loginUrl: string;
  }): string {
    return this.wrap(`
      <p class="greeting">Welcome, ${ctx.fullName}! 🎓</p>
      <p class="text">
        Your account has been created on the University Management System.
        Here are your login details:
      </p>

      <div class="highlight-box">
        <div class="label">Email</div>
        <div class="value">${ctx.email}</div>
      </div>

      ${ctx.tempPassword ? `
        <div class="highlight-box" style="border-color:#f59e0b;background:#fffbeb;">
          <div class="label">Temporary Password</div>
          <div class="value" style="font-family:monospace;">${ctx.tempPassword}</div>
        </div>
        <p class="text" style="font-size:13px;color:#888;">
          Please change your password after your first login.
        </p>
      ` : ''}

      <div class="highlight-box">
        <div class="label">Role</div>
        <div class="value" style="text-transform:capitalize;">${ctx.role.replace(/_/g, ' ')}</div>
      </div>

      <div class="cta">
        <a href="${ctx.loginUrl}" class="btn">Login Now</a>
      </div>
    `);
  }
}
