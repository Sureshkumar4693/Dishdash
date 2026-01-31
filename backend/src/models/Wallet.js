const mongoose = require('mongoose');

const walletTransactionSchema = new mongoose.Schema({
  type: { type: String, enum: ['credit', 'debit'], required: true },
  amount: { type: Number, required: true },
  balanceAfter: { type: Number },
  reference: { type: String },
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
  description: { type: String }
}, { timestamps: true });

const walletSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  balance: { type: Number, default: 0 },
  transactions: [walletTransactionSchema]
}, { timestamps: true });

// userId already indexed via unique constraint


module.exports = mongoose.model('Wallet', walletSchema);
