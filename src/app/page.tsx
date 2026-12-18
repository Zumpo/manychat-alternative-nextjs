import { AutomationStudio, type EnvStatusItem } from '@/components/automation-studio';

export const dynamic = 'force-dynamic';

const TRIGGER_KEYWORD = (process.env.COMMENT_TRIGGER_KEYWORD ?? 'GUIDE').trim() || 'GUIDE';
const LEAD_MAGNET_URL =
  (process.env.LEAD_MAGNET_URL ?? 'https://example.com/guide').trim() ||
  'https://example.com/guide';

export default function HomePage() {
  const envChecks: readonly EnvStatusItem[] = [
    {
      key: 'ZUMPO_API_KEY',
      configured: Boolean(process.env.ZUMPO_API_KEY?.trim()),
      required: true,
      detail: 'Authenticates outbound Private DMs, public comment replies, and WhatsApp CAPI calls.',
    },
    {
      key: 'ZUMPO_WEBHOOK_SECRET',
      configured: Boolean(process.env.ZUMPO_WEBHOOK_SECRET?.trim()),
      required: true,
      detail: 'Verifies HMAC-SHA256 webhook signatures on POST /api/webhooks/zumpo.',
    },
    {
      key: 'ZUMPO_PROFILE_ID',
      configured: Boolean(process.env.ZUMPO_PROFILE_ID?.trim()),
      required: false,
      detail: 'Target Zumpo workspace profile where captured Instagram and WhatsApp contacts sync.',
    },
    {
      key: 'ZUMPO_CRM_ACCOUNT_ID',
      configured: Boolean(process.env.ZUMPO_CRM_ACCOUNT_ID?.trim()),
      required: false,
      detail: 'Connected HubSpot, Salesforce, or Pipedrive account ID for automatic CRM lead sync.',
    },
  ];

  return (
    <AutomationStudio
      triggerKeyword={TRIGGER_KEYWORD}
      leadMagnetUrl={LEAD_MAGNET_URL}
      envChecks={envChecks}
    />
  );
}
