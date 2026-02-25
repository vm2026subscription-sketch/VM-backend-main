import User from '../models/user.models.js';
import jwt from "jsonwebtoken";
import { verifyOTP, sendOTP } from '../utils/generateOTP.js';
import { redis, connectRedis } from '../config/redis.js';
import { OTP_LIMIT, OTP_WINDOW } from '../utils/constants.js';
import { otpRateLimiter } from '../utils/otpLimiter.js';
import {isValidEmail} from '../middlewares/auth.validation.js';
import bcrypt from 'bcryptjs';


const signToken = (user) => jwt.sign(
    {
        id: user._id,
        email: user.email,
    },
    process.env.JWT_SECRET,
    { expiresIn: "30d" }
);

export const loginUser = (req, res) => {
    const { user } = req;

    const token = signToken(user);

    res.status(200).json({
        message: "Login successful",
        token,
        user: {
            _id: user._id,
            name: user.name,
            email: user.email,
        },
    });
};

export const signupUser = async (req, res) => {
    try {
        const { name, email, passwordHash } = req.body;

        if (!name || !email || !passwordHash) {
            return res.status(400).json({ message: "Missing required fields" });
        }

        const newUser = await User.create({ name, email, password: passwordHash });
        if (!newUser) {
            return res.status(500).json({ message: "Failed to create user" });
        }

        // Send OTP to user's email for verification
        // TODO: Uncomment when SMTP is available (Render paid plan)
        // await sendOTP(newUser._id, newUser.email);

        const token = signToken(newUser);

        res.status(201).json({
            message: "User registered successfully.",
            token,
            user: {
                _id: newUser._id,
                name: newUser.name,
                email: newUser.email,
            },
        });
    } catch (error) {
        res.status(500).json({ message: "Error registering user", error: error.message });
    }
};

export const verify = async (req, res) => {
    const { userId, otp } = req.body;
    if (!userId || !otp) {
        return res.status(400).json({ message: 'userId and otp are required' });
    }

    try {
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const result = await verifyOTP(userId, otp);
        if (result.valid) {
            user.isEmailVerified = true;
            await user.save();
            return res.status(200).json({
                success: true,
                data: {
                    _id: user._id,
                    isEmailVerified: true,
                },
                message: 'Email verified successfully',
            });
        }
        return res.status(400).json({ message: 'Invalid or expired OTP' });
    } catch (error) {
        return res.status(500).json({ message: 'Error verifying OTP', error: error.message });
    }
};

export const resendOTP= async (req, res) => {
    const { email } = req.body;
    if (!email) {
        return res.status(400).json({ message: 'Email is required' });
    }
    try {
        await connectRedis();
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        if (user.isEmailVerified) {
            return res.status(400).json({ message: 'User already verified' });
        }
        const countKey = `otp_count:${email}`;
        const limiter = await otpRateLimiter(countKey, OTP_LIMIT, OTP_WINDOW);
        if (!limiter.allowed) {
            return res.status(429).json({
                message: `Too many OTP attempts. Try again in ${limiter.retryAfter}s`
            });
        }

        // TODO: Uncomment when SMTP is available (Render paid plan)
        // const result = await sendOTP(user._id, email);
        // if (!result.success) {
        //     return res.status(500).json({ message: 'OTP resend failed' });
        // }
        return res.status(200).json({ message: 'OTP resent successfully' });
    } catch (err) {
        return res.status(500).json({
            message: 'Error resending OTP',
            error: err.message
        });
    }
};


export const forgetPassword = async (req, res) => {
    const { email } = req.body;
    if (!email || !isValidEmail(email)) {
        return res.status(400).json({ message: 'Valid email is required' });
    }
    try {
        await connectRedis();
        
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        const countKey = `otp_forgot:${email}`;
        const limiter = await otpRateLimiter(countKey, OTP_LIMIT, OTP_WINDOW);
        if (!limiter.allowed) {
            return res.status(429).json({ message: `Too many OTP attempts. Try again in ${limiter.retryAfter}s` });
        }
        // TODO: Uncomment when SMTP is available (Render paid plan)
        // const result = await sendOTP(user._id, email);
        // if (!result.success) {
        //     return res.status(500).json({ message: 'OTP send failed' });
        // }
        return res.status(200).json({ message: 'OTP sent to email for password reset' });
    } catch (err) {
        return res.status(500).json({ message: 'Error sending OTP', error: err.message });
    }
};

// RESET PASSWORD: Verify OTP and update password
export const resetPassword = async (req, res) => {
    const { email, otp, newPassword } = req.body;
    if (!email || !otp || !newPassword) {
        return res.status(400).json({ message: 'Email, OTP, and new password are required' });
    }
     if (newPassword.length < 6) {
            return res.status(400).json({ message: "Password must be at least 6 characters long" });
    }
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    try {
        await connectRedis();
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        // Verify OTP
        const otpResult = await verifyOTP(user._id, otp);
        if (!otpResult.valid) {
            return res.status(400).json({ message: 'Invalid or expired OTP' });
        }
        // Update password
        user.password = hashedPassword;
        await user.save();
        return res.status(200).json({ message: 'Password updated successfully' });
    } catch (err) {
        return res.status(500).json({ message: 'Error resetting password', error: err.message });
    }
};