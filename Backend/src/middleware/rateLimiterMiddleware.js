import express from 'express';
import rateLimit from 'express-rate-limit';
import cookieParser from 'cookie-parser';
import authService from '../services/authServices.js'
import {catchAsync} from '../utils/catchAsync.js'
import errorMiddleware from './errorMiddleware.js'

const app = express();
app.use(express.json());
app.use(cookieParser());


 export const generalLimiter = rateLimit({
	windowMs: 15 * 60 * 1000, // 15 sec
	max: 100, //  100 request
	message: { success: false, message: "Too many requests, please try again later." },
	standardHeaders: true,
	legacyHeaders: false,
});


export const authLimiter = rateLimit({
	windowMs: 15 * 60 * 1000, // 15 sec
	max: 5, // 15 sec 5 req  OTP get /login 
	message: { success: false, message: "Too many login attempts. Please try again after 15 minutes." },
	standardHeaders: true,
	legacyHeaders: false,
});

// 📌 1. Request OTP Route auth limiter middleware
app.post('/api/auth/send-otp', authLimiter, catchAsync(async (req, res) => {
    const result = await authService.sendLoginOtp(req.body.email);
    res.status(200).json(result);
}));

// 📌 2. Verify OTP Route  auth limiter middleware
app.post('/api/auth/verify-otp', authLimiter, catchAsync(async (req, res) => {
    const { email, otp } = req.body;
    const { user, accessToken, refreshToken } = await authService.verifyOtpAndLogin(email, otp);

    res.cookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000
    });

    res.status(200).json({ success: true, accessToken, user });
}));

// 📌 3. Silent Refresh Route  generalLimiter 
app.post('/api/auth/refresh', generalLimiter, catchAsync(async (req, res) => {
    const incomingRefreshToken = req.cookies.refreshToken;
    const { accessToken, refreshToken: newRefreshToken } = await authService.rotateTokens(incomingRefreshToken);

    res.cookie('refreshToken', newRefreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000
    });

    res.status(200).json({ success: true, accessToken });
}));

app.use(errorMiddleware);
app.listen(7000, () => console.log("Enterprise Server Running on 7000"));
