import { createContext, useContext, useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from './AuthContext';
import apiClient from '../services/apiClient';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('vana_cart') || '[]');
    } catch { return []; }
  });

  // Sync user's cart on login if local cart is empty
  useEffect(() => {
    if (user && user.cart && user.cart.length > 0) {
      setItems((prev) => {
        if (prev.length === 0) {
          return user.cart.map((c) => ({
            ...c.book,
            id: c.book?._id || c.book?.id,
            qty: c.qty
          })).filter(c => c.id);
        }
        return prev;
      });
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem('vana_cart', JSON.stringify(items));
    
    if (user) {
      const syncToDB = async () => {
        try {
          await apiClient.put('/api/users/me/cart', { cart: items });
        } catch (error) {
          console.error('Lỗi đồng bộ giỏ hàng:', error);
        }
      };
      const timeout = setTimeout(syncToDB, 1000);
      return () => clearTimeout(timeout);
    }
  }, [items, user]);


  const addToCart = (book, quantity = 1) => {
    const bId = book._id || book.id;
    setItems((prev) => {
      const exists = prev.find((i) => (i._id || i.id) === bId);
      if (exists) return prev.map((i) => (i._id || i.id) === bId ? { ...i, qty: i.qty + quantity } : i);
      return [...prev, { ...book, id: bId, qty: quantity }];
    });
    toast.success(`Đã thêm "${book.title}" vào giỏ`, { icon: '📚' });
  };

  const removeFromCart = (id) => setItems((prev) => prev.filter((i) => (i._id || i.id) !== id));

  const updateQty = (id, qty) => {
    if (qty < 1) return removeFromCart(id);
    setItems((prev) => prev.map((i) => (i._id || i.id) === id ? { ...i, qty } : i));
  };

  const clearCart = () => setItems([]);

  const totalItems = items.reduce((s, i) => s + i.qty, 0);
  const totalPrice = items.reduce((s, i) => s + i.price * i.qty, 0);

  return (
    <CartContext.Provider value={{ items, addToCart, removeFromCart, updateQty, clearCart, totalItems, totalPrice }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
