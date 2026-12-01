import { useContext } from "react";
import { AuthContext } from "../contexts/authContext";

function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth는 AuthProvider 안에서만 쓸 수 있어요");
  }
  return context;
}

export default useAuth;
