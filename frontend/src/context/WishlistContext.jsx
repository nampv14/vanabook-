import { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import apiClient from '../services/apiClient';

const WishlistContext = createContext();

export function WishlistProvider({ children }) {
  const { user } = useAuth();
  const [items, setItems] = useState(() => {
    try {
      const localData = localStorage.getItem('vana_wish');
      return localData ? JSON.parse(localData) : [];
    } catch {
      return [];
    }
  });

  // Sync user's wishlist on login
  useEffect(() => {
    if (user && user.wishlist && user.wishlist.length > 0) {
      setItems(prev => {
        if (prev.length === 0) {
          return user.wishlist.map(w => ({
            ...w,
            id: w._id || w.id
          })).filter(w => w.id);
        }
        return prev;
      });
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem('vana_wish', JSON.stringify(items));
    
    if (user) {
      const syncToDB = async () => {
        try {
          await apiClient.put('/api/users/me/wishlist', { 
            wishlist: items.map(i => i._id || i.id).filter(id => id)
          });
        } catch (error) {
          console.error('Lỗi đồng bộ wishlist:', error);
        }
      };
      const timeout = setTimeout(syncToDB, 1000);
      return () => clearTimeout(timeout);
    }
  }, [items, user]);

  const toggle = (book) => {
    const bId = book._id || book.id;
    setItems((prev) => {
      const exists = prev.some((item) => (item._id || item.id) === bId);
      if (exists) {
        return prev.filter((item) => (item._id || item.id) !== bId);
      } else {
        return [...prev, { ...book, id: bId }];
      }
    });
  };

  const isWishlisted = (id) => {
    return items.some((item) => (item._id || item.id) === id);
  };

  const removeFromWishlist = (id) => {
    setItems((prev) => prev.filter((item) => (item._id || item.id) !== id));
  };

  return (
    <WishlistContext.Provider value={{ items, toggle, isWishlisted, removeFromWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
}

export const useWishlist = () => useContext(WishlistContext);
