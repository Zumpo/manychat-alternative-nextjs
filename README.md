# Open-Source ManyChat Alternative (Next.js + Zumpo)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FZumpo%2Fmanychat-alternative-nextjs&env=ZUMPO_API_KEY,ZUMPO_WEBHOOK_SECRET,ZUMPO_PROFILE_ID,ZUMPO_CRM_ACCOUNT_ID&envDescription=Your%20Zumpo%20API%20credentials%20and%20profile%20ID&envLink=https%3A%2F%2Fdocs.zumpo.io)

Own your Instagram DM automation, Click-to-WhatsApp (`ctwa_clid`) ad attribution, and CRM lead sync in a Next.js application.

Built on Next.js App Router, [`@zumpo/chat-sdk-adapter`](https://docs.zumpo.io), the Chat SDK in-memory state adapter, and [`@zumpo/sdk`](https://docs.zumpo.io).

[Try the interactive demo](https://comment-to-dm-lab.vercel.app/). It uses sample events in your browser and does not send messages.

The webhook uses the Zumpo adapter's typed message handler. It suppresses duplicate inbound messages for five minutes per process. Use shared storage if you need deduplication across serverless instances.

## What It Does

1. **Instagram Comment Keyword -> Private DM Reply**
   - Listens for `comment.received` webhooks via `createZumpoAdapter({ onComment })`.
   - When a comment matches your trigger keyword (default: `GUIDE`, configurable via `COMMENT_TRIGGER_KEYWORD`), it sends a private Instagram DM with a CTA button using `adapter.sendPrivateReplyToComment(...)` and posts a short public confirmation reply via `adapter.replyToComment(...)`.
2. **Click-to-WhatsApp (`ctwa_clid`) Ad Attribution**
   - Inspects `message.raw.metadata?.referral?.ctwa_clid` on inbound WhatsApp DMs from Meta Click-to-WhatsApp ads.
   - Reports a `LeadSubmitted` conversion back to Meta via `zumpoClient.whatsapp.sendWhatsAppConversion(...)` so your ad sets optimize for real conversations.
3. **Automatic CRM & Contact Lead Sync**
   - Saves every comment lead and CTWA lead into Zumpo Contacts (`zumpoClient.contacts.createContact`) and, when `ZUMPO_CRM_ACCOUNT_ID` is configured, syncs directly into your connected HubSpot / Salesforce / GoHighLevel / Pipedrive CRM via `zumpoClient.crm.createCrmContact`.

## Quick Start

### 1. Clone and install

```bash
git clone https://github.com/Zumpo/manychat-alternative-nextjs.git
cd manychat-alternative-nextjs
npm install
cp .env.example .env.local
```

### 2. Configure environment variables

Fill in `.env.local`:

| Variable | Required | Description |
| --- | --- | --- |
| `ZUMPO_API_KEY` | Yes | Workspace API key (`sk_...`) from the Zumpo dashboard |
| `ZUMPO_WEBHOOK_SECRET` | Yes | Signing secret for your Zumpo webhook endpoint (`x-zumpo-signature`) |
| `ZUMPO_PROFILE_ID` | Yes | Target Zumpo profile ID used for contact attribution |
| `ZUMPO_CRM_ACCOUNT_ID` | No | Connected CRM account ID (HubSpot, Salesforce, Pipedrive, etc.) for automatic CRM lead sync |
| `COMMENT_TRIGGER_KEYWORD` | No | Keyword that triggers the private DM (defaults to `GUIDE`) |
| `LEAD_MAGNET_URL` | No | Destination link attached to the private DM CTA button |

### 3. Register your webhook in Zumpo

Point a Zumpo webhook endpoint to:

```text
https://<your-deployment-domain>/api/webhooks/zumpo
```

Subscribe to:
- `comment.received`
- `message.received`

### 4. Run locally

```bash
npm run dev
```

Open `http://localhost:3000` to view your automation status dashboard and webhook checklist.

## Project Structure

```text
src/
├── lib/
│   └── bot.ts                      # ~55 lines: comment-to-DM + CTWA attribution + CRM sync
└── app/
    ├── layout.tsx                  # Root App Router layout
    ├── page.tsx                    # Status dashboard & setup checklist
    └── api/webhooks/zumpo/route.ts # Verified Zumpo webhook endpoint (POST + GET health)
```

## License

MIT
