const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const { Server } = require("socket.io");
const { Chat } = require("../models/chat.js");
const User = require("../models/user.js");

const getCookieValue = (cookieHeader, name) => {
    const cookie = cookieHeader?.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${name}=`));
    return cookie ? decodeURIComponent(cookie.slice(name.length + 1)) : null;
};

const getRoomId = (userId, targetUserId) => crypto
    .createHash("sha256")
    .update([userId.toString(), targetUserId.toString()].sort().join("_"))
    .digest("hex");

const initializeSocket = (httpServer) => {
    const allowedOrigins = (process.env.CLIENT_ORIGINS || process.env.CLIENT_URL || "http://localhost:5173")
        .split(",")
        .map((origin) => origin.trim());
    const io = new Server(httpServer, { cors: { origin: allowedOrigins, credentials: true } });

    io.use((socket, next) => {
        try {
            const token = getCookieValue(socket.handshake.headers.cookie, "token");
            if (!token) throw new Error("Please login to use chat");
            const user = jwt.verify(token, process.env.JWT_SECRET_KEY);
            socket.userId = user._id;
            next();
        } catch (err) {
            next(new Error("Authentication required"));
        }
    });

    io.on("connection", (socket) => {
        socket.on("joinChat", ({ targetUserId } = {}) => {
            if (!targetUserId) return;
            socket.join(getRoomId(socket.userId, targetUserId));
        });

        socket.on("sendMessage", async ({ targetUserId, text } = {}) => {
            if (!targetUserId || typeof text !== "string" || !text.trim()) return;
            try {
                let chat = await Chat.findOne({ participants: { $all: [socket.userId, targetUserId] } });
                if (!chat) chat = new Chat({ participants: [socket.userId, targetUserId], messages: [] });
                chat.messages.push({ senderId: socket.userId, text: text.trim() });
                await chat.save();
                const sender = await User.findById(socket.userId).select("firstName lastName");
                io.to(getRoomId(socket.userId, targetUserId)).emit("messageReceived", {
                    senderId: socket.userId,
                    firstName: sender.firstName,
                    lastName: sender.lastName,
                    text: text.trim(),
                });
            } catch (err) {
                console.error("Could not send chat message:", err.message);
            }
        });
    });

    return io;
};

module.exports = initializeSocket;
