const transporter = require('../config/email');
const config = require('../config');

const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
  }).format(amount);
};

const buildReceiptHtml = (order, user) => {
  const itemsHtml = order.items
    .map(
      (item) => `
      <tr>
        <td style="padding:8px;border-bottom:1px solid #eee;">${item.title}</td>
        <td style="padding:8px;border-bottom:1px solid #eee;text-align:center;">${item.quantity}</td>
        <td style="padding:8px;border-bottom:1px solid #eee;text-align:right;">${formatCurrency(item.price)}</td>
        <td style="padding:8px;border-bottom:1px solid #eee;text-align:right;">${formatCurrency(item.price * item.quantity)}</td>
      </tr>`
    )
    .join('');

  return `
    <!DOCTYPE html>
    <html>
    <head><meta charset="utf-8"></head>
    <body style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;color:#333;">
      <div style="background:#1a1a2e;color:#fff;padding:24px;border-radius:8px 8px 0 0;text-align:center;">
        <h1 style="margin:0;">${config.email.restaurantName}</h1>
        <p style="margin:8px 0 0;opacity:0.8;">Order Receipt</p>
      </div>
      <div style="border:1px solid #eee;border-top:none;padding:24px;border-radius:0 0 8px 8px;">
        <p>Hi <strong>${user.name}</strong>,</p>
        <p>Thank you for your order! Here is your receipt:</p>
        <p><strong>Order ID:</strong> ${order._id}<br>
        <strong>Payment Reference:</strong> ${order.paymentReference}<br>
        <strong>Date:</strong> ${new Date(order.createdAt).toLocaleString()}</p>
        <table style="width:100%;border-collapse:collapse;margin:20px 0;">
          <thead>
            <tr style="background:#f8f9fa;">
              <th style="padding:8px;text-align:left;">Item</th>
              <th style="padding:8px;text-align:center;">Qty</th>
              <th style="padding:8px;text-align:right;">Price</th>
              <th style="padding:8px;text-align:right;">Total</th>
            </tr>
          </thead>
          <tbody>${itemsHtml}</tbody>
        </table>
        <div style="text-align:right;margin-top:16px;">
          <p>Subtotal: <strong>${formatCurrency(order.subtotal)}</strong></p>
          <p>Delivery Fee: <strong>${formatCurrency(order.deliveryFee)}</strong></p>
          <p style="font-size:18px;">Total: <strong style="color:#e94560;">${formatCurrency(order.total)}</strong></p>
        </div>
        <p style="margin-top:24px;color:#666;">We'll notify you when your order is being prepared.</p>
      </div>
    </body>
    </html>`;
};

const sendReceiptEmail = async (order, user) => {
  if (!config.email.user || !config.email.pass) {
    console.warn('Email not configured, skipping receipt email');
    return;
  }

  const mailOptions = {
    from: `"${config.email.restaurantName}" <${config.email.user}>`,
    to: user.email,
    subject: `Order Receipt - ${config.email.restaurantName}`,
    html: buildReceiptHtml(order, user),
  };

  await transporter.sendMail(mailOptions);
};

module.exports = { sendReceiptEmail, formatCurrency };
