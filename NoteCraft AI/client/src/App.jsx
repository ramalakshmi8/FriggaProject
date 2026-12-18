import React, { useEffect } from "react";
import { Route, Routes } from "react-router-dom";
import Home from "./pages/Home";
import Auth from "./pages/Auth";
import History from "./pages/History";
import Notes from "./pages/Notes";
import Pricing from "./pages/Pricing";
import { getCurrentUser } from "./services/api.js";
import { useDispatch, useSelector } from "react-redux";
import { Navigate } from "react-router-dom";
import PaymentSuccess from "./pages/PaymentSuccess";
import PaymentFailure from "./pages/PaymentFailure";

export const serverUrl = import.meta.env.VITE_API_URL || "http://localhost:5000";

export const App = () => {
  const dispatch = useDispatch();
  const [ready,setReady]=React.useState(false);
  useEffect(() => {
    getCurrentUser(dispatch).finally(()=>setReady(true));
  }, [dispatch]);
  const { userData } = useSelector((state) => state.user);
  if(!ready)return <main>Loading session…</main>;
  return (
    <>
      <Routes>
        <Route
          path="/"
          element={userData ? <Home /> : <Navigate to="/auth" replace />}
        />
        <Route
          path="/auth"
          element={userData ? <Navigate to="/" replace /> : <Auth />}
        />
        <Route
          path="/history"
          element={userData ? <History /> : <Navigate to="/auth" replace />}
        />
        <Route
          path="/notes"
          element={userData ? <Notes /> : <Navigate to="/auth" replace />}
        />

        <Route
          path="/pricing"
          element={userData ? <Pricing /> : <Navigate to="/auth" replace />}
        />

        <Route path="/payment-success" element={<PaymentSuccess />} />
        <Route path="/payment-failed" element={<PaymentFailure />} />
      <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
};
