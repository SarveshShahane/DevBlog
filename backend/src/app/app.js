import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';

// routes
dotenv.config();


import authRouter from './routes/auth.router.js';
import userRouter from './routes/user.router.js';
import postRouter from './routes/posts.router.js';

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors({
	origin: process.env.CLIENT_URL || 'http://localhost:5173',
	credentials: true,
}));
app.use(morgan('dev'));
app.use(cookieParser());

// routes
app.use('/uploads', express.static('uploads'));
app.use('/auth', authRouter);
app.use('/users', userRouter);
app.use('/posts', postRouter);

app.use((err, req, res, next) => {
	console.error('Error:', err.message);
	res.status(err.status || 500).json({
		success: false,
		message: err.message || 'Internal server error'
	});
});

export { app };