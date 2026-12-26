import bcrypt from "bcryptjs";
import { OAuth2Client } from "google-auth-library";
import { User } from "../models/User.js";
import { env } from "../config/env.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { createAccessToken,createRefreshToken,hashToken,verifyRefreshToken } from "../utils/tokens.js";
import { setRefreshCookie,clearRefreshCookie } from "../utils/cookies.js";
import { registerSchema,loginSchema,googleSchema } from "../validators/authSchemas.js";
const googleClient=new OAuth2Client();
const publicUser=user=>({id:user._id,name:user.name,email:user.email,avatarUrl:user.avatarUrl||""});
async function issueSession(user,res){
 const refreshToken=createRefreshToken(user._id.toString());
 user.refreshTokenHash=hashToken(refreshToken);await user.save();
 setRefreshCookie(res,refreshToken);
 return createAccessToken(user._id.toString());
}
export const register=asyncHandler(async(req,res)=>{
 const parsed=registerSchema.safeParse(req.body);
 if(!parsed.success)return res.status(400).json({success:false,message:"Invalid input.",errors:parsed.error.flatten().fieldErrors});
 const {name,email,password}=parsed.data,normalized=email.toLowerCase();
 if(await User.findOne({email:normalized}))return res.status(409).json({success:false,message:"Email is already registered."});
 const user=await User.create({name,email:normalized,passwordHash:await bcrypt.hash(password,12)});
 const accessToken=await issueSession(user,res);
 res.status(201).json({success:true,message:"Account created.",data:{user:publicUser(user),accessToken}});
});
export const login=asyncHandler(async(req,res)=>{
 const parsed=loginSchema.safeParse(req.body);
 if(!parsed.success)return res.status(400).json({success:false,message:"Invalid email or password."});
 const user=await User.findOne({email:parsed.data.email.toLowerCase()}).select("+passwordHash");
 if(!user||!user.passwordHash||!(await bcrypt.compare(parsed.data.password,user.passwordHash)))return res.status(401).json({success:false,message:"Invalid email or password."});
 if(!user.isActive)return res.status(403).json({success:false,message:"Account is disabled."});
 const accessToken=await issueSession(user,res);
 res.json({success:true,data:{user:publicUser(user),accessToken}});
});
export const googleLogin=asyncHandler(async(req,res)=>{
 if(!env.GOOGLE_CLIENT_ID)return res.status(503).json({success:false,message:"Google login is not configured yet."});
 const parsed=googleSchema.safeParse(req.body);
 if(!parsed.success)return res.status(400).json({success:false,message:"Google credential is required."});
 let ticket;
 try{ticket=await googleClient.verifyIdToken({idToken:parsed.data.credential,audience:env.GOOGLE_CLIENT_ID});}
 catch{return res.status(401).json({success:false,message:"Google credential could not be verified."});}
 const payload=ticket.getPayload();
 if(!payload?.sub||!payload.email||!payload.email_verified)return res.status(401).json({success:false,message:"A verified Google account is required."});
 const email=payload.email.toLowerCase();
 let user=await User.findOne({$or:[{googleId:payload.sub},{email}]});
 if(user){
  if(user.googleId&&user.googleId!==payload.sub)return res.status(409).json({success:false,message:"This email is linked to another Google account."});
  user.googleId=payload.sub;if(!user.avatarUrl&&payload.picture)user.avatarUrl=payload.picture;await user.save();
 }else user=await User.create({name:payload.name||email.split("@")[0],email,googleId:payload.sub,avatarUrl:payload.picture||""});
 if(!user.isActive)return res.status(403).json({success:false,message:"Account is disabled."});
 const accessToken=await issueSession(user,res);
 res.json({success:true,data:{user:publicUser(user),accessToken}});
});
export const refresh=asyncHandler(async(req,res)=>{
 const token=req.cookies.lifeos_refresh;
 if(!token)return res.status(401).json({success:false,message:"Refresh session missing."});
 let payload;try{payload=verifyRefreshToken(token);}catch{clearRefreshCookie(res);return res.status(401).json({success:false,message:"Refresh session expired. Please log in again."});}
 const user=await User.findById(payload.sub).select("+refreshTokenHash");
 if(!user||!user.isActive||!user.refreshTokenHash||user.refreshTokenHash!==hashToken(token)){clearRefreshCookie(res);return res.status(401).json({success:false,message:"Refresh session is no longer valid."});}
 const accessToken=await issueSession(user,res);
 res.json({success:true,data:{user:publicUser(user),accessToken}});
});
export const logout=asyncHandler(async(req,res)=>{
 const token=req.cookies.lifeos_refresh;
 if(token){try{const payload=verifyRefreshToken(token);await User.findByIdAndUpdate(payload.sub,{$unset:{refreshTokenHash:1}});}catch{}}
 clearRefreshCookie(res);res.json({success:true,message:"Logged out."});
});
export const me=asyncHandler(async(req,res)=>res.json({success:true,data:{user:publicUser(req.user)}}));
