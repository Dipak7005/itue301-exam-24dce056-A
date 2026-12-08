const Hub = require('../models/Hub');

// GET /api/v1/hubs
const getAllHubs = async (req, res, next) => {
  try {
    const hubs = await Hub.find();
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

    res.status(200).json({
      success: true,
      data: hub,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getAllHubs, toggleHubStatus };

