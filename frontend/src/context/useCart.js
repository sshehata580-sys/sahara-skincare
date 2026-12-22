import { createContext, useContext } from "react";

export const CartContext = createContext();

// Gives any component the items, dispatch, itemCount and total
export const useCart = () => useContext(CartContext);