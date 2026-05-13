import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";

// Usage: const { user, token, login, logout, isLoggedIn } = useAuth();
const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
};

export default useAuth;