import './config/env.js'; // Load environment variables first
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { errorHandler } from "./middlewares/errorHandler.js";
import { connectDB } from "./config/db.js";
import authRoutes from './routes/auth.routes.js';
import profileRoutes from './routes/profile.routes.js';
import cutoffRoutes from './routes/cutoff.routes.js';
import collegeRoutes from './routes/colleges.routes.js';
import cookieParser from 'cookie-parser';
import auth from './middlewares/auth.middleware.js';
import initDB from './config/sql.js';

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
app.use('/api/cutoffs', cutoffRoutes);
app.use('/api/colleges', collegeRoutes);
app.use('/api/profile', profileRoutes);


app.use(errorHandler);

connectDB(); // comment this if you don't want to connect to DB
initDB(); // comment this if you don't want to connect to SQL DB


// process.on('unHandledRejection', async (reason, promise) => {
//   console.log('🔌 Shutting down server due to unhandled promise rejection');
//   console.log(reason);
//   await disconnectPrisma();
//   process.exit(1);
// });

// process.on('SIGTERM', async () => {
//   console.log('🔌 SIGTERM received. Shutting down gracefully');
//   await disconnectPrisma();
//   process.exit(0);
// });

// process.on('SIGINT', async () => {
//   console.log('🔌 SIGINT received. Shutting down gracefully');
//   await disconnectPrisma();
//   process.exit(0);
// });

// process.on('uncaughtException', async (err) => {
//   console.log('🔌 Uncaught Exception! Shutting down...');
//   console.log(err.name, err.message);
//   await disconnectPrisma();
//   process.exit(1);
// });

const PORT = process.env.PORT;
app.listen(PORT, () => console.log(`✅ Server running on http://localhost:${PORT}`));
