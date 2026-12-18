import { randomUUID } from 'node:crypto';
import { Chat } from 'chat';
import { createMemoryState } from '@chat-adapter/state-memory';
import { createZumpoAdapter } from '@zumpo/chat-sdk-adapter';
import { ZumpoClient } from '@zumpo/sdk';

const KEYWORD = (process.env.COMMENT_TRIGGER_KEYWORD ?? 'GUIDE').toLowerCase();
const LEAD_URL = process.env.LEAD_MAGNET_URL ?? 'https://example.com/guide';

async function syncLead(client: ZumpoClient, lead: {
  accountId: string;
  platform: string;
  senderId: string;
  name?: string;
  phone?: string;
  source: string;
  ctwaClid?: string;
}) {
  if (process.env.ZUMPO_PROFILE_ID) {
    await client.contacts.createContact({
      body: {
        profileId: process.env.ZUMPO_PROFILE_ID,
        accountId: lead.accountId,
        platform: lead.platform,
        externalId: lead.senderId,
        displayName: lead.name,
        tags: ['automation-lead', lead.source],
        notes: lead.ctwaClid ? `ctwa_clid=${lead.ctwaClid}` : undefined,
      },
    });
  }
  if (process.env.ZUMPO_CRM_ACCOUNT_ID) {
    await client.crm.createCrmContact({
      path: { accountId: process.env.ZUMPO_CRM_ACCOUNT_ID },
      body: {
        createAs: 'lead',
        firstName: lead.name ?? null,
        phone: lead.phone ?? null,
        properties: { source: lead.source, platform: lead.platform, ctwa_clid: lead.ctwaClid ?? null },
      },
    });
  }
}

export function createGrowthBot() {
  const client = new ZumpoClient();

  // 1. Instagram Comment Keyword -> Private DM + public reply + CRM sync
  const zumpo = createZumpoAdapter({
    onComment: async (comment, adapter) => {
      const { postId, commentId } = comment.raw.metadata ?? {};
      if (!postId || !commentId || !comment.text.toLowerCase().includes(KEYWORD)) return;

      await adapter.sendPrivateReplyToComment(postId, commentId, comment.raw.accountId,
        'Here is the guide you asked for! Tap below to open it:',
        { buttons: [{ type: 'url', title: 'Open Free Guide', url: LEAD_URL }] },
      );
      await adapter.replyToComment(postId, comment.raw.accountId, 'Sent to your DMs!', commentId);
      await syncLead(client, {
        accountId: comment.raw.accountId, platform: comment.raw.platform,
        senderId: comment.raw.senderId, name: comment.raw.senderName, source: 'ig-comment-keyword',
      });
    },
  });

  const bot = new Chat({ userName: 'growth-bot', adapters: { zumpo }, state: createMemoryState() });

  // 2. Click-to-WhatsApp (ctwa_clid) ad attribution + CRM lead sync
  bot.onNewMessage(/.*/, async (thread, message) => {
    const referral = message.raw.metadata?.referral;
    if (referral?.ctwa_clid) {
      await client.whatsapp.sendWhatsAppConversion({
        body: {
          accountId: message.raw.accountId, conversationId: message.raw.conversationId,
          eventId: `ctwa_${randomUUID()}`, eventName: 'LeadSubmitted',
          phoneE164: message.raw.sender?.phoneNumber, externalId: message.raw.senderId,
        },
      });
      await syncLead(client, {
        accountId: message.raw.accountId, platform: message.raw.platform,
        senderId: message.raw.senderId, name: message.raw.senderName,
        phone: message.raw.sender?.phoneNumber, source: 'ctwa-ad', ctwaClid: referral.ctwa_clid,
      });
      await thread.post(`Welcome! Thanks for reaching out from "${referral.headline ?? 'our ad'}".`);
      return;
    }
    await thread.post(`Thanks for messaging us on ${message.raw.platform}! A teammate will reply shortly.`);
  });

  return bot;
}

let cachedBot: ReturnType<typeof createGrowthBot> | undefined;
export function getBot() {
  cachedBot ??= createGrowthBot();
  return cachedBot;
}
