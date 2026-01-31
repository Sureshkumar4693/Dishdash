const cartService = require('../services/cart.service');

exports.getCart = async (req, res, next) => {
  try {
    const cart = await cartService.getCart(req.user._id);
    res.success(cart, 'Cart retrieved');
  } catch (err) {
    next(err);
  }
};

exports.addItem = async (req, res, next) => {
  try {
    const cart = await cartService.addItem(req.user._id, req.body);
    res.success(cart, 'Item added');
  } catch (err) {
    next(err);
  }
};

exports.updateItem = async (req, res, next) => {
  try {
    const index = parseInt(req.params.index);
    const cart = await cartService.updateItem(req.user._id, index, parseInt(req.body.quantity));
    res.success(cart, 'Cart updated');
  } catch (err) {
    next(err);
  }
};

exports.removeItem = async (req, res, next) => {
  try {
    const index = parseInt(req.params.index);
    const cart = await cartService.removeItem(req.user._id, index);
    res.success(cart, 'Item removed');
  } catch (err) {
    next(err);
  }
};

exports.clearCart = async (req, res, next) => {
  try {
    const result = await cartService.clearCart(req.user._id);
    res.success(result, 'Cart cleared');
  } catch (err) {
    next(err);
  }
};

exports.getSummary = async (req, res, next) => {
  try {
    const summary = await cartService.getSummary(req.user._id);
    res.success(summary, 'Summary retrieved');
  } catch (err) {
    next(err);
  }
};
