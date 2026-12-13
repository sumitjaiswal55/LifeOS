import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { env } from "./config/env.js";
import authRoutes from "./routes/authRoutes.js";
import { notFound,errorHandler } from "./middleware/errorHandler.js";
import captureRoutes from "./routes/captureRoutes.js";


const app=express();
app.disable("x-powered-by");
app.use(helmet());
app.use(cors({origin:env.CLIENT_URL,credentials:true,methods:["GET","POST","PATCH","PUT","DELETE","OPTIONS"],allowedHeaders:["Content-Type","Authorization"]}));
app.use(express.json({limit:"1mb"}));
app.use(express.urlencoded({extended:false,limit:"1mb"}));
app.use(cookieParser());
app.get("/api/v1/health",(req,res)=>res.json({success:true,message:"My Life OS API is running.",timestamp:new Date().toISOString()}));
app.use("/api/v1/captures", captureRoutes);
app.use("/api/v1/auth",authRoutes);
app.use(notFound);app.use(errorHandler);
export default app;
