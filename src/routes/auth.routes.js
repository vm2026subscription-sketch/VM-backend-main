import { Router } from 'express';
import { loginUser, signupUser, verify, resendOTP } from '../controllers/auth.controllers.js';
import { validateLogin, validateSignup } from '../middlewares/auth.validation.js';


const router = Router();

router.post('/login', validateLogin,loginUser);
router.post('/signup', validateSignup, signupUser);
// Route to verify OTP
router.post('/resend-otp', resendOTP);
router.post('/verify-otp',verify);

export default router;