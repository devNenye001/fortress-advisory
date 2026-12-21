// Fortress Advisory - Executive Newsletter Templates

export const newsletterTemplates = [
  {
    id: 'tpl-governance-brief',
    name: 'Executive Governance Briefing',
    category: 'Corporate Advisory',
    description: 'A formal executive briefing featuring strategic risk analysis, regulatory updates, and board oversight guidance.',
    defaultSubject: 'Fortress Advisory: Executive Governance & Board Oversight Briefing',
    defaultHeadline: 'Strengthening Organisational Integrity in Uncertain Environments',
    defaultLead: 'In today’s regulatory and operational climate, institutional resilience requires more than passive compliance. Leaders must actively embed ethical accountability and proactive risk governance into everyday decision-making.',
    defaultTakeaways: [
      'Proactive Fraud Risk Assessments: Identifying internal control gaps before they materialize into reputational crises.',
      'Board Oversight & Ethical Tone: Establishing verifiable channels for independent reporting and transparent audits.',
      'Navigating Conflicts of Interest: Modern disclosure frameworks tailored to executive leadership and oversight bodies.'
    ],
    ctaText: 'Schedule a Strategic Consultation',
    ctaUrl: 'https://fortressriskadvisory.com/contact',
    accentColor: '#032543'
  },
  {
    id: 'tpl-fraud-radar',
    name: 'Integrity & Fraud Risk Insights',
    category: 'Risk Management',
    description: 'An actionable risk digest reviewing corporate fraud trends, whistleblowing reviews, and protective controls.',
    defaultSubject: 'Monthly Risk Radar: Internal Controls & Whistleblower Protections',
    defaultHeadline: 'Early Warning Signals: Safeguarding Organisations Against Financial & Ethical Risk',
    defaultLead: 'Whistleblower allegations and procurement irregularities often leave visible patterns before escalating into full-scale operational failures. Here is our monthly practical guide to strengthening protective oversight.',
    defaultTakeaways: [
      'Independent Whistleblower Reviews: Ensuring confidentiality, objectivity and structured fact-finding.',
      'Procurement Due Diligence: Assessing background risks and beneficial ownership in third-party transactions.',
      'Practical Investigation Protocols: Preserving evidence and documenting findings with institutional integrity.'
    ],
    ctaText: 'Read Full Analysis on Fortress Blog',
    ctaUrl: 'https://fortressriskadvisory.com/blog',
    accentColor: '#0f172a'
  },
  {
    id: 'tpl-leadership-digest',
    name: 'Leadership & Ethics Training Digest',
    category: 'Workshops & Training',
    description: 'Executive training and workshop announcements, ethical culture spotlights, and board development curriculum.',
    defaultSubject: 'Executive Masterclass: Building Accountable Workplace Culture',
    defaultHeadline: 'Building Knowledge. Strengthening Workplace Culture.',
    defaultLead: 'Fortress Advisory conducts tailored workshops for executive management, audit committees and oversight boards, translating complex governance standards into actionable everyday leadership habits.',
    defaultTakeaways: [
      'Module 1: Ethical Leadership & Accountability across Management Tiers.',
      'Module 2: Fraud Awareness, Detection & Proactive Internal Reporting.',
      'Module 3: Respectful Workplace Practices & Conflict Resolution Frameworks.'
    ],
    ctaText: 'Reserve Organisational Training Session',
    ctaUrl: 'https://fortressriskadvisory.com/services',
    accentColor: '#1e293b'
  }
]

// Generate standalone production-ready HTML email code for export
export function generateEmailHtml(template, customData = {}) {
  const subject = customData.subject || template.defaultSubject
  const headline = customData.headline || template.defaultHeadline
  const lead = customData.lead || template.defaultLead
  const takeaways = customData.takeaways || template.defaultTakeaways
  const ctaText = customData.ctaText || template.ctaText
  const ctaUrl = customData.ctaUrl || template.ctaUrl

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${subject}</title>
  <style>
    body { margin: 0; padding: 0; background-color: #f8fafc; font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, Arial, sans-serif; color: #111827; }
    table { border-collapse: collapse; }
    .email-wrapper { width: 100%; background-color: #f8fafc; padding: 36px 12px; }
    .email-container { max-width: 620px; width: 100%; margin: 0 auto; background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden; }
    .email-header { background-color: #032543; padding: 32px 36px; text-align: left; }
    .email-header-title { color: #ffffff; font-size: 20px; font-weight: 600; margin: 0; letter-spacing: -0.02em; }
    .email-header-sub { color: #cbd5e1; font-size: 16px; margin: 6px 0 0; }
    .email-body { padding: 40px 36px; }
    .email-category { display: inline-block; background-color: #f1f5f9; color: #032543; font-size: 16px; font-weight: 600; padding: 6px 14px; border-radius: 9999px; margin-bottom: 20px; text-transform: uppercase; letter-spacing: 0.04em; }
    .email-headline { font-family: 'Kameron', Georgia, serif; font-size: 28px; line-height: 1.25; color: #111827; margin: 0 0 20px; font-weight: 400; letter-spacing: -0.03em; }
    .email-lead { font-size: 16px; line-height: 1.65; color: #475569; margin: 0 0 28px; }
    .email-card { background-color: #f8fafc; border-left: 4px solid #032543; padding: 20px 24px; margin-bottom: 32px; border-radius: 0 6px 6px 0; }
    .email-card-title { font-size: 17px; font-weight: 600; color: #111827; margin: 0 0 14px; }
    .email-list { padding-left: 20px; margin: 0; }
    .email-list-item { font-size: 16px; line-height: 1.6; color: #475569; margin-bottom: 10px; }
    .email-cta-wrap { text-align: center; margin: 36px 0 20px; }
    .email-cta-btn { display: inline-block; background-color: #032543; color: #ffffff !important; padding: 14px 32px; border-radius: 9999px; font-size: 16px; font-weight: 500; text-decoration: none; }
    .email-footer { background-color: #f8fafc; border-top: 1px solid #e2e8f0; padding: 28px 36px; text-align: center; font-size: 16px; color: #64748b; line-height: 1.6; }
    .email-footer a { color: #032543; text-decoration: underline; }
  </style>
</head>
<body>
  <div class="email-wrapper">
    <div class="email-container">
      <!-- Header -->
      <div class="email-header">
        <h1 class="email-header-title">FORTRESS ADVISORY</h1>
        <p class="email-header-sub">Safeguarding Integrity. Enabling Ethical Leadership.</p>
      </div>

      <!-- Main Body -->
      <div class="email-body">
        <span class="email-category">${template.category}</span>
        <h2 class="email-headline">${headline}</h2>
        <p class="email-lead">${lead}</p>

        <div class="email-card">
          <div class="email-card-title">Key Strategic Points &amp; Radar Items</div>
          <ul class="email-list">
            ${takeaways.map(t => `<li class="email-list-item">${t}</li>`).join('\n            ')}
          </ul>
        </div>

        <div class="email-cta-wrap">
          <a href="${ctaUrl}" class="email-cta-btn" target="_blank">${ctaText}</a>
        </div>
      </div>

      <!-- Footer -->
      <div class="email-footer">
        <p style="margin: 0 0 8px;">You are receiving this communication as an executive subscriber to Fortress Advisory.</p>
        <p style="margin: 0 0 8px;">&copy; 2026 Fortress Advisory. All rights reserved.</p>
        <p style="margin: 0;"><a href="https://fortressriskadvisory.com/privacy">Privacy Policy</a> &bull; <a href="https://fortressriskadvisory.com/unsubscribe">Unsubscribe</a></p>
      </div>
    </div>
  </div>
</body>
</html>`
}

