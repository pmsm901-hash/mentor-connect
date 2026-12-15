import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import helmet from "helmet";
import { createServer } from "http";
import { Server } from "socket.io";
import supabase from "./config/supabase.js";
import socketHandler from "./socket/socketHandler.js";

dotenv.config();

const app=express();
const httpServer=createServer(app);
app.use(helmet());

app.use(cors({
    origin:process.env.FRONTEND_URL,
    credentials:true
}));

app.use(express.json());

const io=new Server(httpServer,{
    cors:{
        origin:process.env.FRONTEND_URL,
        methods:["GET","POST"],
        credentials:true
    }
});

app.get("/",(req,res)=>{
    res.json({
        message:"MentorConnect API is running"
    });
});

app.get("/api/health",(req,res)=>{
    res.json({
        status:"success",
        message:"Backend is working"
    });
});

socketHandler(io,supabase);

const PORT=process.env.PORT || 5000;

httpServer.listen(PORT,()=>{
    console.log(`Server running on port ${PORT}`);
})