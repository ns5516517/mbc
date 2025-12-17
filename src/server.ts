import app from "../app";
import connectDB from "./config/db";
const PORT = process.env.PORT || 8080;

connectDB()

app.listen(PORT, (err) => {
  if (err) {
    console.error("Error starting server:", err);
    process.exit(1);
  }
  console.log(`Server is running on port ${PORT}`);
});