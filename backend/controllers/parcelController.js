const Parcel = require('../models/Parcel');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');
const parcelEvents = require('../events/parcelEvents');

// Allowed forward-only status progression
const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

// Calculates parcel charge: base 50 + 20/kg, x1.5 for express, rounded to nearest rupee
const calculateCharge = (weightKg, serviceType) => {
  let amount = 50 + 20 * weightKg;
  if (serviceType === 'express') {
    amount = amount * 1.5;
  }
  return Math.round(amount);
};

// POST /api/v1/parcels
const createParcel = async (req, res, next) => {
  try {
    const { originHubId, destinationCity, weightKg, serviceType } = req.body;

    // Verify origin hub exists and is operational
    const hub = await Hub.findById(originHubId);
    if (!hub || !hub.isOperational) {
      return res.status(400).json({
        success: false,
        message: 'Origin hub not found or is currently not operational.',
      });
    }

    // Always compute charge and trackingId on the server
    const charge = calculateCharge(weightKg, serviceType);
    const randomDigits = Math.floor(100 + Math.random() * 900);
    const trackingId = `SP${Date.now()}${randomDigits}`;

    const parcel = await Parcel.create({
      trackingId,
      customerId: req.user.id,
      originHubId,
      destinationCity,
      weightKg,
      serviceType,
      charge,
      status: 'booked',
    });

    // Look up customer email and emit event without blocking the 201 response
    try {
      const customer = await Customer.findById(req.user.id);
      parcelEvents.emit('parcel-booked', {
        trackingId: parcel.trackingId,
        destinationCity: parcel.destinationCity,
        email: customer ? customer.email : '',
      });
    } catch (notifyErr) {
      console.error('Failed to emit parcel-booked event:', notifyErr.message);
    }

    res.status(201).json({
      success: true,
      data: parcel,
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/v1/parcels/my
const getMyParcels = async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city');

    res.status(200).json({
      success: true,
      data: parcels,
    });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/v1/parcels/:id/cancel
const cancelParcel = async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found.',
      });
    }

    // Ensure only the parcel owner can cancel it
    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden. You can only cancel your own parcels.',
      });
    }

    if (parcel.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: 'Only booked parcels can be cancelled.',
      });
    }

    parcel.status = 'cancelled';
    await parcel.save();
    await parcel.populate('originHubId', 'name city');

    res.status(200).json({
      success: true,
      data: parcel,
    });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/v1/parcels/:id/status
const updateParcelStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found.',
      });
    }

    const currentIndex = FLOW.indexOf(parcel.status);
    if (parcel.status === 'cancelled' || currentIndex === -1) {
      return res.status(400).json({
        success: false,
        message: `Cannot update status of a parcel that is '${parcel.status}'.`,
      });
    }

    const nextIndex = FLOW.indexOf(status);
    // Only allow moving strictly one step forward in FLOW
    if (nextIndex !== currentIndex + 1) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition from '${parcel.status}' to '${status}'.`,
      });
    }

    parcel.status = status;
    await parcel.save();

    res.status(200).json({
      success: true,
      data: parcel,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createParcel,
  getMyParcels,
  cancelParcel,
  updateParcelStatus,
};
