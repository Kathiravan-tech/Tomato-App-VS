import mongoose from "mongoose";

export const connectDB = async () => {
    await mongoose.connect('mongodb+srv://kathiravan:kathir0502@cluster0.5rnqrhs.mongodb.net/food-del').then(() => console.log("DB Connected"));
}