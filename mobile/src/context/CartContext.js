import React, { createContext, useContext, useState } from 'react';

const CartContext = createContext();

export function CartProvider({ children }) {
  const [items, setItems] = useState([]); // [{ product, qty }]

  const addItem = (product, qty) => {
    const found = items.find((i) => i.product.id === product.id);
    if (found) {
      setItems(items.map((i) => (i.product.id === product.id ? { ...i, qty: i.qty + qty } : i)));
    } else {
      setItems([...items, { product, qty }]);
    }
  };
  const changeQty = (id, change) => {
    setItems(items.map((i) => (i.product.id === id ? { ...i, qty: i.qty + change } : i)).filter((i) => i.qty > 0));
  };
  const removeItem = (id) => setItems(items.filter((i) => i.product.id !== id));
  const clearCart = () => setItems([]);
  const count = items.reduce((sum, i) => sum + i.qty, 0);

  return (
    <CartContext.Provider value={{ items, addItem, changeQty, removeItem, clearCart, count }}>
      {children}
    </CartContext.Provider>
  );
}
export const useCart = () => useContext(CartContext);
