import express from "express";
import dotenv from "dotenv";
import { v4 as uuidv4 } from "uuid";
import { uploadFiles } from "../controllers/fileControllers/fileControllers.js";
import multer from "multer";
import { mergeAndUploadPdf } from "../controllers/fileControllers/mergeFilesControllers.js";
import authMiddleware from "../middleware/authMiddleware.js";
import rateLimit from "express-rate-limit";
// import { convertPdfToDocx } from "../controllers/fileControllers/convertPdfToDocController.js";

dotenv.config();

const app = express();
app.use(express.json());

const router = express.Router();
const storage = multer.memoryStorage();

const uploadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { message: "Too many upload requests, please try again later." },
  standardHeaders: true,
  legacyHeaders: false,
});

const fileFilter = (req, file, cb) => {
  if (["pdf", "txt", "doc", "docx"].includes(file.mimetype.split("/")[1])) {
    cb(null, true);
  } else {
    cb(new Error("Only pdf, doc, txt supported"), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter,
  limits: { fileSize: 2000000 },
});
router.post("/upload", uploadLimiter, authMiddleware, upload.array("file"), uploadFiles);
router.post("/merge-files", uploadLimiter, authMiddleware, upload.array("file"), mergeAndUploadPdf);
// router.post("/convert-pdf-to-docx", upload.single("file"), convertPdfToDocx);

export default router;
