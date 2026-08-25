import express from "express";
import { testRedisService } from "./redis.service.js";

const router = express.Router();

router.get("/test", testRedisService);

export const redisRouter=router;