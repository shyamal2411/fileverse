import express from "express";
import { getFiles } from "../controllers/getFilesControllers/getFilesControllers.js";
import authMiddleware from "../middleware/authMiddleware.js";
import rateLimit from "express-rate-limit";

const router = express.Router();

router.use(express.json());

const filesLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: { message: "Too many requests, please try again later." },
  standardHeaders: true,
  legacyHeaders: false,
});

router.post("/getfiles", filesLimiter, authMiddleware, getFiles);

export default router;
