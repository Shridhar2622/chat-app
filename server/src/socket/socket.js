import { Server } from "socket.io";
import http from "http";
import express from "express";

let users=[];
let messages=[];


const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

io.on("connection", (socket) => {
    
    users.push(socket.id);
    //socket emit
      io.emit("user_joined",{users:users,id:socket.id});
      io.emit("sent_message",messages);

    socket.on("message",(data)=>{
        if(data.reciever)
        {
            const newData={message:data.message,id:socket.id,reciever:data.reciever}
            messages.push(newData);
        }else
        {
            const newData={message:data.message,id:socket.id,reciever:"everyone"}
            messages.push(newData);
        }

        if(data.sendId)
        {
            io.to([data.reciever,socket.id]).emit("sent_message",messages);
        }
       else
       {
        io.emit("sent_message",messages);
       }
    })
    socket.on("disconnect", () => {
        users=users.filter((data)=> data!=socket.id)
        io.emit("user_left",{users:users,id:socket.id});
     
    });
});

export { app, io, server };
