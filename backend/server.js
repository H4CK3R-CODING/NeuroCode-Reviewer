import "dotenv/config";
import http from "http";
import app from "./src/app.js";
import { initSocket } from "./src/config/socket.js";
import connectDB from "./src/config/db.js";

const PORT = process.env.PORT || 3000;

const server = http.createServer(app);

// Attach Socket.io to the HTTP server
initSocket(server);

connectDB().then(() => {
  server.listen(PORT, () => {
    console.log(`✅ Server running on http://localhost:${PORT}`);
    console.log(`🔌 Socket.io ready`);
  });
});