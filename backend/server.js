const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const http = require("http");
const connectDB = require("./dbs/database.js");
const initializeSocket = require("./utils/socket.js");
const errorHandler = require("./middlewares/errorHandler.js");

const app = express();
const allowedOrigins = (process.env.CLIENT_ORIGINS || process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim());
app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json());
app.use(cookieParser());

app.use(require("./routes/auth.js"));
app.use(require("./routes/profile.js"));
app.use(require("./routes/request.js"));
app.use(require("./routes/users.js"));
app.use(require("./routes/chat.js"));
app.use((req, res) => {
    res.status(404).json({ success: false, message: "Route not found", data: null });
});
app.use(errorHandler);

const server = http.createServer(app);
initializeSocket(server);

const startServer = async () => {
    await connectDB();
    const port = Number(process.env.PORT) || 7777;
    server.listen(port, () => console.log(`Server started on port ${port}`));
};

startServer().catch((err) => {
    console.error("Server failed to start:", err.message);
    process.exit(1);
});
