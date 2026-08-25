// -----------------------------------------------------
// verifyToken এর পরে ব্যবহার হবে - req.user.role ইতিমধ্যে সেট থাকবে
// ব্যবহার: restrictTo("organization")  অথবা  restrictTo("organization", "super_admin")
// -----------------------------------------------------
export const restrictTo = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required role: ${allowedRoles.join(" or ")}`,
      });
    }
    next();
  };
};