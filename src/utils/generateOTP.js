
import { redis, connectRedis } from '../config/redis.js';
import transporter from '../config/email.js';
import { OTPEXPIRY, OTP_WINDOW, OTP_LIMIT } from './constants.js';
import User from '../models/user.models.js';


const generateOTP = () =>
  Math.floor(100000 + Math.random() * 900000).toString();


// Send OTP: generates, stores in Redis, and sends email
export const sendOTP = async (userId, email) => {
  const otp = generateOTP();
  try {
    await connectRedis();

    // Store OTP in Redis with expiry
    await redis.set(`otp:${userId}`, otp, 'EX', OTPEXPIRY);
    console.log(`Generated OTP for user ${userId}: ${otp}`);

    // Send OTP via email
    await transporter.sendMail({
      from: `"VidyarthMitra" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Your OTP Code',
      text: `Your OTP code is: ${otp}`,
      html: `<b>Your OTP code is: ${otp}</b>`
    });
    console.log(`OTP sent to ${email} for user ${userId}`);
    return { success: true };
  } catch (err) {
    console.error('Error sending OTP:', err);
    return { success: false, error: err.message };
  }
};



// Verify OTP: checks if OTP matches for userId
export const verifyOTP = async (userId, otp) => {
  try {
    await connectRedis();

    // Check OTP request count
   
    const storedOtp = await redis.get(`otp:${userId}`);
    if (storedOtp && storedOtp === otp) {
      await redis.del(`otp:${userId}`); // Remove OTP after successful verification
      return { valid: true };
    }
    return { valid: false };
  } catch (err) {
    console.error('Error verifying OTP:', err);
    return { valid: false, error: err.message };
  }
};
