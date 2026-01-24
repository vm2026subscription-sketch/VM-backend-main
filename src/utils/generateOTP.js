import redis from '../config/redis.js';
import transporter from '../config/email.js';

const OTPEXPIRY=300;

const generateOTP = () =>
  Math.floor(100000 + Math.random() * 900000).toString();

export const sendOTP= async(userId)