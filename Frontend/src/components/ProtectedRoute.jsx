import { Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { clearAuthStorage, isTokenExpired } from "../utils/auth.js";

const ProtectedRoute = ({ children }) => {
  const [loading, setLoading] = useState(true);
  const [isAuth, setIsAuth] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!isTokenExpired(token)) {
      setIsAuth(true);
    } else {
      clearAuthStorage();
      setIsAuth(false);
    }

    setLoading(false);
  }, []);

  if (loading) {
    return (
      <div style={{ minHeight: "100dvh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        Loading...
      </div>
    );
  }

  return isAuth ? children : <Navigate to="/" replace />;
};

export default ProtectedRoute;
