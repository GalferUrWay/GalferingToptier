import React, { createContext, useContext, useState, useCallback } from 'react';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [cart, setCart] = useState(() => {
    try { return JSON.parse(localStorage.getItem('galfering_cart') || '[]'); }
    catch { return []; }
  });

  const persist = (items) => {
    setCart(items);
    localStorage.setItem('galfering_cart', JSON.stringify(items));
  };

  const addToCart = useCallback((product, size = '', color = '') => {
    setCart(prev => {
      const key = `${product.id}-${size}-${color}`;
      const exists = prev.find(i => i.key === key);
      const next = exists
        ? prev.map(i => i.key === key ? { ...i, qty: i.qty + 1 } : i)
        : [...prev, { key, product, size, color, qty: 1 }];
      localStorage.setItem('galfering_cart', JSON.stringify(next));
      return next;
    });
  }, []);

  const removeFromCart = useCallback((key) => {
    setCart(prev => {
      const next = prev.filter(i => i.key !== key);
      localStorage.setItem('galfering_cart', JSON.stringify(next));
      return next;
    });
  }, []);

  const updateQty = useCallback((key, qty) => {
    setCart(prev => {
      const next = qty < 1 ? prev.filter(i => i.key !== key) : prev.map(i => i.key === key ? { ...i, qty } : i);
      localStorage.setItem('galfering_cart', JSON.stringify(next));
      return next;
    });
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    localStorage.removeItem('galfering_cart');
  }, []);

  const cartCount = cart.reduce((sum, i) => sum + i.qty, 0);
  const cartTotal = cart.reduce((sum, i) => sum + (i.product.price * i.qty), 0);

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, updateQty, clearCart, cartCount, cartTotal }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);