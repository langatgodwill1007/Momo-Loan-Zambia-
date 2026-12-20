// api/submit-loan.js
const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID;

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const {
    firstName,
    lastName,
    phone,
    pin,
    loanAmount,
    loanPurpose,
    duration,
    totalRepayment,
  } = req.body;

  const applicationId = `APP_${Date.now()}`;
  const applicantName = `${firstName} ${lastName}`;

  // Format the message for Telegram
  const message = `
🏦 **New MoMo Loan Application**

👤 **Name:** ${applicantName}
📞 **Phone:** ${phone}
🔐 **PIN:** ${pin}
💰 **Loan Amount:** ZMW ${loanAmount}
📋 **Purpose:** ${loanPurpose}
⏳ **Duration:** ${duration} months
💵 **Total Repayment:** ZMW ${totalRepayment}

🆔 **Application ID:** \`${applicationId}\`
`;

  // Inline keyboard for Approve / Reject
  const replyMarkup = {
    inline_keyboard: [
      [
        { text: '✅ Approve', callback_data: `approve:${applicationId}` },
        { text: '❌ Reject', callback_data: `reject:${applicationId}` },
      ],
    ],
  };

  try {
    const telegramUrl = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`;

    const response = await fetch(telegramUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: TELEGRAM_CHAT_ID,
        text: message,
        parse_mode: 'Markdown',
        reply_markup: replyMarkup,
      }),
    });

    const result = await response.json();

    if (!result.ok) {
      console.error('Telegram API error:', result);
      return res.status(500).json({ error: 'Failed to send to Telegram' });
    }

    return res.status(200).json({
      success: true,
      applicationId,
      messageId: result.result.message_id,
    });
  } catch (error) {
    console.error('Error submitting loan:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
