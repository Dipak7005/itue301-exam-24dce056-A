const EventEmitter = require('events');

// Custom EventEmitter class for parcel lifecycle events
class ParcelEvents extends EventEmitter {}

// Export one shared instance across the application
module.exports = new ParcelEvents();
