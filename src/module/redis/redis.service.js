import { redis } from "../../config/redis.js"

export const testRedisService=async()=>{
    await redis.set("test name","jakir Hossain Munir");
    const value=await redis.get("test name");
    console.log(value);
return value;

}

