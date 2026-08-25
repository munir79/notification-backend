import { testRedisService } from "./redis.service.js";

export const testRdisController=async(req,res)=>{
   try{
    const value= await testRedisService();
    res.status(200).json({
        success:true,
        message:"Redis test successful",
        data:value
    });
   }catch(error){
    console.error("Redis test failed:", error);
    res.status(500).json({
        success:false,
        message:"Redis test failed",
        error:error.message
    });
   }
     

}