import { createContext, useContext } from "react";

export const AuthContext = createContext();

// Gives any component the user, token, register, login and logout
export const useAuth = () => useContext(AuthContext);
