const twilioClient = require('../config/whatsapp');
const env = require('../config/env');
const logger = require('../utils/logger');

const formatPhone = (phone) => {
  if (!phone) return null;
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.startsWith('0')) return '+62' + cleaned.slice(1);
  if (cleaned.startsWith('62')) return '+' + cleaned;
  if (cleaned.startsWith('+')) return cleaned;
  return '+62' + cleaned;
};

const sendWhatsApp = async ({ phone, message, mediaUrl = null, pdfBuffer = null }) => {
  const formattedPhone = formatPhone(phone);
  if (!formattedPhone) return { success: false, error: 'Invalid phone number' };

  const params = {
    from: env.TWILIO_WHATSAPP_FROM,
    to: `whatsapp:${formattedPhone}`,
    body: message,
  };

  if (mediaUrl) {
    params.mediaUrl = [mediaUrl];
  } else if (pdfBuffer) {
    logger.warn('WhatsApp PDF attachment requires a public URL. Sending text-only message.');
  }

  try {
    const result = await twilioClient.messages.create(params);
    return { success: true, sid: result.sid };
  } catch (err) {
    logger.error('Twilio WhatsApp send error:', err.message);
    return { success: false, error: err.message };
  }
};

module.exports = { sendWhatsApp, formatPhone };
