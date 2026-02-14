import express from 'express';
import {
  addCutoff,
  addBulkCutoffs,
  getAllCutoffs,
  getCutoffsFiltered,
  getCutoffsByCollege,
  getCutoffsByCourse,
  getCutoffsByCategory
} from '../controllers/cutoff.controllers.js';

const router = express.Router();

// POST routes
router.post('/add', addCutoff);
router.post('/bulk', addBulkCutoffs);

// GET routes
router.get('/', getAllCutoffs);
router.get('/search', getCutoffsFiltered);
router.get('/college/:college_name', getCutoffsByCollege);
router.get('/course/:course_name', getCutoffsByCourse);
router.get('/category/:category', getCutoffsByCategory);

export default router;
