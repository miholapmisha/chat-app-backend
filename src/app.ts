import cors from 'cors';
import express from 'express';
import dotenv from 'dotenv';
import connectDB from './config/db';
import onError from './utils/onError';
import userRoutes from './routes/user';
import messageRoutes from './routes/message';
import roomRoutes from './routes/room';
import createSocketServer from './config/socket-server';

dotenv.config();
const app = express();
const port = process.env.PORT || 3000;

app.use(
    cors({
        origin: process.env.ALLOWED_CORS
    })
)
app.use(express.json())
app.use(onError)

app.use('/api', userRoutes);
app.use('/api', messageRoutes);
app.use('/api', roomRoutes);

connectDB();
createSocketServer(app)

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
