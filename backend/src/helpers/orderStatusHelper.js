const { VALID_TRANSITIONS } = require('../utils/constants');
const AppError = require('../utils/AppError');

const canTransition = (currentStatus, newStatus) => {
  const allowed = VALID_TRANSITIONS[currentStatus] || [];
  return allowed.includes(newStatus);
};

const validateTransition = (currentStatus, newStatus) => {
  if (!canTransition(currentStatus, newStatus)) {
    throw new AppError(
      `Cannot transition order from '${currentStatus}' to '${newStatus}'`,
      400
    );
  }
};

module.exports = { canTransition, validateTransition };
