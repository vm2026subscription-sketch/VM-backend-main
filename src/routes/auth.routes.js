import { Router } from 'express';
import { loginUser, signupUser, verify, resendOTP, forgetPassword, resetPassword } from '../controllers/auth.controllers.js';
import { validateLogin, validateSignup } from '../middlewares/auth.validation.js';


const router = Router();

router.post('/login', validateLogin,loginUser);
router.post('/signup', validateSignup, signupUser);
// Route to verify OTP
router.post('/resend-otp', resendOTP);
router.post('/verify-otp',verify);
router.post('/forget-password', forgetPassword);
router.post('/reset-password', resetPassword);

export default router;