import express from 'express';
import connectDb from './config/mongoDb.js';
import cors from 'cors';
import 'dotenv/config';


// Server RUN Port -> 7000

const app=express();
const port = process.env.PORT || 7000;


// Error handling try catch block 

const startServer = async () => {
  try {

    // db connection
     await connectDb();
    
    // middleware
    app.use(express.json());

    //Server running cheack

    app.get('/', (req, res) => {
      res.send('Server Running PORT:7000 Mobile Shop Application !');
    });

    //Listen

    app.listen(port, () => {
      console.log(`Server is running on port http://localhost:${port}`);
    });
  }


  catch (error) {
    console.error('Failed to start server or connect to the database:', error);
    process.exit(1); // Exit process on error
  }
};

startServer();
