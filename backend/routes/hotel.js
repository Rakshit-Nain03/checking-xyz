const express = require('express');
const Room = require('../models/Room');
const Booking = require('../models/Booking');
const jwt = require('jsonwebtoken');
const router = express.Router();

// Middleware to verify token
const verifyToken = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) {
    return res.status(401).json({ message: 'No token provided' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.userId;
    req.userType = decoded.userType;
    next();
  } catch (err) {
    res.status(401).json({ message: 'Invalid token' });
  }
};

// Admin: Add new room
router.post('/add-room', verifyToken, async (req, res) => {
  try {
    if (req.userType !== 'admin') {
      return res.status(403).json({ message: 'Only admins can add rooms' });
    }

    const { roomName, location, price, capacity, description, amenities, image } = req.body;

    const room = new Room({
      roomName,
      location,
      price,
      capacity,
      description,
      amenities,
      image
    });

    await room.save();
    res.status(201).json({ message: 'Room added successfully', room });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Admin: Update room
router.put('/rooms/:id', verifyToken, async (req, res) => {
  try {
    if (req.userType !== 'admin') {
      return res.status(403).json({ message: 'Only admins can update rooms' });
    }

    const updates = (({ roomName, location, price, capacity, description, amenities, image }) => ({
      roomName,
      location,
      price,
      capacity,
      description,
      amenities,
      image
    }))(req.body);

    const room = await Room.findByIdAndUpdate(req.params.id, updates, { new: true });

    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    res.json({ message: 'Room updated successfully', room });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Admin: Delete room
router.delete('/rooms/:id', verifyToken, async (req, res) => {
  try {
    if (req.userType !== 'admin') {
      return res.status(403).json({ message: 'Only admins can delete rooms' });
    }

    const room = await Room.findByIdAndDelete(req.params.id);

    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    await Booking.deleteMany({ roomId: req.params.id });

    res.json({ message: 'Room deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get rooms by location
router.get('/rooms/:location', async (req, res) => {
  try {
    const { location } = req.params;
    const rooms = await Room.find({ location });
    res.json(rooms);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get all rooms
router.get('/rooms', async (req, res) => {
  try {
    const rooms = await Room.find();
    res.json(rooms);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Book a room
router.post('/book-room', verifyToken, async (req, res) => {
  try {
    const { roomId, checkInDate, checkOutDate, numberOfGuests } = req.body;

    const room = await Room.findById(roomId);
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    // Check if room is available for these dates
    const conflict = room.bookedDates.some(booking => {
      const checkIn = new Date(checkInDate);
      const checkOut = new Date(checkOutDate);
      const bookingCheckIn = new Date(booking.checkIn);
      const bookingCheckOut = new Date(booking.checkOut);

      return (checkIn < bookingCheckOut && checkOut > bookingCheckIn);
    });

    if (conflict) {
      return res.status(400).json({ message: 'Room not available for selected dates' });
    }

    const nights = Math.ceil((new Date(checkOutDate) - new Date(checkInDate)) / (1000 * 60 * 60 * 24));
    const totalPrice = room.price * nights;

    // Create booking
    const booking = new Booking({
      userId: req.userId,
      roomId,
      checkInDate,
      checkOutDate,
      numberOfGuests,
      totalPrice
    });

    await booking.save();

    // Update room's booked dates
    room.bookedDates.push({
      checkIn: checkInDate,
      checkOut: checkOutDate,
      userId: req.userId
    });

    await room.save();

    res.status(201).json({ message: 'Room booked successfully', booking });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get user's bookings
router.get('/my-bookings', verifyToken, async (req, res) => {
  try {
    const bookings = await Booking.find({ userId: req.userId }).populate('roomId');
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Cancel booking
router.put('/cancel-booking/:bookingId', verifyToken, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.bookingId);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.userId.toString() !== req.userId) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    booking.status = 'cancelled';
    await booking.save();

    // Remove from room's booked dates
    const room = await Room.findById(booking.roomId);
    room.bookedDates = room.bookedDates.filter(
      bd => bd.userId.toString() !== req.userId
    );
    await room.save();

    res.json({ message: 'Booking cancelled successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get all bookings (admin)
router.get('/all-bookings', verifyToken, async (req, res) => {
  try {
    if (req.userType !== 'admin') {
      return res.status(403).json({ message: 'Only admins can view all bookings' });
    }

    const bookings = await Booking.find().populate('userId').populate('roomId');
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
