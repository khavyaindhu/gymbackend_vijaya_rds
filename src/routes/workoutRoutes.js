import express from 'express';
import {
  logWorkout,
  getMyWorkouts,
  getTodayWorkouts,
  getWorkoutStats,
  updateWorkout,
  deleteWorkout,
} from '../controllers/workoutController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', protect, logWorkout);
router.get('/', protect, getMyWorkouts);
router.get('/today', protect, getTodayWorkouts);
router.get('/stats', protect, getWorkoutStats);
router.put('/:id', protect, updateWorkout);
router.delete('/:id', protect, deleteWorkout);
router.patch('/:id', protect, updateWorkout);


export default router;