// src/components/GuestRoute.jsx
import { Navigate } from "react-router-dom";
import { getToken } from "../utills/auth"; //  Import the token check

const GuestRoute = ({ children }) => {
  const token = getToken();

  if (token) {
    return <Navigate to="/home" replace />;
  }

  return children;
};

export default GuestRoute;
