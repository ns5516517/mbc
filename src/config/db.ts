import mongoose from "mongoose";

const MONGO_URI = process.env.MONGO_URI as string

const connectDB = async () => {
  try {
    if(!MONGO_URI){
      return console.error("MongoDB connection string is not defined in environment variables");
    }
    const conn = await mongoose.connect(MONGO_URI );
    console.log(`MongoDB Connected: ${conn.connection.name}`);
  } catch (error) {
    console.error(`Error: ${(error as Error).message}`);
    process.exit(1);
  }
}
export default connectDB;