// // components/PrivateRoute.jsx

import { Navigate } from "react-router-dom";
import { getToken } from "../utills/auth";

const PrivateRoute = ({ children }) => {
  const token = getToken();

  if (!token) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default PrivateRoute;
