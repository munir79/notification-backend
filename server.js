import http from "http";
import dotenv from "dotenv";
import connectDB from "./src/config/db.js";
import app from "./app.js";
import { initSocket } from "./src/socket/socket.js";

// .env ফাইল থেকে environment variables লোড করছি (JWT_SECRET, PORT, MONGODB_URL ইত্যাদি)
dotenv.config();

const PORT = process.env.PORT || 5000;

// -----------------------------------------------------
// Express app কে raw HTTP server দিয়ে wrap করছি
// কারণ Socket.io Express app এর সাথে সরাসরি bind হয় না,-
// একে http server লাগে
// -----------------------------------------------------
const server = http.createServer(app);

// Socket.io কে এই HTTP server এর সাথে যুক্ত করছি
initSocket(server);

// -----------------------------------------------------
// প্রথমে DB connect করছি, সফল হলেই তারপর server.listen() চালাচ্ছি
// এভাবে করলে DB connection fail করলে server ভুলভাবে চালু হবে না
// -----------------------------------------------------
const startServer = async () => {
  try {
    await connectDB();

    server.listen(PORT, () => {
      console.log(`🚀 Server is running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("❌ Server failed to start:", error.message);
    process.exit(1);
  }
};

startServer();