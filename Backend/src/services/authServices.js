import userRepository from "../repositories/userRepository.js"
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import crypto from 'crypto'
import emailService from "./emailService.js"
import redisClient from "../config/redis.js"
import  {emailQueue}  from "../config/emailQueue.js"
import { BadRequestError,UnauthorizedError,NotFoundError} from "../errors/customErrors.js"

class AuthService{
    async register(userData){
        const {name,email,password,role,mobile,address}=userData;
    
    const userExists = await userRepository.findByEmail(email);
    if (userExists) {
      throw new BadRequestError("USER_EXISTS_PLEASE_LOGIN");
    }
    
    const saltRounds=10;
    const salt=await bcrypt.genSalt(saltRounds);
    const hashedPassword=await bcrypt.hash(password,salt);

    const newUser=await userRepository.create({
        name,
        email,
        password:hashedPassword,
        mobile,
        address,
        role:"user" 
    });

     const userObj = newUser.toObject(); 
     const { password: _, ...userWithoutPassword } = userObj;
     return userWithoutPassword; 

}


  generateTokens(user) {
        const accessToken = jwt.sign(
            { id: user.id, role: user.role },
            process.env.JWT_ACCESS_SECRET,
            { expiresIn: '15m' } 
        );

         const refreshToken = jwt.sign(
            { id: user.id, role: user.role },
            process.env.JWT_REFRESH_SECRET,
            { expiresIn: '7d' } 
        );

        return { accessToken, refreshToken };
    }
   //  Token Bucket Algorithm 

    async checkRateLimit(email) {
        const redisKey = `ratelimit:${email}`;
        const capacity = 3; 
        const refillRate = 60; 

        let bucket = await redisClient.hGetAll(redisKey);

        const now = Math.floor(Date.now() / 1000);

        if (Object.keys(bucket).length === 0) {
            
            bucket = { tokens: (capacity - 1).toString(), lastRefill: now.toString() };
            await redisClient.hSet(redisKey, bucket);
            await redisClient.expire(redisKey, 3600); 
            return true;
        }

        let tokens = parseInt(bucket.tokens);
        let lastRefill = parseInt(bucket.lastRefill);

        
        const elapsed = now - lastRefill;
        const tokensToAdd = Math.floor(elapsed / refillRate);
        
        if (tokensToAdd > 0) {
            tokens = Math.min(capacity, tokens + tokensToAdd);
            lastRefill = now;
        }

        
        if (tokens > 0) {
            tokens -= 1; 
            await redisClient.hSet(redisKey, { tokens: tokens.toString(), lastRefill: lastRefill.toString() });
            return true;
        }

        return false; 
    }

   
    async sendLoginOtp(email) {
        const user = await userRepository.findByEmail(email);
        if (!user) {
            throw new NotFoundError("USER_NOT_FOUND");
        }

       
        const isAllowed = await this.checkRateLimit(email);
        if (!isAllowed) {
            throw new BadRequestError("TOO_MANY_REQUESTS_PLEASE_WAIT");
        }

        
        const otp = crypto.randomInt(100000, 999999).toString();
        const otpExpiry = new Date(Date.now() + 5 * 60 * 1000); // 5 min used 

         const saltRounds=10;
         const salt = await bcrypt.genSalt(saltRounds);
         const hashedOtp = await bcrypt.hash(otp, salt);

        await userRepository.updateOne({email}, { otp:hashedOtp, otpExpiry });

        // 🔥 [BullMQ] email sending  work  queue used. 
        
        await emailQueue.add('sendOTP', 
            { email, otp, type: 'OTP' },
             { attempts: 5, backoff:{
                type: 'exponential',
                delay: 5000
             } });

         return { message: "OTP_SENT_SUCCESSFULLY" };
    
        }

        

    async verifyOtpAndLogin(email, inputOtp,) {
        const user = await userRepository.findByEmail(email);
        if (!user) {
            throw new NotFoundError("USER_NOT_FOUND");
        }

         if (!user.otp) {
        throw new UnauthorizedError("INVALID_OTP");
         }
        
         if (new Date() > new Date(user.otpExpiry)) {
        throw new UnauthorizedError("OTP_EXPIRED");
        }


         const isOtpValid = await bcrypt.compare(inputOtp, user.otp);
         if (!isOtpValid) {
        throw new UnauthorizedError("INVALID_OTP");
        }

        await userRepository.updateOne({email}, { otp: null, otpExpiry: null ,isVerified: true,otpAttempts: 0 });
         
            const updatedUser = await userRepository.findByEmail(email);
     
        const { accessToken, refreshToken } = this.generateTokens(updatedUser);

              
        await redisClient.setEx(`refresh_token:${updatedUser.id}`, 7 * 24 * 60 * 60, refreshToken);

         const userObj = updatedUser.toObject();
    const { 
        password: _, 
        otp: __, 
        otpExpiry: ___, 
        otpAttempts: ____, 
        lastOtpSentAt: _____, 
        __v: ______, 
        ...userWithoutSecrets 
    } = userObj;

        return { user: userWithoutSecrets, accessToken, refreshToken };
    }

   
    async rotateTokens(incomingRefreshToken) {
        if (!incomingRefreshToken) throw new UnauthorizedError("REFRESH_TOKEN_REQUIRED");

        
        let decoded;
        try {
            decoded = jwt.verify(incomingRefreshToken, process.env.JWT_REFRESH_SECRET);
        } catch (err) {
            throw new UnauthorizedError("INVALID_OR_EXPIRED_REFRESH_TOKEN");
        }



      
        const activeRefreshToken = await redisClient.get(`refresh_token:${decoded.id}`);
        

        if (!activeRefreshToken || activeRefreshToken !== incomingRefreshToken) {
            await redisClient.del(`refresh_token:${decoded.id}`);
            throw new UnauthorizedError("TOKEN_REUSE_DETECTED_MALICIOUS_ACTIVITY");
        }

        const user = await userRepository.findById(decoded.id);
        if (!user) throw new NotFoundError("USER_NOT_FOUND");

       
        const { accessToken, refreshToken: newRefreshToken } = this.generateTokens(user);

         
        await redisClient.setEx(`refresh_token:${user.id}`, 7 * 24 * 60 * 60, newRefreshToken);

        return { accessToken, refreshToken: newRefreshToken };
    
    }

    async logout(userId) {
    
    await redisClient.del(`refresh_token:${userId}`);
    return { success: true, message: "LOGGED_OUT_SUCCESSFULLY" };
}

async getUserProfile(userId) {
    const user = await userRepository.findById(userId);
    if (!user) throw new NotFoundError("USER_NOT_FOUND");

    const userObj = user.toObject();
    const { password: _, otp: __, otpExpiry: ___, ...userWithoutSecrets } = userObj;
    return userWithoutSecrets;
}

async updateUserProfile(userId, updateData) {

    const allowedUpdates = {};
    if (updateData.mobile) allowedUpdates.mobile = updateData.mobile;
    if (updateData.address) allowedUpdates.address = updateData.address;

    const updatedUser = await userRepository.updateById(userId, allowedUpdates);
    if (!updatedUser) throw new NotFoundError("USER_NOT_FOUND");

    const userObj = updatedUser.toObject();
    const { password: _, otp: __, otpExpiry: ___, ...cleanedUser } = userObj;
    return cleanedUser;
}


};



export default new AuthService(); 

