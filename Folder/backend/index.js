import dotenv from "dotenv";
dotenv.config();
import express from "express";
import mongoose from "mongoose";

import cookieParser from "cookie-parser";

import connectDb from "./utils/connectDb.js";
import authRouter from "./routes/auth.route.js";
import userRouter from "./routes/user.route.js";
import notesRouter from "./routes/generate.route.js";
import pdfRouter from "./routes/pdf.route.js";
import creditRouter from "./routes/credits.route.js";
import { stripeWebhook } from "./controllers/credits.controller.js";
import cors from "cors";
const port = process.env.PORT || 5000;
const app = express();
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.post(
  "/api/credits/webhook",
  express.raw({
    type: "application/json",
  }),
  stripeWebhook,
);
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      return callback(new Error("Origin not allowed"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  }),
);
app.use(express.json({limit:'1mb'}));
app.use((req,res,next)=>{if(['POST','PUT','DELETE','PATCH'].includes(req.method)&&req.headers.origin&&!allowedOrigins.includes(req.headers.origin))return res.status(403).json({message:'Origin rejected'});next();});
const buckets=new Map();setInterval(()=>{for(const [k,v] of buckets)if(v.until<Date.now())buckets.delete(k);},60000).unref();app.use('/api',(req,res,next)=>{let v=buckets.get(req.ip);if(!v||v.until<Date.now()){v={count:0,until:Date.now()+60000};buckets.set(req.ip,v);}if(++v.count>120)return res.status(429).json({message:'Too many requests'});next();});
app.use(cookieParser());

app.get("/", (req, res) => {
  res.send("exam notes vackend running");
});
app.use("/api/auth", authRouter);
app.use("/api/user", userRouter);
app.use("/api/notes", notesRouter);
app.use("/api/pdf", pdfRouter);
app.use("/api/credit", creditRouter);

app.use((err,req,res,next)=>{if(res.headersSent)return next(err);res.status(err.status||500).json({message:'Request failed'});});
if(!process.env.MONGODB_URL||!process.env.FIREBASE_API_KEY||!process.env.JWT_SECRET||process.env.JWT_SECRET.length<32)throw Error('Configure MongoDB, Firebase and JWT secret (32+ characters)');
await connectDb();app.listen(port,()=>console.log(`Server listening on ${port}`));
