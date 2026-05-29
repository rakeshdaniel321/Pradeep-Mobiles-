import jwt from 'jsonwebtoken';
import { UnauthorizedError, ForbiddenError } from '../errors/customErrors.js';
import {catchAsync} from '../utils/catchAsync.js';

//  Authentication Middleware
export const protect = catchAsync(async (req, res, next) => {
    let token;
    
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
        throw new UnauthorizedError("NOT_AUTHENTICATED_PLEASE_LOGIN");
    }

    try {
       
        const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
        req.user = decoded; // { id: user._id, role: user.role }
        next();
    } catch (err) {
        throw new UnauthorizedError("INVALID_OR_EXPIRED_ACCESS_TOKEN");
    }
});

// 🛡️ Authorization Middleware (Admin-க்கான செக்)
export const restrictTo = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            throw new ForbiddenError("YOU_DO_NOT_HAVE_PERMISSION_FOR_THIS_ACTION");
        }
        next();
    };          
};
