'use client';
import { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([]);
  const [cookId, setCookId] = useState(null);

  useEffect(() => {
    const savedCart = localStorage.getItem('homefeast_cart');
    const savedCook = localStorage.getItem('homefeast_cart_cook');
    if (savedCart) setCartItems(JSON.parse(savedCart));
    if (savedCook) setCookId(savedCook);
  }, []);

  useEffect(() => {
    localStorage.setItem('homefeast_cart', JSON.stringify(cartItems));
    if (cookId) {
      localStorage.setItem('homefeast_cart_cook', cookId);
    } else {
      localStorage.removeItem('homefeast_cart_cook');
    }
  }, [cartItems, cookId]);

  const addToCart = (item, cook) => {
    // If adding an item from a different cook, clear the cart first
    if (cookId && cookId !== cook) {
      if (!window.confirm("Adding this item will clear your current cart from another cook. Proceed?")) {
        return;
      }
      setCartItems([]);
      setCookId(cook);
    } else if (!cookId) {
      setCookId(cook);
    }

    setCartItems(prev => {
      const existing = prev.find(i => i.menuItem === item._id);
      if (existing) {
        return prev.map(i => i.menuItem === item._id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, {
        menuItem: item._id,
        dish_name: item.dish_name,
        price: item.price,
        image_url: item.image_url,
        quantity: 1
      }];
    });
  };

  const removeFromCart = (itemId) => {
    setCartItems(prev => prev.filter(i => i.menuItem !== itemId));
    if (cartItems.length === 1) {
      setCookId(null);
    }
  };

  const updateQuantity = (itemId, quantity) => {
    if (quantity < 1) {
      removeFromCart(itemId);
      return;
    }
    setCartItems(prev => prev.map(i => i.menuItem === itemId ? { ...i, quantity } : i));
  };

  const clearCart = () => {
    setCartItems([]);
    setCookId(null);
  };

  const cartTotal = cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <CartContext.Provider value={{
      cartItems,
      cookId,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      cartTotal,
      cartCount
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
