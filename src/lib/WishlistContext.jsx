import React, { createContext, useContext, useState, useCallback } from 'react';

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const [wishlist, setWishlist] = useState(() => {
    try { return JSON.parse(localStorage.getItem('galfering_wishlist') || '[]'); }
    catch { return []; }
  });

  const save = (items) => {
    setWishlist(items);
    localStorage.setItem('galfering_wishlist', JSON.stringify(items));
  };

  const toggle = useCallback((product) => {
    setWishlist(prev => {
      const exists = prev.find(p => p.id === product.id);
      const next = exists ? prev.filter(p => p.id !== product.id) : [...prev, product];
      localStorage.setItem('galfering_wishlist', JSON.stringify(next));
      return next;
    });
  }, []);

  const isWishlisted = useCallback((id) => wishlist.some(p => p.id === id), [wishlist]);

  return (
    <WishlistContext.Provider value={{ wishlist, toggle, isWishlisted }}>
      {children}
    </WishlistContext.Provider>
  );
}

export const useWishlist = () => useContext(WishlistContext);