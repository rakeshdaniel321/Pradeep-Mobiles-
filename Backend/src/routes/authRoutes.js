import { Router } from "express";
import { registerUser,sendOTP,verifyOtpAndLogin,refreshToken,logoutUser,getProfile, updateProfile  } from "../controllers/authController.js";
import { validate } from "../middleware/validateMiddleware.js"
import { registerSchema,loginSchema} from "../vaildation/userValidator.js"
import {generalLimiter,authLimiter,} from '../middleware/rateLimiterMiddleware.js'
import { protect, restrictTo } from '../middleware/authMiddleware.js';
const router = Router();


// (Public Routes)

router.post("/register", generalLimiter, validate(registerSchema), registerUser);
router.post("/send-otp",authLimiter,validate(loginSchema),sendOTP);
router.post( "/verify-otp",authLimiter,verifyOtpAndLogin);
router.post("/refresh", generalLimiter, refreshToken);

// (Protected Routes)
router.post("/logout", protect, logoutUser); 
router.get("/profile", protect, getProfile); 
router.put("/profile/update", protect, updateProfile);


router.get("/admin-dashboard", protect, restrictTo('admin'), (req, res) => {
    res.status(200).json({ success: true, message: "Welcome to Admin Dashboard" });
});


export default router;


