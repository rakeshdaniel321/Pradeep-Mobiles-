import {catchAsync} from "../utils/catchAsync.js"
import authService from "../services/authServices.js"
import { success } from "zod";



export const registerUser = catchAsync(async (req, res) => {
     const newUser = await authService.register(req.body);
     
     return res.status(201).json({
        success: true,
        message: "User registered successfully",
        data: newUser 
    });

   
});

export const sendOTP=catchAsync(async(req,res)=>{
    const {email}= req.body;
    const result=await authService.sendLoginOtp(email);

    return res.status(200).json({
        success:true,
        message:result.message
    })
});


export const verifyOtpAndLogin=catchAsync(async(req,res)=>{
    const {email,otp}=req.body;
    const {user,accessToken,refreshToken}=await authService.verifyOtpAndLogin(email,otp);

    res.cookie('refreshToken',refreshToken,{
        httpOnly:true,
        secure:process.env.NODE_ENV ==='production',
        sameSite:'strict',
        maxAge:7*24*60*60*1000
    });
    return res.status(200).json({
        success:true,
        message:'LOGIN_SUCCESSFUL',
        accessToken,
        user
    });
});

export const refreshToken =catchAsync(async(req,res)=>{
    const incomingRefreshToken=req.cookies.refreshToken;
    const  {accessToken,refreshToken:newRefreshToken}=await authService.rotateTokens(incomingRefreshToken);

    res.cookie('refreshToken',newRefreshToken,{
        
        httpOnly:true,
        secure:process.env.NODE_ENV ==='production',
        sameSite:'strict',
        maxAge:7*24*60*60*1000
    });
    return res.status(200).json({
        success:true,
        accessToken
});
});


    export const logoutUser = catchAsync(async (req, res) => {
    
    await authService.logout(req.user.id);

    
    res.clearCookie('refreshToken', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
    });

    return res.status(200).json({ success: true, message: "Logged out successfully" });
});

export const getProfile = catchAsync(async (req, res) => {

    const user = await authService.getUserById(req.user.id); 
    
    return res.status(200).json({
        success: true,
        data: user
    });
});

export const updateProfile = catchAsync(async (req, res) => {
    const { mobile, address } = req.body; 
    
    const updatedUser = await authService.updateUserProfile(req.user.id, { mobile, address });

    return res.status(200).json({
        success: true,
        message: "Profile updated successfully",
        data: updatedUser
    });
});


