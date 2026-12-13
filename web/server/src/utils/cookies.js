import { env } from "../config/env.js";
const options={httpOnly:true,secure:env.COOKIE_SECURE,sameSite:env.COOKIE_SAME_SITE,path:"/api/v1/auth",maxAge:30*24*60*60*1000};
export const setRefreshCookie=(res,token)=>res.cookie("lifeos_refresh",token,options);
export const clearRefreshCookie=res=>res.clearCookie("lifeos_refresh",{httpOnly:true,secure:env.COOKIE_SECURE,sameSite:env.COOKIE_SAME_SITE,path:"/api/v1/auth"});
