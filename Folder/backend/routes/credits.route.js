import express from "express";
import isAuth from "../middleware/isAuth.js";
import { createCreditsOrder, paymentStatus } from "../controllers/credits.controller.js";

const creditRouter = express.Router();
creditRouter.post("/order", isAuth, createCreditsOrder);
creditRouter.get("/status/:id",isAuth,paymentStatus);
export default creditRouter;
