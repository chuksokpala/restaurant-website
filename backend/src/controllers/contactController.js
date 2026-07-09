const contactService = require('../services/contactService');
const { sendSuccess } = require('../utils/response');

const submitContact = async (req, res, next) => {
  try {
    const contact = await contactService.createContact(req.validated);
    sendSuccess(res, 'Message sent successfully. We will get back to you soon.', contact, 201);
  } catch (error) {
    next(error);
  }
};

const getContacts = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const result = await contactService.getAllContacts(page, limit);
    sendSuccess(res, 'Contacts retrieved', result.contacts, 200, result.pagination);
  } catch (error) {
    next(error);
  }
};

const subscribe = async (req, res, next) => {
  try {
    await contactService.subscribeNewsletter(req.validated.email);
    sendSuccess(res, 'Successfully subscribed to our newsletter');
  } catch (error) {
    next(error);
  }
};

module.exports = { submitContact, getContacts, subscribe };
