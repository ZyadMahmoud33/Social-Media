import mongoose from "mongoose";
import { DB_URL } from "../Config/config.service";

const connectDB = async () => {
    try {
        const connection = await mongoose.connect(DB_URL as string, {
            serverSelectionTimeoutMS: 5000,
        });
        console.log(`Connected to MongoDB ${connection.connection.host}`);
    } catch (error) {
        console.log(`Eror ${ (error as Error).message }`);
    }
};

export default connectDB;
