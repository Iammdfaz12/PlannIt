import { useContext } from "react";
import { Navigate, Outlet } from "react-router-dom";
import UserContext from "../context/UserContext";

const Loading = () => (
  <p className="pt-20 text-center text-text-color">Loading...</p>
);

// Pages that need a signed-in user
export const PrivateRoute = () => {
  const { user, loading } = useContext(UserContext);
  if (loading) return <Loading />;
  return user ? <Outlet /> : <Navigate to="/" replace />;
};

// Sign in and sign up, which a signed-in user does not need
export const GuestRoute = () => {
  const { user, loading } = useContext(UserContext);
  if (loading) return <Loading />;
  return user ? <Navigate to="/task_management" replace /> : <Outlet />;
};
