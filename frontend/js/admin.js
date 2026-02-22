const API_URL = 'http://localhost:5000/api';

// DOM Elements
const adminName = document.getElementById('adminName');
const logoutBtn = document.getElementById('logoutBtn');
const menuItems = document.querySelectorAll('.menu-item');
const addRoomForm = document.getElementById('addRoomForm');
const roomsList = document.getElementById('roomsList');
const bookingsList = document.getElementById('bookingsList');
const refreshDataBtn = document.getElementById('refreshData');
const filterLocation = document.getElementById('filterLocation');
const searchRoom = document.getElementById('searchRoom');
const editModal = document.getElementById('editModal');
const closeEditBtn = document.getElementById('closeEdit');
const editRoomForm = document.getElementById('editRoomForm');
const editRoomName = document.getElementById('editRoomName');
const editRoomLocation = document.getElementById('editRoomLocation');
const editRoomPrice = document.getElementById('editRoomPrice');
const editRoomCapacity = document.getElementById('editRoomCapacity');
const editRoomDescription = document.getElementById('editRoomDescription');
const editRoomAmenities = document.getElementById('editRoomAmenities');
const editRoomImage = document.getElementById('editRoomImage');
const statRooms = document.getElementById('statRooms');
const statBookings = document.getElementById('statBookings');
const statAvailable = document.getElementById('statAvailable');
const adminInitial = document.getElementById('adminInitial');
const profileToggle = document.getElementById('profileToggle');
const profileMenu = document.getElementById('profileMenu');
const adminAvatar = document.getElementById('adminAvatar');
const adminNameMenu = document.getElementById('adminNameMenu');
const adminEmailMenu = document.getElementById('adminEmailMenu');
const manageAccountBtn = document.getElementById('manageAccountBtn');
const accountModal = document.getElementById('accountModal');
const closeAccountBtn = document.getElementById('closeAccount');
const accountForm = document.getElementById('accountForm');
const accountName = document.getElementById('accountName');
const accountEmail = document.getElementById('accountEmail');
const accountPassword = document.getElementById('accountPassword');
const accountAvatar = document.getElementById('accountAvatar');

const DEFAULT_AVATAR = 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80';

let roomsCache = [];
let bookingsCache = [];
let currentEditRoomId = null;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  checkAdminStatus();
  setupEventListeners();
  loadAllRooms();
  loadAllBookings();
});

// Check if user is admin
function checkAdminStatus() {
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  if (!token || user.userType !== 'admin') {
    alert('Unauthorized access. Redirecting to home...');
    window.location.href = 'index.html';
    return;
  }

  adminName.textContent = user.name || 'Admin';
  setProfileUI(user);
}

// Logout
logoutBtn.addEventListener('click', () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = 'index.html';
});

// Setup menu item clicks
function setupEventListeners() {
  menuItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      
      // Remove active class from all items
      menuItems.forEach(m => m.classList.remove('active'));
      item.classList.add('active');

      // Hide all sections
      document.querySelectorAll('.admin-section').forEach(s => {
        s.classList.remove('active');
      });

      // Show selected section
      const sectionId = item.dataset.section;
      document.getElementById(sectionId).classList.add('active');

      // Load data if needed
      if (sectionId === 'manage-rooms') {
        loadAllRooms();
      } else if (sectionId === 'bookings') {
        loadAllBookings();
      }
    });
  });

  refreshDataBtn?.addEventListener('click', () => {
    loadAllRooms();
    loadAllBookings();
  });

  filterLocation?.addEventListener('change', applyFilters);
  searchRoom?.addEventListener('input', applyFilters);

  closeEditBtn?.addEventListener('click', closeEditModal);

  editModal?.addEventListener('click', (e) => {
    if (e.target === editModal) closeEditModal();
  });

  editRoomForm?.addEventListener('submit', handleEditSubmit);

  profileToggle?.addEventListener('click', (e) => {
    e.stopPropagation();
    profileMenu.classList.toggle('hidden');
  });

  document.addEventListener('click', () => {
    profileMenu?.classList.add('hidden');
  });

  profileMenu?.addEventListener('click', (e) => e.stopPropagation());

  manageAccountBtn?.addEventListener('click', () => {
    openAccountModal();
    profileMenu?.classList.add('hidden');
  });

  closeAccountBtn?.addEventListener('click', closeAccountModal);

  accountModal?.addEventListener('click', (e) => {
    if (e.target === accountModal) closeAccountModal();
  });

  accountForm?.addEventListener('submit', handleAccountSubmit);
}

// Add Room Form Submit
addRoomForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const token = localStorage.getItem('token');
  const roomData = {
    roomName: document.getElementById('roomName').value,
    location: document.getElementById('roomLocation').value,
    price: parseInt(document.getElementById('roomPrice').value),
    capacity: parseInt(document.getElementById('roomCapacity').value),
    description: document.getElementById('roomDescription').value,
    amenities: document.getElementById('roomAmenities').value.split(',').map(a => a.trim()),
    image: document.getElementById('roomImage').value
  };

  try {
    const response = await fetch(`${API_URL}/hotel/add-room`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(roomData)
    });

    const data = await response.json();
    const messageDiv = document.getElementById('addRoomMessage');

    if (response.ok) {
      messageDiv.className = 'success';
      messageDiv.textContent = 'Room added successfully!';
      addRoomForm.reset();
      loadAllRooms();
      
      setTimeout(() => {
        messageDiv.style.display = 'none';
      }, 3000);
    } else {
      messageDiv.className = 'error';
      messageDiv.textContent = data.message || 'Failed to add room';
    }
  } catch (err) {
    const messageDiv = document.getElementById('addRoomMessage');
    messageDiv.className = 'error';
    messageDiv.textContent = 'Error: ' + err.message;
  }
});

// Load all rooms
async function loadAllRooms() {
  const token = localStorage.getItem('token');

  try {
    const response = await fetch(`${API_URL}/hotel/rooms`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    const rooms = await response.json();
    roomsCache = rooms;
    renderRooms(roomsCache);
    updateStats();
  } catch (err) {
    roomsList.innerHTML = '<p style="color: red;">Error loading rooms: ' + err.message + '</p>';
  }
}

// Load all bookings
async function loadAllBookings() {
  const token = localStorage.getItem('token');

  try {
    const response = await fetch(`${API_URL}/hotel/all-bookings`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    const bookings = await response.json();
    bookingsCache = bookings;
    renderBookings(bookingsCache);
    updateStats();
  } catch (err) {
    bookingsList.innerHTML = '<p style="color: red;">Error loading bookings: ' + err.message + '</p>';
  }
}

function renderRooms(list) {
  roomsList.innerHTML = '';

  if (!list || list.length === 0) {
    roomsList.innerHTML = '<p style="text-align: center; color: #999;">No rooms added yet</p>';
    return;
  }

  list.forEach(room => {
    const roomCard = document.createElement('div');
    roomCard.className = 'room-item';

    const isAvailable = (room.bookedDates || []).length === 0;

    roomCard.innerHTML = `
      <div class="room-details">
        <h3>${room.roomName}</h3>
        <p><strong>Location:</strong> ${room.location}</p>
        <p><strong>Price:</strong> ₹${room.price} per night</p>
        <p><strong>Capacity:</strong> ${room.capacity} guests</p>
        <p><strong>Description:</strong> ${room.description || 'N/A'}</p>
        <p><strong>Amenities:</strong> ${(room.amenities || []).join(', ') || 'N/A'}</p>
        <p><strong>Booked Dates:</strong> ${(room.bookedDates || []).length} booking(s)</p>
      </div>
      <div class="room-actions">
        <span class="room-status ${isAvailable ? 'available' : 'unavailable'}">${isAvailable ? '✓ Available' : '✗ Booked'}</span>
        <button class="btn btn-ghost" data-edit="${room._id}">Edit</button>
        <button class="btn btn-danger-outline" data-delete="${room._id}">Delete</button>
      </div>
    `;

    roomCard.querySelector('[data-edit]')?.addEventListener('click', () => openEditModal(room));
    roomCard.querySelector('[data-delete]')?.addEventListener('click', () => deleteRoom(room._id));

    roomsList.appendChild(roomCard);
  });
}

function renderBookings(list) {
  bookingsList.innerHTML = '';

  if (!list || list.length === 0) {
    bookingsList.innerHTML = '<p style="text-align: center; color: #999;">No bookings yet</p>';
    return;
  }

  list.forEach(booking => {
    const bookingCard = document.createElement('div');
    bookingCard.className = 'booking-item';

    const checkIn = new Date(booking.checkInDate).toLocaleDateString();
    const checkOut = new Date(booking.checkOutDate).toLocaleDateString();

    bookingCard.innerHTML = `
      <h3>${booking.roomId?.roomName || 'Unknown Room'}</h3>
      <p><strong>Guest:</strong> ${booking.userId?.name || 'Unknown'} (${booking.userId?.email || 'N/A'})</p>
      <p><strong>Check-in:</strong> ${checkIn}</p>
      <p><strong>Check-out:</strong> ${checkOut}</p>
      <p><strong>Guests:</strong> ${booking.numberOfGuests}</p>
      <p><strong>Total Price:</strong> ₹${booking.totalPrice}</p>
      <p><strong>Status:</strong> <span style="color: ${booking.status === 'confirmed' ? 'green' : 'red'}">${booking.status.toUpperCase()}</span></p>
    `;

    bookingsList.appendChild(bookingCard);
  });
}

function applyFilters() {
  const loc = filterLocation?.value || '';
  const term = (searchRoom?.value || '').toLowerCase();
  let filtered = roomsCache.slice();

  if (loc) {
    filtered = filtered.filter(r => r.location === loc);
  }

  if (term) {
    filtered = filtered.filter(r => (r.roomName || '').toLowerCase().includes(term));
  }

  renderRooms(filtered);
}

function updateStats() {
  if (statRooms) statRooms.textContent = roomsCache.length || '--';
  if (statBookings) statBookings.textContent = bookingsCache.length || '--';
  if (statAvailable) {
    const available = roomsCache.filter(r => (r.bookedDates || []).length === 0).length;
    statAvailable.textContent = available;
  }
}

function setProfileUI(user) {
  const initials = (user.name || 'Admin User')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(s => s[0]?.toUpperCase())
    .join('') || 'AD';

  const avatarUrl = user.avatarUrl || DEFAULT_AVATAR;

  setAvatar(adminInitial, initials, avatarUrl);
  setAvatar(adminAvatar, initials, avatarUrl);
  if (adminNameMenu) adminNameMenu.textContent = user.name || 'Admin';
  if (adminEmailMenu) adminEmailMenu.textContent = user.email || '';

  if (accountName) accountName.value = user.name || '';
  if (accountEmail) accountEmail.value = user.email || '';
  if (accountAvatar) accountAvatar.value = user.avatarUrl || '';
  if (accountPassword) accountPassword.value = '';
}

function openAccountModal() {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  setProfileUI(user);
  accountModal?.classList.remove('hidden');
}

function closeAccountModal() {
  accountModal?.classList.add('hidden');
}

function setAvatar(el, initials, url) {
  if (!el) return;
  el.textContent = initials;
  el.style.backgroundImage = `url(${url})`;
  el.style.backgroundSize = 'cover';
  el.style.backgroundPosition = 'center';
  el.style.color = '#fff';
}

function openEditModal(room) {
  currentEditRoomId = room._id;
  editRoomName.value = room.roomName || '';
  editRoomLocation.value = room.location || '';
  editRoomPrice.value = room.price || '';
  editRoomCapacity.value = room.capacity || '';
  editRoomDescription.value = room.description || '';
  editRoomAmenities.value = (room.amenities || []).join(', ');
  editRoomImage.value = room.image || '';

  editModal.classList.remove('hidden');
}

function closeEditModal() {
  currentEditRoomId = null;
  editModal.classList.add('hidden');
}

async function handleEditSubmit(e) {
  e.preventDefault();
  if (!currentEditRoomId) return;

  const token = localStorage.getItem('token');
  const payload = {
    roomName: editRoomName.value,
    location: editRoomLocation.value,
    price: parseInt(editRoomPrice.value, 10),
    capacity: parseInt(editRoomCapacity.value, 10),
    description: editRoomDescription.value,
    amenities: editRoomAmenities.value.split(',').map(a => a.trim()).filter(Boolean),
    image: editRoomImage.value
  };

  try {
    const res = await fetch(`${API_URL}/hotel/rooms/${currentEditRoomId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      const data = await parseResponse(res);
      alert(data.message || 'Failed to update room');
      return;
    }

    closeEditModal();
    await loadAllRooms();
  } catch (err) {
    alert('Error updating room: ' + err.message);
  }
}

async function deleteRoom(id) {
  const confirmed = confirm('Delete this room? This will also remove its bookings.');
  if (!confirmed) return;

  const token = localStorage.getItem('token');

  try {
    const res = await fetch(`${API_URL}/hotel/rooms/${id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (!res.ok) {
      const data = await parseResponse(res);
      alert(data.message || 'Failed to delete room');
      return;
    }

    await loadAllRooms();
    await loadAllBookings();
  } catch (err) {
    alert('Error deleting room: ' + err.message);
  }
}

async function parseResponse(res) {
  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch (_) {
    return { message: text || 'Unexpected response from server' };
  }
}

async function handleAccountSubmit(e) {
  e.preventDefault();
  const token = localStorage.getItem('token');

  const payload = {
    name: accountName.value,
    email: accountEmail.value,
    avatarUrl: accountAvatar.value
  };
  if (accountPassword.value) {
    payload.password = accountPassword.value;
  }

  try {
    const res = await fetch(`${API_URL}/auth/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(payload)
    });

    const data = await parseResponse(res);
    if (!res.ok) {
      alert(data.message || 'Failed to update profile');
      return;
    }

    if (data.token) localStorage.setItem('token', data.token);
    if (data.user) localStorage.setItem('user', JSON.stringify(data.user));
    setProfileUI(data.user || {});
    adminName.textContent = (data.user && data.user.name) || 'Admin';
    closeAccountModal();
    alert('Profile updated');
  } catch (err) {
    alert('Error updating profile: ' + err.message);
  }
}
