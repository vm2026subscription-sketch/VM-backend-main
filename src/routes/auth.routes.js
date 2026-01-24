import { Router } from 'express';
import { loginUser, signupUser,verifyOTP } from '../controllers/auth.controllers.js';
import { validateLogin, validateSignup } from '../middlewares/auth.validation.js';
import auth from '../middlewares/auth.middleware.js';
import { verifyOTP } from '../utils/generateOTP.js';
import User from '../models/user.models.js';

const router = Router();

router.post('/login', validateLogin, auth, loginUser);
router.post('/signup', validateSignup, signupUser);
// Route to verify OTP
router.post('/verify-otp',verifyOTP);

export default router;