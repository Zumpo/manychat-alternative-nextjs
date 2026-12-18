const TRIGGER_KEYWORD = process.env.COMMENT_TRIGGER_KEYWORD ?? 'GUIDE';
const LEAD_MAGNET_URL = process.env.LEAD_MAGNET_URL ?? 'https://example.com/guide';

interface StatusItem {
  readonly label: string;
  readonly configured: boolean;
  readonly detail: string;
}

export default function HomePage() {
  const checks: readonly StatusItem[] = [
    {
      label: 'ZUMPO_API_KEY',
      configured: Boolean(process.env.ZUMPO_API_KEY),
      detail: 'Authenticates outbound DMs, WhatsApp conversions, and CRM lead sync.',
    },
    {
      label: 'ZUMPO_WEBHOOK_SECRET',
      configured: Boolean(process.env.ZUMPO_WEBHOOK_SECRET),
      detail: 'Verifies HMAC-SHA256 webhook signatures on /api/webhooks/zumpo.',
    },
    {
      label: 'ZUMPO_PROFILE_ID',
      configured: Boolean(process.env.ZUMPO_PROFILE_ID),
      detail: 'Target profile where captured Instagram and WhatsApp leads are stored.',
    },
    {
      label: 'ZUMPO_CRM_ACCOUNT_ID',
      configured: Boolean(process.env.ZUMPO_CRM_ACCOUNT_ID),
      detail: 'Optional connected HubSpot, Salesforce, or Pipedrive account for CRM sync.',
    },
  ];

  return (
    <main style={{ maxWidth: 760, margin: '0 auto', padding: '56px 24px' }}>
      <p style={{ color: '#60a5fa', fontSize: 13, fontWeight: 600, letterSpacing: '0.06em' }}>
        ZUMPO OPEN-SOURCE STARTER
      </p>
      <h1 style={{ fontSize: 34, margin: '8px 0 12px', lineHeight: 1.2 }}>
        ManyChat Alternative on Next.js
      </h1>
      <p style={{ color: '#9ca3af', fontSize: 16, lineHeight: 1.6, marginBottom: 32 }}>
        Instagram Comment Keyword to Private DM, Click-to-WhatsApp (<code>ctwa_clid</code>) ad
        attribution, and automatic CRM lead sync in ~55 lines of TypeScript.
      </p>

      <section
        style={{
          border: '1px solid #1f2937',
          borderRadius: 12,
          padding: 20,
          backgroundColor: '#111827',
          marginBottom: 24,
        }}
      >
        <h2 style={{ fontSize: 16, margin: '0 0 12px' }}>Active Automation Rules</h2>
        <ul style={{ margin: 0, paddingLeft: 20, color: '#d1d5db', lineHeight: 1.8 }}>
          <li>
            <strong>Instagram / Facebook Comment Trigger:</strong> Comments containing{' '}
            <code>{TRIGGER_KEYWORD}</code> receive a Private DM with button link{' '}
            <code>{LEAD_MAGNET_URL}</code>.
          </li>
          <li>
            <strong>Click-to-WhatsApp Attribution:</strong> Inbound DMs carrying{' '}
            <code>referral.ctwa_clid</code> emit a <code>LeadSubmitted</code> conversion to Meta.
          </li>
          <li>
            <strong>Webhook Endpoint:</strong> <code>POST /api/webhooks/zumpo</code>
          </li>
        </ul>
      </section>

      <section
        style={{
          border: '1px solid #1f2937',
          borderRadius: 12,
          padding: 20,
          backgroundColor: '#111827',
        }}
      >
        <h2 style={{ fontSize: 16, margin: '0 0 12px' }}>Environment Readiness</h2>
        <div style={{ display: 'grid', gap: 12 }}>
          {checks.map((item) => (
            <div
              key={item.label}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 16,
                padding: '10px 12px',
                borderRadius: 8,
                backgroundColor: '#0b0d12',
                border: '1px solid #1f2937',
              }}
            >
              <div>
                <code style={{ fontSize: 13 }}>{item.label}</code>
                <div style={{ color: '#9ca3af', fontSize: 13, marginTop: 4 }}>{item.detail}</div>
              </div>
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  padding: '4px 10px',
                  borderRadius: 999,
                  backgroundColor: item.configured ? '#064e3b' : '#374151',
                  color: item.configured ? '#6ee7b7' : '#d1d5db',
                  whiteSpace: 'nowrap',
                }}
              >
                {item.configured ? 'Configured' : 'Not set'}
              </span>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
