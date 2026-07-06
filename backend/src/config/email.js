const nodemailer = require('nodemailer');
const config = require('../config');

const transporter = nodemailer.createTransport({
  host: config.email.host,
  port: config.email.port,
  secure: false,
  auth: {
    user: config.email.user,
    pass: config.email.pass,
  },
});

transporter.verify((error) => {
  if (error) {
    console.warn('Email transporter not configured:', error.message);
  } else {
    console.log('Email transporter ready');
  }
});

module.exports = transporter;
