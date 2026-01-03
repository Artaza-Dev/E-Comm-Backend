import express from 'express';
import userValidation from '../validation/user.js';
import { signin, registerUser } from '../controllers/user.js';

const router = express.Router();

// Single API for multi-step signup
router.post('/register', registerUser);

router.post('/signin', userValidation, signin);

export default router;
