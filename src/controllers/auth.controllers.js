import User from '../models/user.models.js';
import jwt from "jsonwebtoken";
import { verifyOTP, sendOTP } from '../utils/generateOTP.js';
import { redis } from '../config/redis.js';
import { OTP_LIMIT, OTP_WINDOW } from '../utils/constants.js';
import { connectRedis } from '../config/redis.js';



const signToken = (user) => jwt.sign(
    {
        userId: user.userId,
        email: user.email,
        id: user._id,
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
            userId: user.userId,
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
        await sendOTP(newUser.userId || newUser._id, newUser.email);

        const token = signToken(newUser);

        res.status(201).json({
            message: "User registered successfully. OTP sent to email.",
            token,
            user: {
                userId: newUser.userId || newUser._id,
                name: newUser.name,
                email: newUser.email,
            },
        });
    } catch (error) {
        res.status(500).json({ message: "Error registering user", error: error.message });
    }
};

export const verify=async (req, res) => {
  const { userId, otp } = req.body;
  if (!userId || !otp) {
    return res.status(400).json({ message: 'userId and otp are required' });
  }
  const result = await verifyOTP(userId, otp);
  if (result.valid) {
    // Mark user as verified
    await User.findOneAndUpdate(
      { userId },
      { isEmailVerified: true }
    );
    return res.status(200).json({ 
        success: true,
        data : {
            userId: userId,
            isEmailVerified: true
        },
        message: 'Email verified successfully' });
  }
  return res.status(400).json({ message: 'Invalid or expired OTP' });
}


export const resendOTP = async (req, res) => {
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
        const count = await redis.incr(countKey);

        if (count === 1) {
            await redis.expire(countKey, OTP_WINDOW);
        }

        if (count > OTP_LIMIT) {
            const ttl = await redis.ttl(countKey);
            return res.status(429).json({
                message: `Too many OTP attempts. Try again in ${ttl}s`
            });
        }

        const result = await sendOTP(user._id, email);

        if (!result.success) {
            return res.status(500).json({ message: 'OTP resend failed' });
        }

        return res.status(200).json({ message: 'OTP resent successfully' });

    } catch (err) {
        return res.status(500).json({
            message: 'Error resending OTP',
            error: err.message
        });
    }
};
