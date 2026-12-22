import { useEffect, useState } from "react";
import api from "../api/api";
import { useAuth } from "./useAuth";
import { WishlistContext } from "./useWishlist";

const emptyList = { userId: null, products: [] };

export function WishlistProvider({ children }) {
  const { user } = useAuth();
  const userId = user?.id;
  const [saved, setSaved] = useState(emptyList); // the list, and whose list it is

  // Load the wishlist when a user logs in
  useEffect(() => {
    if (!userId) return;
    api
      .get("/wishlist")
      .then((res) => setSaved({ userId, products: res.data }))
      .catch(() => setSaved({ userId, products: [] }));
  }, [userId]);

  // Never show one user's list to another user
  const loading = Boolean(userId) && saved.userId !== userId;
  const products = userId && !loading ? saved.products : [];

  const isSaved = (productId) => products.some((p) => p._id === productId);

  // In the list? Remove it. Not in the list? Add it
  const toggle = async (product) => {
    if (isSaved(product._id)) {
      await api.delete(`/wishlist/${product._id}`);
      setSaved((old) => ({
        ...old,
        products: old.products.filter((p) => p._id !== product._id),
      }));
    } else {
      await api.post(`/wishlist/${product._id}`);
      setSaved((old) => ({ ...old, products: [...old.products, product] }));
    }
  };

  return (
    <WishlistContext.Provider value={{ products, loading, isSaved, toggle }}>
      {children}
    </WishlistContext.Provider>
  );
}