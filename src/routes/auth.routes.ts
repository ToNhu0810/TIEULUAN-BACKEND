// src/routes/authRoutes.js
import express from "express";
import { register, login, updateProfile  } from "../controllers/auth.controller";
import { authMiddleware } from "../middlewares/auth.middleware";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);

router.put("/profile", authMiddleware, updateProfile);

export default router;
