import express from 'express';
import { 
    getAllColleges, 
    getCollegeById, 
    filterByCity, 
    filterByState, 
    filterByType 
} from '../controllers/colleges.controllers.js';

const router = express.Router();

// GET all colleges with limited info
router.get('/', getAllColleges);

// Filter routes (must be before /:id to avoid conflicts)
router.get('/filter/city/:city', filterByCity);
router.get('/filter/state/:state', filterByState);
router.get('/filter/type/:type', filterByType);

// GET specific college by ID with full details
router.get('/:id', getCollegeById);

export default router;