const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
  roomName: {
    type: String,
    required: true
  },
  location: {
    type: String,
    enum: ['delhi', 'mumbai', 'bangalore', 'kolkata'],
    required: true
  },
  price: {
    type: Number,
    required: true
  },
  capacity: {
    type: Number,
    required: true
  },
  description: String,
  amenities: [String],
  image: String,
  isAvailable: {
    type: Boolean,
    default: true
  },
  bookedDates: [{
    checkIn: Date,
    checkOut: Date,
    userId: mongoose.Schema.Types.ObjectId
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Room', roomSchema);
