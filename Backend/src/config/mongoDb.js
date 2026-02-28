import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

const connectDb = async ()=>{
    try {
        mongoose.connection.on('connected',()=>{
            console.log('MongoDB connected successfully');
        });
        await mongoose.connect(`${process.env.MONGO_URI}/MobileShop`);

    }
    catch (error) {
        console.log('Error connecting to MongoDB:', error.meassage);
    }
};

export default connectDb;