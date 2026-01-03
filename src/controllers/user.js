import bcrypt from "bcryptjs";
import jwt from 'jsonwebtoken';
import User from "../models/User.js";
import {
  checkUserByEmailData,
  creatUserData,
} from '../services/user.js';
import { sendMail } from '../utils/sendEmail.js';
import excludeitems from '../utils/exclude.js';

/* eslint-disable no-undef */
const JWTPHRASE = process.env.JWTPHRASE;

// In-memory Map (acts like Redis)
const signupCache = new Map();

// Single API for signup (cache + register)
export const registerUser = async (req, res) => {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
      return res.status(400).json({ message: "Missing account details" });
    }
    const user = await User.findOne({email});
    if(user){
      return res.status(409).json({ message: "Email already registered. Please login." });
    }
    let admin = await User.findOne({ role: "admin" });
    let role = "user";
    // If no admin exists, first user becomes admin
    if (!admin) {
      role = "admin";
    }
    
    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Save user in DB
    let createUser = await User.create({
      username,
      role,
      email,
      password: hashedPassword,
    });

    return res.status(201).json({
      message: "User registered successfully",
      userId: createUser._id,
      role: createUser.role,
    });
  } catch (err) {
    return res.status(500).json({ message: "Server error", error: err.message });
  }
};

export const signin = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Check if user exists
    const user = await checkUserByEmailData(email);
    if (!user) {
      return res.status(404).json({
        res: "error",
        msg: `User does not exist with email: ${email}`
      });
    }

    // 2. Validate password
    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return res.status(401).json({
        res: "error",
        msg: "Invalid credentials"
      });
    }
    
    // 3. Generate JWT token
    const token = jwt.sign(
      { email: user.email, id: user._id },
      process.env.JWT_SECRET,   // use env variable
      { expiresIn: "1d" }       // optional expiration
    );

    // 4. Remove sensitive fields before sending
    const safeUser = excludeitems(user.toObject(), "password", "updatedAt", "__v");

    return res.status(200).json({
      res: "success",
      msg: "User logged in successfully",
      data: safeUser,
      token,
    });
  } catch (error) {
    return res.status(500).json({
      res: "error",
      msg: "An error occurred during login"
    });
  }
};
