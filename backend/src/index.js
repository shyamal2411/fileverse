import express from "express";
import { DataSource } from "typeorm";
import dotenv from "dotenv";
import uploadRouter from "./routes/uploadFile.js";
import authRouter from "./routes/authentication.js";
import { User } from "./models/User.js";
import { Document } from "./models/Docs.js";
import getFilesRouter from "./routes/getFile.js";
import cors from "cors";
import secretRouter from "./routes/secret.js";
import helmet from "helmet";
import rateLimit from "express-rate-limit";

dotenv.config();

const app = express();

app.use(helmet());

app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:3000",
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json());

export const AppDataSource = new DataSource({
  type: "sqlite",
  database: process.env.DB_PATH,
  entities: [User, Document],
  synchronize: true,
  logging: true,
});

AppDataSource.initialize()
  .then(() => {
    const authLimiter = rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 20,
      message: { message: "Too many requests, please try again later." },
      standardHeaders: true,
      legacyHeaders: false,
    });

    app.use("/", secretRouter);
    app.use("/api", uploadRouter);
    app.use("/api/auth", authLimiter, authRouter);
    app.use("/api/file", getFilesRouter);

    const PORT = process.env.PORT || 5500;
    app.listen(PORT, () => console.log(`Server started on port ${PORT}`));
  })
  .catch((error) => console.error("Error connecting to database:", error));
