import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { User } from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";
export const requireAuth=asyncHandler(async(req,res,next)=>{
 const header=req.headers.authorization||"";
 const token=header.startsWith("Bearer ")?header.slice(7):null;
 if(!token)return res.status(401).json({success:false,message:"Authentication required."});
 let payload;
 try{payload=jwt.verify(token,env.JWT_ACCESS_SECRET);}catch{return res.status(401).json({success:false,message:"Invalid or expired access token."});}
 const user=await User.findById(payload.sub).select("_id name email avatarUrl isActive");
 if(!user||!user.isActive)return res.status(401).json({success:false,message:"Account unavailable."});
 req.user=user;next();
});
