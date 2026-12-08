const Hub = require('../models/Hub');
const cache = require('../config/cache');

const HUBS_CACHE_KEY = 'hubs:all';

// GET /api/v1/hubs
const getAllHubs = async (req, res, next) => {
  try {
    // Return cached hubs if available
    const cachedHubs = cache.get(HUBS_CACHE_KEY);
    if (cachedHubs) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({
        success: true,
        data: cachedHubs,
      });
    }

    // Otherwise fetch from MongoDB and store in cache
    const hubs = await Hub.find().lean();
    cache.set(HUBS_CACHE_KEY, hubs);

    res.set('X-Cache', 'MISS');
    res.status(200).json({
      success: true,
      data: hubs,
    });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/v1/hubs/:id
const toggleHubStatus = async (req, res, next) => {
  try {
    // Invalid ObjectId throws CastError, handled as 400 by global errorHandler
    const hub = await Hub.findById(req.params.id);

    if (!hub) {
      return res.status(404).json({
        success: false,
        message: 'Hub not found',
      });
    }

    // Flip operational status and save
    hub.isOperational = !hub.isOperational;
    await hub.save();

    // Invalidate hubs cache so the next GET fetches fresh data
    cache.del(HUBS_CACHE_KEY);

    res.status(200).json({
      success: true,
      data: hub,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getAllHubs, toggleHubStatus };

