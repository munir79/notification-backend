

import jwt from "jsonwebtoken";

// -----------------------------------------------------
// Socket.io কানেকশন হওয়ার আগে এই ফাংশনটা রান হবে
// Client যখন io(URL, { auth: { token: "xxx" } }) দিয়ে connect করবে
// সেই token এখানে verify হবে
// -----------------------------------------------------
export const socketAuthMiddleware = (socket, next) => {
  try {
    // client পাঠাবে: socket.handshake.auth.token
    const token = socket.handshake.auth?.token;

    if (!token) {
      // token না থাকলে connection reject
      return next(new Error("Authentication error: Token missing"));
    }

    // JWT verify করছি - আপনার generateToken.js যেই secret দিয়ে sign করে সেটাই
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // verify সফল হলে decoded এ পাবো: { id, role }
    // এই তথ্যগুলো socket object এর সাথে attach করে দিচ্ছি
    // যাতে connection এর পরের ধাপে (socket.js এ) আমরা এই user কে চিনতে পারি
    socket.userId = decoded.id;
    socket.userRole = decoded.role;

    // সব ঠিক থাকলে connection এগিয়ে যেতে দিচ্ছি
    next();
  } catch (error) {
    // token invalid অথবা expired হলে এখানে আসবে
    return next(new Error("Authentication error: Invalid or expired token"));
  }
};