import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { env } from "./config/env.js";
import authRoutes from "./routes/authRoutes.js";
import { notFound,errorHandler } from "./middleware/errorHandler.js";
import captureRoutes from "./routes/captureRoutes.js";
import { requireTrustedOrigin } from "./middleware/security.js";
import goalRoutes from "./routes/goalRoutes.js";
import projectRoutes from "./routes/projectRoutes.js";
import { isTrustedOrigin } from "./middleware/security.js";


const app=express();
app.disable("x-powered-by");
app.use(helmet());
app.use(cors({
  origin(origin, callback) {
    if (!origin || isTrustedOrigin(origin)) return callback(null, true);
    return callback(null, false);
  },
  credentials:true,
  methods:["GET","POST","PATCH","PUT","DELETE","OPTIONS"],
  allowedHeaders:["Content-Type","Authorization"],
}));
app.use(express.json({limit:"1mb"}));
app.use(cookieParser());
app.use(requireTrustedOrigin);
app.get("/api/v1/health",(req,res)=>res.json({success:true,message:"My Life OS API is running.",timestamp:new Date().toISOString()}));
app.use("/api/v1/captures", captureRoutes);
app.use("/api/v1/goals", goalRoutes);
app.use("/api/v1/projects", projectRoutes);
app.use("/api/v1/auth",authRoutes);
app.use(notFound);app.use(errorHandler);
export default app;
