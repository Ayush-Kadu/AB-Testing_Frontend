import React, { ReactNode } from "react";
import { Navigate } from "react-router-dom";

interface AuthProps {
  children: ReactNode; // Define the children prop type
}

const Auth: React.FC<AuthProps> = ({ children }) => {
  const token = localStorage.getItem("authToken");
  if (!token) {
    return <Navigate to="/" />;
  }

  return <>{children}</>; // Wrap the children inside a fragment or return it directly
};

export default Auth;
