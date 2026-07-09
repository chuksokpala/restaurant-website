const { Reservation } = require('../models');
const AppError = require('../utils/AppError');
const { RESERVATION_STATUSES } = require('../utils/constants');

const createReservation = async (data, userId = null) => {
  const reservationDate = new Date(data.date);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (reservationDate < today) {
    throw new AppError('Reservation date cannot be in the past', 400);
  }

  const reservation = await Reservation.create({
    ...data,
    date: reservationDate,
    user: userId || null,
  });

  return reservation;
};

const getAllReservations = async (filters = {}, page = 1, limit = 20) => {
  const query = {};
  if (filters.status) query.status = filters.status;
  if (filters.date) {
    const day = new Date(filters.date);
    const next = new Date(day);
    next.setDate(next.getDate() + 1);
    query.date = { $gte: day, $lt: next };
  }

  const skip = (page - 1) * limit;
  const [reservations, total] = await Promise.all([
    Reservation.find(query).sort({ date: 1, time: 1 }).skip(skip).limit(limit),
    Reservation.countDocuments(query),
  ]);

  return {
    reservations,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  };
};

const getReservationById = async (id) => {
  const reservation = await Reservation.findById(id);
  if (!reservation) throw new AppError('Reservation not found', 404);
  return reservation;
};

const updateReservationStatus = async (id, status) => {
  const reservation = await getReservationById(id);
  reservation.status = status;
  await reservation.save();
  return reservation;
};

const getMyReservations = async (userId) => {
  return Reservation.find({ user: userId }).sort({ date: -1 });
};

const getReservationStats = async () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const [pending, todayCount, confirmed, total] = await Promise.all([
    Reservation.countDocuments({ status: RESERVATION_STATUSES.PENDING }),
    Reservation.countDocuments({ date: { $gte: today, $lt: tomorrow } }),
    Reservation.countDocuments({ status: RESERVATION_STATUSES.CONFIRMED }),
    Reservation.countDocuments(),
  ]);

  return { pending, todayCount, confirmed, total };
};

module.exports = {
  createReservation,
  getAllReservations,
  getReservationById,
  updateReservationStatus,
  getMyReservations,
  getReservationStats,
};
