// import React from "react";
// import { Navigate } from "react-router-dom";

// const ProtectedRoute = ({ children }) => {
//   const token = localStorage.getItem("token");

//   if (!token) {
//     return <Navigate to="/login" replace />;
//   }

//   return children;
// };

// export default ProtectedRoute;


import React from "react";
import { Navigate } from "react-router-dom";
import { isTokenValid } from "../utils/auth";

const ProtectedRoute = ({ children }) => {
  if (!isTokenValid()) {
    localStorage.clear(); // clear invalid token
    return <Navigate to="/login" replace />;
  }
  return children;
};

export default ProtectedRoute;
