const crypto = require('crypto');
const config = require('../config');
const AppError = require('../utils/AppError');

const PAYSTACK_BASE = 'https://api.paystack.co';

const paystackRequest = async (endpoint, options = {}) => {
  if (!config.paystack.secretKey) {
    throw new AppError('Paystack is not configured', 500);
  }

  const response = await fetch(`${PAYSTACK_BASE}${endpoint}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${config.paystack.secretKey}`,
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  const data = await response.json();

  if (!response.ok || !data.status) {
    throw new AppError(data.message || 'Paystack request failed', 400);
  }

  return data;
};

const initializePayment = async ({ email, amount, reference, metadata }) => {
  const data = await paystackRequest('/transaction/initialize', {
    method: 'POST',
    body: JSON.stringify({
      email,
      amount: Math.round(amount * 100),
      reference,
      callback_url: `${config.clientUrl}/checkout/verify`,
      metadata,
    }),
  });

  return {
    authorizationUrl: data.data.authorization_url,
    accessCode: data.data.access_code,
    reference: data.data.reference,
  };
};

const verifyPayment = async (reference) => {
  const data = await paystackRequest(`/transaction/verify/${reference}`);
  return data.data;
};

const verifyWebhookSignature = (body, signature) => {
  const hash = crypto
    .createHmac('sha512', config.paystack.secretKey)
    .update(JSON.stringify(body))
    .digest('hex');
  return hash === signature;
};

const generateReference = () => {
  return `RMOS_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
};

module.exports = {
  initializePayment,
  verifyPayment,
  verifyWebhookSignature,
  generateReference,
};
