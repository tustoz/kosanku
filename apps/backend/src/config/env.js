const required = (name) => {
  const val = process.env[name];
  if (!val) throw new Error(`Missing required environment variable: ${name}`);
  return val;
};

const optional = (name, defaultVal = '') => process.env[name] || defaultVal;

module.exports = {
  NODE_ENV: optional('NODE_ENV', 'development'),
  PORT: parseInt(optional('PORT', '5000'), 10),

  MONGODB_URI: required('MONGODB_URI'),

  JWT_ACCESS_SECRET: required('JWT_ACCESS_SECRET'),
  JWT_REFRESH_SECRET: required('JWT_REFRESH_SECRET'),
  JWT_ACCESS_EXPIRES_IN: optional('JWT_ACCESS_EXPIRES_IN', '15m'),
  JWT_REFRESH_EXPIRES_IN: optional('JWT_REFRESH_EXPIRES_IN', '7d'),

  IMAGEKIT_PUBLIC_KEY: optional('IMAGEKIT_PUBLIC_KEY'),
  IMAGEKIT_PRIVATE_KEY: optional('IMAGEKIT_PRIVATE_KEY'),
  IMAGEKIT_URL_ENDPOINT: optional('IMAGEKIT_URL_ENDPOINT'),

  MIDTRANS_SERVER_KEY: optional('MIDTRANS_SERVER_KEY'),
  MIDTRANS_CLIENT_KEY: optional('MIDTRANS_CLIENT_KEY'),
  MIDTRANS_IS_PRODUCTION: optional('MIDTRANS_IS_PRODUCTION', 'false') === 'true',

  TWILIO_ACCOUNT_SID: optional('TWILIO_ACCOUNT_SID'),
  TWILIO_AUTH_TOKEN: optional('TWILIO_AUTH_TOKEN'),
  TWILIO_WHATSAPP_FROM: optional('TWILIO_WHATSAPP_FROM'), // format: whatsapp:+14155238886

  FIREBASE_PROJECT_ID: optional('FIREBASE_PROJECT_ID'),
  FIREBASE_PRIVATE_KEY: optional('FIREBASE_PRIVATE_KEY'),
  FIREBASE_CLIENT_EMAIL: optional('FIREBASE_CLIENT_EMAIL'),

  SMTP_HOST: optional('SMTP_HOST', 'smtp.gmail.com'),
  SMTP_PORT: parseInt(optional('SMTP_PORT', '587'), 10),
  SMTP_USER: optional('SMTP_USER'),
  SMTP_PASS: optional('SMTP_PASS'),
  EMAIL_FROM: optional('EMAIL_FROM', 'Kosanku <noreply@kosanku.id>'),

  WEB_ADMIN_URL: optional('WEB_ADMIN_URL', 'http://localhost:3000'),
  MOBILE_DEEP_LINK: optional('MOBILE_DEEP_LINK', 'kosanku://'),
};
