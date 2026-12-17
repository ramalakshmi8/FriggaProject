import React from "react";
import { motion } from "motion/react";
import { FaRegTimesCircle } from "react-icons/fa";
import { useDispatch } from "react-redux";
import { getCurrentUser } from "../services/api";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
// import { useDispatch } from "react-redux";
const PaymentFailure = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  useEffect(() => {
    getCurrentUser(dispatch);
  }, [dispatch]);
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-4 gap-4 bg-gray-50">
      <motion.div
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 360 }}
        transition={{
          duration: 0.8,
          easeOut: 0.6,
        }}
        className="text-red-500 text-6xl "
      >
        <FaRegTimesCircle />
      </motion.div>
      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="text-2xl font-bold text-red-600"
      >
        Payment Failed! Try again!
      </motion.h1>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="text-sm text-gray-500 text-center"
      >
        Your card was not completed or the checkout was cancelled. No credits were added.
      </motion.p>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="mt-2 flex flex-wrap justify-center gap-3"
      >
        <button
          type="button"
          onClick={() => navigate("/pricing")}
          className="rounded-lg bg-red-600 px-5 py-2.5 font-semibold text-white hover:bg-red-700"
        >
          Try payment again
        </button>
        <button
          type="button"
          onClick={() => navigate("/")}
          className="rounded-lg border border-gray-300 bg-white px-5 py-2.5 font-semibold text-gray-700 hover:bg-gray-100"
        >
          Return home
        </button>
      </motion.div>
    </main>
  );
};

export default PaymentFailure;
