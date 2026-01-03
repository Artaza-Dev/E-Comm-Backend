import express from "express";
import auth from "../middleware/auth.js";
import { createOrder, updateOrder } from "../controllers/order.js";
import {checkRole} from '../middleware/roleBaseAccess.js';

const router = express.Router();

// 1) Create Payment Intent
router.post("/createorder", auth, createOrder);

// 2) Update Order Status (Admin)
router.put("/updateorder/:orderId", auth, checkRole(['admin']), updateOrder);

// CRITICAL: Stripe webhook raw body BEFORE json parsing


export default router;
