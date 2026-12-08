// 1. Load environment variables
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const requestLogger = require('./middleware/requestLogger');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

// 2. Connect to MongoDB
connectDB();

// 3. Global middleware
app.use(requestLogger);
app.use(cors());
app.use(express.json());

// 4. API routes under /api/v1/ (to be added)

// 5. 404 handler for unmatched routes
app.use(notFound);

// 6. Global error handler (must be last)
app.use(errorHandler);

// 7. Start the server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
