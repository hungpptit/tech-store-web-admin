import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import helmet from 'helmet';
import morgan from 'morgan';
import apiRoutes from './routes';

dotenv.config();

const app = express();

// Security and Logging middlewares
app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

// Routes
app.use('/api', apiRoutes);

const PORT = process.env.PORT || 5000;

app.get('/', (req, res) => {
  res.json({ message: 'Tech Store Admin API is running' });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});