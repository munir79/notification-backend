
// -----------------------------------------------------
// এটা NotificationService এর মতোই, কিন্তু DB তে কিছু save করে না -
// শুধু structured raw data সরাসরি broadcast করে। Dashboard table,
// live counter, live list - এই ধরনের UI sync এর জন্য ব্যবহার হবে।
// -----------------------------------------------------

import { getIO } from "./socket.js";

// একটা room এ (যেমন "super-admin-room") broadcast করা
const emitToRoom = (roomName, eventName, payload) => {
  const io = getIO();
  io.to(roomName).emit(eventName, payload);
};

// একজন নির্দিষ্ট user কে targeted event পাঠানো
const emitToUser = (userId, eventName, payload) => {
  const io = getIO();
  io.to(`user-${userId}`).emit(eventName, payload);
};

export const LiveEventService = {
  emitToRoom,
  emitToUser,
};