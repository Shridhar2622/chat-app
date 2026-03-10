import express from "express";
import { app, server } from "./socket/socket.js";

// Basic health-check route
app.get("/", (req, res) => {
    res.send("Socket.io server is running!");
});

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
    console.log(`Server is listening on port ${PORT}`);
});
