import express from "express";

import cors from "cors";
import globalErrorHandelar from "./src/middleware/globalErrorHandeler.js";
import notFound from "./src/middleware/notFound.js";
import { NotificationRouter } from "./src/module/notification/notification.router.js";
import { AuthRouter } from "./src/module/auth/auth.router.js";



const app = express();

//middleware
app.use(cors());

app.use(express.json());

app.get("/", (req, res) => {
  res.send("LIVE SERVER IS RUNNING");
});

app.use("/api/v1/notifications", NotificationRouter);
app.use("/api/v1/auth",AuthRouter);





app.use(globalErrorHandelar);
app.use(notFound);

export default app;
