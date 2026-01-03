import Stripe from "stripe";
import dotenv from "dotenv";
dotenv.config();
export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);// it connect the node js with stripe using secret key
