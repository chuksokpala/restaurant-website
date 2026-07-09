const reservationService = require('../services/reservationService');
const { sendSuccess } = require('../utils/response');

const createReservation = async (req, res, next) => {
  try {
    const userId = req.user?._id || null;
    const reservation = await reservationService.createReservation(req.validated, userId);
    sendSuccess(res, 'Reservation submitted successfully', reservation, 201);
  } catch (error) {
    next(error);
  }
};

const getAllReservations = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const result = await reservationService.getAllReservations(req.query, page, limit);
    sendSuccess(res, 'Reservations retrieved', result.reservations, 200, result.pagination);
  } catch (error) {
    next(error);
  }
};

const getMyReservations = async (req, res, next) => {
  try {
    const reservations = await reservationService.getMyReservations(req.user._id);
    sendSuccess(res, 'Your reservations retrieved', reservations);
  } catch (error) {
    next(error);
  }
};

const updateStatus = async (req, res, next) => {
  try {
    const reservation = await reservationService.updateReservationStatus(
      req.params.id,
      req.validated.status
    );
    sendSuccess(res, 'Reservation status updated', reservation);
  } catch (error) {
    next(error);
  }
};

const getStats = async (req, res, next) => {
  try {
    const stats = await reservationService.getReservationStats();
    sendSuccess(res, 'Reservation stats retrieved', stats);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createReservation,
  getAllReservations,
  getMyReservations,
  updateStatus,
  getStats,
};
