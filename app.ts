import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import dotenv from "dotenv";
import userRoutes from "./routes/frontend/user.routes";
import eventRoutes from "./routes/frontend/event.routes";
import bookingRoutes from "./routes/frontend/booking.routes";
dotenv.config();
const app = express();

// Middleware 
app.use(cors());
app.use(bodyParser.json({limit: "20mb"}));

// Sample route
app.use('/api/users', userRoutes)
app.use('/api/events', eventRoutes)
app.use('/api/bookings', bookingRoutes)

export default app;