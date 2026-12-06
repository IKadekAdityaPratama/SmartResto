import React, { createContext, useContext, useState } from 'react';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState([]);
  const [customerName, setCustomerName] = useState('Pelanggan Walk-in');
  const [orderType, setOrderType] = useState('dine-in'); // 'dine-in' or 'take-away'
  const [tableId, setTableId] = useState(null);
  const [tableNumber, setTableNumber] = useState('');
  const [orderNotes, setOrderNotes] = useState('');

  const addToCart = (menu) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.id === menu.id);
      if (existing) {
        if (existing.qty >= menu.stok_tersedia) {
          return prev;
        }
        return prev.map((i) => (i.id === menu.id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { ...menu, qty: 1, itemNotes: '' }];
    });
  };

  const removeFromCart = (menuId) => {
    setItems((prev) => prev.filter((i) => i.id !== menuId));
  };

  const updateQty = (menuId, newQty) => {
    if (newQty <= 0) {
      removeFromCart(menuId);
      return;
    }
    setItems((prev) =>
      prev.map((i) => {
        if (i.id === menuId) {
          const validQty = Math.min(newQty, i.stok_tersedia || 999);
          return { ...i, qty: validQty };
        }
        return i;
      })
    );
  };

  const updateItemNotes = (menuId, notes) => {
    setItems((prev) =>
      prev.map((i) => (i.id === menuId ? { ...i, itemNotes: notes } : i))
    );
  };

  const clearCart = () => {
    setItems([]);
    setCustomerName('Pelanggan Walk-in');
    setTableId(null);
    setTableNumber('');
    setOrderNotes('');
  };

  const subtotal = items.reduce((sum, item) => sum + Number(item.harga) * item.qty, 0);
  const total = subtotal; // Can add tax if needed

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        removeFromCart,
        updateQty,
        updateItemNotes,
        clearCart,
        customerName,
        setCustomerName,
        orderType,
        setOrderType,
        tableId,
        setTableId,
        tableNumber,
        setTableNumber,
        orderNotes,
        setOrderNotes,
        subtotal,
        total,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
