// api/telegram-webhook.js
const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const TELEGRAM_WEBHOOK_SECRET = process.env.TELEGRAM_WEBHOOK_SECRET;

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Optional: verify secret token from Telegram
  const secret = req.headers['x-telegram-bot-api-secret-token'];
  if (TELEGRAM_WEBHOOK_SECRET && secret !== TELEGRAM_WEBHOOK_SECRET) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const { callback_query } = req.body;

  if (!callback_query) {
    return res.status(200).json({ ok: true });
  }

  const { id: callbackQueryId, message, data } = callback_query;
  const chatId = message.chat.id;
  const messageId = message.message_id;

  // data format: "approve:APP_123" or "reject:APP_123"
  const [action, applicationId] = data.split(':');

  let statusText = '';
  let newText = '';

  if (action === 'approve') {
    statusText = '✅ **Approved**';
    newText = `${message.text}\n\n✅ **Approved by admin**`;
  } else if (action === 'reject') {
    statusText = '❌ **Rejected**';
    newText = `${message.text}\n\n❌ **Rejected by admin**`;
  } else {
    return res.status(200).json({ ok: true });
  }

  try {
    // 1. Answer the callback query (stops the loading spinner)
    await fetch(
      `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/answerCallbackQuery`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          callback_query_id: callbackQueryId,
          text: statusText,
        }),
      }
    );

    // 2. Edit the original message to remove buttons and show final status
    await fetch(
      `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/editMessageText`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          message_id: messageId,
          text: newText,
          parse_mode: 'Markdown',
        }),
      }
    );

    // 3. Optional: If approved, you could trigger MoMo disbursement API here
    if (action === 'approve') {
      // await disburseLoan(applicationId)
      console.log(`Loan ${applicationId} approved. Disbursement pending.`);
    }

    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return res.status(500).json({ error: 'Webhook processing failed' });
  }
}
