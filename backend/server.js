import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import connectDB from './config/db.js';
import routes from './routes/index.js';

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL }), express.json());
app.use('/api', routes);
app.use((err, req, res, next) => {
  const bad = ['ValidationError', 'CastError'].includes(err.name);
  const status = err.status || (bad ? 400 : 500);
  if (status === 500) console.error(err);
  res.status(status).json({ message: status === 500 ? 'Server error' : err.message });
});

await connectDB();
app.listen(process.env.PORT || 5000, () => console.log('Database Connected.API running'));
