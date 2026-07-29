const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const routes = require('./routes');
// const { errorHandler } = require('./middlewares/errorHandler');

const app = express();

// Trust proxy for proper IP address detection
app.set('trust proxy', true);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
    
app.use(cors());
app.use(helmet());
app.use(morgan('dev'));
app.use(express.json());

// // Remove security headers for /uploads to allow cross-origin image loading
app.use('/uploads', (req, res, next) => {
  res.removeHeader('Cross-Origin-Resource-Policy');
  res.removeHeader('Content-Security-Policy');
  next();
});
app.use('/uploads', cors({ origin: 'http://localhost:3000' }));
// Serve uploads from environment-based path
const uploadsPath = process.env.UPLOAD_PATH || 'uploads';
app.use('/uploads', express.static(uploadsPath));

app.use('/api', routes);

// app.use(errorHandler);

module.exports = app;
