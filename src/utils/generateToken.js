import jwt from "jsonwebtoken";

export const generatedToken = (userId, role) => {
  const token = jwt.sign(
    {
      id: userId,
      role: role,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "7d",
    }
  );

  return token;
};