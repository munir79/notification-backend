


import { Server } from "socket.io";
import { socketAuthMiddleware } from "./socketAuth.js";

let io;

export const initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
    },
  });

  io.use(socketAuthMiddleware);

  io.on("connection", (socket) => {
    console.log(
      `✅ Socket connected -> userId: ${socket.userId}, role: ${socket.userRole}, socketId: ${socket.id}`
    );

    // -----------------------------------------------------
    // শুধু super_admin রা "super-admin-room" এ ঢুকবে
    // (আগে এটা "admin-room" ছিল, role rename এর সাথে room নামও আপডেট করলাম)
    // -----------------------------------------------------
    if (socket.userRole === "super_admin") {
      socket.join("super-admin-room");
    }
   
    // -----------------------------------------------------
    // প্রতিটা user এর (role নির্বিশেষে - organization হোক বা candidate)
    // নিজস্ব personal room - এটা আগে থেকেই ছিল, অপরিবর্তিত
    // এটাই আমাদের organization ও candidate কে targeted notification
    // পাঠানোর মূল চাবিকাঠি - কোনো নতুন room logic লাগছে না
    // -----------------------------------------------------
    socket.join(`user-${socket.userId}`);

    socket.on("disconnect", () => {
      console.log(`❌ Socket disconnected -> userId: ${socket.userId}`);
    });
  });

  console.log("🔌 Socket.io initialized");
};








export const getIO = () => {
  if (!io) {
    throw new Error("Socket.io হয়নি initialize! আগে initSocket() call করুন।");
  }
  return io;
};