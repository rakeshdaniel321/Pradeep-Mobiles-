import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import dns from 'dns'
import connectDb from './config/mongoDb.js'
import helmet from 'helmet'
import xss from 'xss-clean'
import csrf from 'csurf'

import errorMiddleware from './middleware/errorMiddleware.js'
import authRoutes from './routes/authRoutes.js'
//DNS Ip Connecting   issued Sloved
dns.setServers(['1.1.1.1', '8.8.8.8', '1.0.0.1']);
// console.log("Check Env Path:", process.cwd());
// console.log("Check Actual URI:", process.env.MONGO_URI); 




const app = express();
const port =process.env.PORT || 7000;


await connectDb();

//muliple origins
const allowedOrigins = [''];

//middleware

app.use(cors({origin: allowedOrigins,credentials: true}));
app.use(helmet({crossOriginResourcePolicy: false }));
app.use(xss());
app.use(cookieParser());
app.use(csrf({cookie: true}));
app.use(express.json());
app.get('/', (req, res) => { res.send('Mobile Shop backend Server is running ')});
app.use(errorMiddleware); 


app.use('/api/auth',authRoutes);
app.listen(port, () => {  
  console.log(`Server is running on port http://localhost: ${port}`);
});