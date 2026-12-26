import app from "./app.js";
import { env } from "./config/env.js";
import { connectDB } from "./config/db.js";
async function startServer(){
 try{
  await connectDB();
  const server=app.listen(env.PORT,()=>console.log(`My Life OS API running at http://localhost:${env.PORT}`));
  const shutdown=signal=>{console.log(`${signal} received. Closing server...`);server.close(()=>process.exit(0));};
  process.on("SIGTERM",()=>shutdown("SIGTERM"));process.on("SIGINT",()=>shutdown("SIGINT"));
 }catch(error){console.error("Server startup failed:",error);process.exit(1);}
}
startServer();
