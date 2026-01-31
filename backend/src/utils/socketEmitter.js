const { getIO } = require('../config/socket');

const emitOrderStatus = (orderId, status, payload = {}) => {
  try {
    const io = getIO();
    io.to(`order:${orderId}`).emit('order:status', { orderId, status, ...payload, timestamp: new Date() });
  } catch (err) {
    // Socket may not be initialized in tests
  }
};

const emitToUser = (userId, event, data) => {
  try {
    const io = getIO();
    io.to(`user:${userId}`).emit(event, data);
  } catch (err) {}
};

module.exports = { emitOrderStatus, emitToUser };
