// 1. Load environment variables
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const requestLogger = require('./middleware/requestLogger');
const { notFound, errorHandler } = require('./middleware/errorHandler');
const authRoutes = require('./routes/authRoutes');
const hubRoutes = require('./routes/hubRoutes');
const parcelRoutes = require('./routes/parcelRoutes');

const app = express();

// 2. Connect to MongoDB
connectDB();

// Register event listeners once at startup
require('./listeners/notificationListener');

// 3. Global middleware
app.use(requestLogger);
app.use(cors());
app.use(express.json());

// 4. API routes under /api/v1/
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/hubs', hubRoutes);
app.use('/api/v1/parcels', parcelRoutes);

// 5. 404 handler for unmatched routes
app.use(notFound);

// 6. Global error handler (must be last)
app.use(errorHandler);

// 7. Start the server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
