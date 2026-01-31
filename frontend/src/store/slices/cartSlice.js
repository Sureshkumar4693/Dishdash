import { createSlice } from '@reduxjs/toolkit';

const loadCart = () => {
  try {
    const cart = localStorage.getItem('cart');
    if (cart) return JSON.parse(cart);
  } catch (e) { }
  return [];
};

const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: loadCart() },
  reducers: {
    setCart: (state, action) => {
      state.items = action.payload;
      localStorage.setItem('cart', JSON.stringify(state.items));
    },
    addToCart: (state, action) => {
      const item = action.payload;

      // If quantity is negative, decrease quantity
      if (item.quantity && item.quantity < 0) {
        const existing = state.items.find(i => i.id === item.id);
        if (existing) {
          existing.quantity += item.quantity;
          if (existing.quantity <= 0) {
            state.items = state.items.filter(i => i.id !== item.id);
          }
        }
      } else {
        // Add or increase quantity
        const existing = state.items.find(i => i.id === item.id);
        if (existing) {
          existing.quantity += item.quantity || 1;
        } else {
          state.items.push({ ...item, quantity: item.quantity || 1 });
        }
      }

      localStorage.setItem('cart', JSON.stringify(state.items));
    },
    updateQuantity: (state, action) => {
      const { id, quantity } = action.payload;
      const item = state.items.find(i => i.id === id);
      if (item) {
        item.quantity = quantity;
      }
      localStorage.setItem('cart', JSON.stringify(state.items));
    },
    removeFromCart: (state, action) => {
      state.items = state.items.filter(item => item.id !== action.payload);
      localStorage.setItem('cart', JSON.stringify(state.items));
    },
    clearCart: (state) => {
      state.items = [];
      localStorage.setItem('cart', JSON.stringify(state.items));
    }
  }
});

export const { setCart, addToCart, updateQuantity, removeFromCart, clearCart } = cartSlice.actions;
export default cartSlice.reducer;
