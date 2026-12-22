import { createContext, useContext } from "react";

export const WishlistContext = createContext();

// Gives any component the wishlist products, isSaved and toggle
export const useWishlist = () => useContext(WishlistContext);