const parcelEvents = require('../events/parcelEvents');

// Background listener for parcel booking notifications
parcelEvents.on('parcel-booked', async (data) => {
  try {
    console.log(`[NOTIFY] start ${new Date().toISOString()}`);

    // Simulate a 2-second SMS sending delay
    await new Promise((r) => setTimeout(r, 2000));

    console.log(
      `[NOTIFY] done ${new Date().toISOString()} | trackingId=${data.trackingId} | destination=${data.destinationCity} | email=${data.email}`
    );
  } catch (err) {
    // Log error and never rethrow from background listener
    console.error('[NOTIFY] error:', err.message);
  }
});
