import jwt from "jsonwebtoken";
import crypto from "node:crypto";
import { env } from "../config/env.js";
export const createAccessToken=id=>jwt.sign({sub:id},env.JWT_ACCESS_SECRET,{expiresIn:env.JWT_ACCESS_EXPIRES_IN});
export const createRefreshToken=id=>jwt.sign(
  {sub:id,type:"refresh",jti:crypto.randomUUID()},
  env.JWT_REFRESH_SECRET,
  {expiresIn:env.JWT_REFRESH_EXPIRES_IN}
);
export const hashToken=token=>crypto.createHash("sha256").update(token).digest("hex");
export const verifyRefreshToken=token=>jwt.verify(token,env.JWT_REFRESH_SECRET);
