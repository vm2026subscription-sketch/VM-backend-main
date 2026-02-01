import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { errorHandler } from "./middlewares/errorHandler.js";
import { connectDB } from "./config/db.js";
import authRoutes from './routes/auth.routes.js';
import profileRoutes from './routes/profile.routes.js';
import cookieParser from 'cookie-parser';
import auth from './middlewares/auth.middleware.js';

dotenv.config({});
const app = express();

app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));
app.use(
  cors(
    { origin: "*" } // Adjust this as needed for security
  )
);
//app.use(morgan("dev"));
app.use(helmet());

app.get("/health", (req, res) => {
  res.json({
    status: "OK",
    message: "All systems operational",
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);


app.use(errorHandler);

connectDB(); 

const PORT = process.env.PORT;
app.listen(PORT, () => console.log(`✅ Server running on http://localhost:${PORT}`));
