import { useEffect, useState, useCallback } from "react";
import { CartContext } from "./cart-context";
import { api } from "../services/api";

export function CartProvider({ children }) {
  const [cart, setCart] = useState(() => {
    try {
      const savedCart = JSON.parse(localStorage.getItem("storeCart")) || [];
      return Array.isArray(savedCart)
        ? savedCart
            .filter(
              (item) =>
                item &&
                typeof item._id === "string" &&
                Number.isFinite(Number(item.price)) &&
                Number(item.price) >= 0 &&
                Number.isFinite(Number(item.stock)) &&
                Number(item.stock) > 0 &&
                Number.isInteger(Number(item.quantity)) &&
                Number(item.quantity) > 0
            )
            .map((item) => ({
              ...item,
              price: Number(item.price),
              stock: Number(item.stock),
              quantity: Math.min(Number(item.quantity), Number(item.stock), 100),
            }))
        : [];
    } catch {
      return [];
    }
  });

  const [cartNotice, setCartNotice] = useState("");

  // Persist cart to localStorage
  useEffect(() => {
    try {
      localStorage.setItem("storeCart", JSON.stringify(cart));
    } catch (err) {
      console.error("Failed to persist cart to localStorage:", err);
    }
  }, [cart]);

  // Synchronize and validate cart against live backend inventory
  const syncCartWithServer = useCallback(async () => {
    if (!cart.length) return;

    try {
      const data = await api.products("?limit=100");
      const liveProducts = data.products || [];
      const liveMap = new Map(liveProducts.map((p) => [p._id, p]));

      setCart((current) => {
        let removedAny = false;
        const valid = [];

        for (const item of current) {
          const live = liveMap.get(item._id);
          if (live && live.isActive && live.stock > 0) {
            valid.push({
              ...item,
              name: live.name,
              price: Number(live.price),
              stock: Number(live.stock),
              image: live.image,
              quantity: Math.min(item.quantity, live.stock, 100),
            });
          } else {
            removedAny = true;
          }
        }

        if (removedAny) {
          setCartNotice("Unavailable items in your bag have been removed.");
          setTimeout(() => setCartNotice(""), 5000);
          return valid;
        }

        return current;
      });
    } catch {
      // Offline or network error - keep local cart
    }
  }, [cart.length]);

  // Run on mount to cleanse any stale product IDs
  useEffect(() => {
    syncCartWithServer();
  }, [syncCartWithServer]);

  function addToCart(product, quantity = 1) {
    if (!product || !product._id) return false;

    const stock = Number(product.stock);
    const requestedQuantity = Number(quantity);

    if (
      !Number.isInteger(requestedQuantity) ||
      requestedQuantity < 1 ||
      !Number.isFinite(stock) ||
      stock < 1
    ) {
      return false;
    }

    const maxAllowed = Math.min(stock, 100);

    setCart((current) => {
      const existing = current.find((item) => item._id === product._id);

      if (existing) {
        const nextQuantity = Math.min(existing.quantity + requestedQuantity, maxAllowed);
        return current.map((item) =>
          item._id === product._id
            ? {
                ...item,
                name: product.name,
                price: Number(product.price),
                image: product.image,
                stock,
                quantity: nextQuantity,
              }
            : item
        );
      }

      return [
        ...current,
        {
          _id: product._id,
          name: product.name,
          price: Number(product.price),
          image: product.image,
          stock,
          quantity: Math.min(requestedQuantity, maxAllowed),
        },
      ];
    });

    return true;
  }

  function updateQuantity(id, quantity) {
    const requestedQuantity = Number(quantity);

    setCart((current) =>
      current.map((item) => {
        if (item._id !== id) return item;
        const maxLimit = Math.min(item.stock, 100);
        const newQty = Math.max(1, Math.min(requestedQuantity || 1, maxLimit));
        return { ...item, quantity: newQty };
      })
    );
  }

  function removeFromCart(id) {
    setCart((current) => current.filter((item) => item._id !== id));
  }

  function clearCart() {
    setCart([]);
  }

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        totalItems,
        totalPrice,
        syncCartWithServer,
        cartNotice,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
