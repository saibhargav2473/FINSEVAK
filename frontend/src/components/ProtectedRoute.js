import React from 'react';
import { Navigate } from 'react-router-dom';

function ProtectedRoute({ children }) {
  const token = localStorage.getItem('finsevak_token');
  const isGuest = localStorage.getItem('finsevak_guest') === 'true';
  if (!token && !isGuest) {
    return <Navigate to="/" replace />;
  }
  return children;
}

export default ProtectedRoute;


