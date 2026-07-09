const { Contact, Newsletter } = require('../models');
const AppError = require('../utils/AppError');

const createContact = async (data) => {
  return Contact.create(data);
};

const getAllContacts = async (page = 1, limit = 20) => {
  const skip = (page - 1) * limit;
  const [contacts, total] = await Promise.all([
    Contact.find().sort({ createdAt: -1 }).skip(skip).limit(limit),
    Contact.countDocuments(),
  ]);
  return { contacts, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
};

const subscribeNewsletter = async (email) => {
  const existing = await Newsletter.findOne({ email });
  if (existing) throw new AppError('This email is already subscribed', 400);
  return Newsletter.create({ email });
};

module.exports = { createContact, getAllContacts, subscribeNewsletter };
