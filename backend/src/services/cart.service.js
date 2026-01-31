const Cart = require('../models/Cart');
const MenuItem = require('../models/MenuItem');
const { NotFoundError } = require('../middleware/errorHandler');

const getCart = async (userId) => {
  let cart = await Cart.findOne({ userId }).populate('items.menuItemId', 'name price image isAvailable restaurantId');
  if (!cart) cart = await Cart.create({ userId, items: [] });
  return cart;
};

const addItem = async (userId, { menuItemId, quantity = 1, variant, addons }) => {
  const menuItem = await MenuItem.findById(menuItemId);
  if (!menuItem || menuItem.deletedAt) throw new NotFoundError('Menu item');
  if (!menuItem.isAvailable) throw new NotFoundError('Item not available');

  let cart = await Cart.findOne({ userId });
  if (!cart) cart = await Cart.create({ userId, items: [] });

  const price = menuItem.price + (addons && addons.length ? addons.reduce((s, a) => s + (a.price || 0), 0) : 0);
  const existing = cart.items.find(
    i => i.menuItemId.toString() === menuItemId && i.variant === (variant || '') && JSON.stringify(i.addons || []) === JSON.stringify(addons || [])
  );
  if (existing) {
    existing.quantity += quantity;
    existing.price = price;
  } else {
    cart.items.push({
      menuItemId,
      name: menuItem.name,
      quantity,
      price,
      variant: variant || '',
      addons: addons || [],
      restaurantId: menuItem.restaurantId
    });
  }
  await cart.save();
  return cart;
};

const updateItem = async (userId, itemIndex, quantity) => {
  const cart = await Cart.findOne({ userId });
  if (!cart || !cart.items[itemIndex]) throw new NotFoundError('Cart item');
  if (quantity <= 0) {
    cart.items.splice(itemIndex, 1);
  } else {
    cart.items[itemIndex].quantity = quantity;
  }
  await cart.save();
  return cart;
};

const removeItem = async (userId, itemIndex) => {
  const cart = await Cart.findOne({ userId });
  if (!cart || !cart.items[itemIndex]) throw new NotFoundError('Cart item');
  cart.items.splice(itemIndex, 1);
  await cart.save();
  return cart;
};

const clearCart = async (userId) => {
  const cart = await Cart.findOne({ userId });
  if (cart) {
    cart.items = [];
    await cart.save();
  }
  return { items: [] };
};

const getSummary = async (userId) => {
  const cart = await getCart(userId);
  const subtotal = cart.items.reduce((s, i) => s + i.price * i.quantity, 0);
  const restaurantIds = [...new Set(cart.items.map(i => i.restaurantId && i.restaurantId.toString()).filter(Boolean))];
  return {
    itemCount: cart.items.reduce((s, i) => s + i.quantity, 0),
    subtotal,
    restaurantCount: restaurantIds.length,
    items: cart.items
  };
};

module.exports = { getCart, addItem, updateItem, removeItem, clearCart, getSummary };
