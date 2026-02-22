const API_URL = 'http://localhost:5000/api';

// DOM Elements
const userName = document.getElementById('userName');
const logoutBtn = document.getElementById('logoutBtn');
const myBookingsList = document.getElementById('myBookingsList');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  checkUserStatus();
  loadMyBookings();
});

// Check if user is logged in
function checkUserStatus() {
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  if (!token) {
    window.location.href = 'index.html';
    return;
  }

  if (user.userType === 'admin') {
    window.location.href = 'admin.html';
    return;
  }

  userName.textContent = user.name;
}

// Logout
logoutBtn.addEventListener('click', () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = 'index.html';
});

// Load user's bookings
async function loadMyBookings() {
  const token = localStorage.getItem('token');

  try {
    const response = await fetch(`${API_URL}/hotel/my-bookings`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    const bookings = await response.json();
    myBookingsList.innerHTML = '';

    if (bookings.length === 0) {
      myBookingsList.innerHTML = '<div class="no-bookings">No bookings yet. <a href="index.html">Book a room now!</a></div>';
      return;
    }

    bookings.forEach(booking => {
      const bookingCard = document.createElement('div');
      bookingCard.className = 'booking-card';
      
      const checkIn = new Date(booking.checkInDate).toLocaleDateString();
      const checkOut = new Date(booking.checkOutDate).toLocaleDateString();
      const nights = Math.ceil((new Date(booking.checkOutDate) - new Date(booking.checkInDate)) / (1000 * 60 * 60 * 24));
      
      bookingCard.innerHTML = `
        <div class="booking-info">
          <h3>${booking.roomId?.roomName || 'Unknown Room'}</h3>
          <p><strong>Location:</strong> ${booking.roomId?.location || 'N/A'}</p>
          <p><strong>Check-in:</strong> ${checkIn}</p>
          <p><strong>Check-out:</strong> ${checkOut}</p>
          <p><strong>Nights:</strong> ${nights}</p>
          <p><strong>Guests:</strong> ${booking.numberOfGuests}</p>
          <p><strong>Total Price:</strong> ₹${booking.totalPrice}</p>
        </div>
        <div>
          <span class="booking-status ${booking.status}">
            ${booking.status === 'confirmed' ? '✓ ' : '✗ '}${booking.status.toUpperCase()}
          </span>
          ${booking.status === 'confirmed' ? 
            `<button class="btn btn-danger" style="margin-top: 1rem;" onclick="cancelBooking('${booking._id}')">
              Cancel Booking
            </button>` 
            : ''}
        </div>
      `;
      
      myBookingsList.appendChild(bookingCard);
    });
  } catch (err) {
    myBookingsList.innerHTML = '<p style="color: red;">Error loading bookings: ' + err.message + '</p>';
  }
}

// Cancel booking
async function cancelBooking(bookingId) {
  if (!confirm('Are you sure you want to cancel this booking?')) {
    return;
  }

  const token = localStorage.getItem('token');

  try {
    const response = await fetch(`${API_URL}/hotel/cancel-booking/${bookingId}`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    const data = await response.json();

    if (response.ok) {
      alert('Booking cancelled successfully');
      loadMyBookings();
    } else {
      alert(data.message || 'Failed to cancel booking');
    }
  } catch (err) {
    alert('Error: ' + err.message);
  }
}
