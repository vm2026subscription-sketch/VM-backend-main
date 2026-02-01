import express from 'express';
import {
    createProfile,
    getProfile,
    updateProfile,
    changePassword,
    deleteProfile,
    checkProfileExists
} from '../controllers/profile.controllers.js';
import auth from '../middlewares/auth.middleware.js';

const router = express.Router();

router.use(auth);


router.post('/', createProfile);
router.get('/', getProfile);
router.put('/', updateProfile);
router.put('/change-password', changePassword);
router.delete('/', deleteProfile);
router.get('/exists', checkProfileExists);

export default router;
