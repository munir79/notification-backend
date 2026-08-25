// import { initializeSocket } from "./socket.manager.js";

// export const socketHandler = (httpServer) => {
//   return initializeSocket(httpServer);
// };


import { Server } from "socket.io";
import { socketAuthMiddleware } from "./socketAuth.js";

// io variable টা module-level এ রাখছি
// যাতে অন্য ফাইল থেকেও (যেমন notification service) এটা access করতে পারি
let io;

// -----------------------------------------------------
// initSocket() ফাংশনটা server.js থেকে একবার call হবে
// এটা Socket.io কে আমাদের HTTP server এর সাথে যুক্ত করে
// -----------------------------------------------------
export const initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: "*", // Development এর জন্য "*" ঠিক আছে, production এ আপনার frontend URL বসাবেন
      methods: ["GET", "POST"],
    },
  });

  // প্রতিটা নতুন connection request প্রথমে এই middleware দিয়ে যাবে
  // token invalid হলে এখানেই connection আটকে যাবে
  io.use(socketAuthMiddleware);

  // -----------------------------------------------------
  // যখনই কোনো client সফলভাবে connect হবে, এই ব্লকটা রান হবে
  // -----------------------------------------------------
  io.on("connection", (socket) => {
    console.log(
      `✅ Socket connected -> userId: ${socket.userId}, role: ${socket.userRole}, socketId: ${socket.id}`
    );

    // -----------------------------------------------------
    // Room এ join করানো
    // Room মানে হলো socket.io এর একটা গ্রুপিং সিস্টেম
    // একই room এ থাকা সবাইকে একসাথে message পাঠানো যায়
    // -----------------------------------------------------

    // যদি এই user একজন admin হয়, তাকে "admin-room" এ ঢুকিয়ে দিচ্ছি
    // ফলে io.to("admin-room").emit(...) করলেই সব admin একসাথে পেয়ে যাবে
    if (socket.userRole === "admin") {
      socket.join("admin-room");
    }

    // প্রতিটা user এর নিজস্ব personal room বানাচ্ছি: "user-<তার id>" personal room 
    // এটা কাজে লাগবে যখন কোনো specific user কে targeted notification পাঠাতে হবে
    socket.join(`user-${socket.userId}`);

    // -----------------------------------------------------
    // Disconnect হ্যান্ডল করা
    // -----------------------------------------------------
    socket.on("disconnect", () => {
      console.log(`❌ Socket disconnected -> userId: ${socket.userId}`);
    });
  });

  console.log("🔌 Socket.io initialized");
};

// -----------------------------------------------------
// getIO() - অন্য ফাইল থেকে (যেমন notification.service.js)
// io instance ব্যবহার করার জন্য এই ফাংশন কাজে লাগবে
// -----------------------------------------------------
export const getIO = () => {
  if (!io) {
    throw new Error("Socket.io হয়নি initialize! আগে initSocket() call করুন।");
  }
  return io;
};