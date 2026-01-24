import { Router } from 'express';
import { loginUser, signupUser } from '../controllers/auth.controllers.js';
import { validateLogin, validateSignup } from '../middlewares/auth.validation.js';
import auth from '../middlewares/auth.middleware.js';

const router = Router();

router.post('/login', validateLogin, auth, loginUser);
router.post('/signup', validateSignup, signupUser);

export default router;