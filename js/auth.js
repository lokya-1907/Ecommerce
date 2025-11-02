// Handle user authentication state
let currentUser = JSON.parse(localStorage.getItem('user')) || null;
const API_URL = 'http://localhost:4000/api';

// Update UI based on auth state
function updateAuthUI() {
  const loginLinks = document.querySelectorAll('.nav-links li:last-child a');
  loginLinks.forEach(link => {
    if (currentUser) {
      link.innerHTML = '👤 ' + currentUser.name;
      link.href = 'profile.html';
      link.removeAttribute('onclick'); // Remove any existing onclick handler
      
      // Add dropdown for logout
      const dropdownContent = document.createElement('div');
      dropdownContent.className = 'dropdown-content';
      const logoutBtn = document.createElement('a');
      logoutBtn.href = '#';
      logoutBtn.innerHTML = '🚪 Logout';
      logoutBtn.onclick = logout;
      dropdownContent.appendChild(logoutBtn);
      
      const parentLi = link.parentElement;
      parentLi.className = 'user-dropdown';
      parentLi.appendChild(dropdownContent);
    } else {
      // Remove dropdown if exists
      const parentLi = link.parentElement;
      if (parentLi.className === 'user-dropdown') {
        const dropdown = parentLi.querySelector('.dropdown-content');
        if (dropdown) parentLi.removeChild(dropdown);
        parentLi.className = '';
      }
      link.innerHTML = '👤 Login';
      link.href = 'login.html';
      link.onclick = null;
    }
  });
}

// Register form handler
if (document.getElementById('register-form')) {
  document.getElementById('register-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirm-password').value;

    if (password !== confirmPassword) {
      alert('Passwords do not match!');
      return;
    }

    try {
      const response = await fetch(`${API_URL}/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ name, email, password })
      });

      const data = await response.json();

      if (response.ok) {
        // Auto-login after successful registration
        try {
          const loginRes = await fetch(`${API_URL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
          });
          const loginData = await loginRes.json();
          if (loginRes.ok) {
            localStorage.setItem('token', loginData.token);
            localStorage.setItem('user', JSON.stringify(loginData.user));
            currentUser = loginData.user;
            // Redirect to products page after auto-login
            window.location.href = 'products.html';
            return;
          }
        } catch (err) {
          console.error('Auto-login failed:', err);
        }

        // Fallback: registration succeeded but auto-login failed
        alert('Registration successful! Please login.');
        window.location.href = 'login.html';
      } else {
        alert(data.message || 'Registration failed!');
      }
    } catch (error) {
      console.error('Registration error:', error);
      alert('Registration failed! Please try again.');
    }
  });
}

// Login form handler
if (document.getElementById('login-form')) {
  document.getElementById('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    try {
      const response = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        currentUser = data.user;
        window.location.href = 'index.html';
      } else {
        alert(data.message || 'Login failed!');
      }
    } catch (error) {
      console.error('Login error:', error);
      alert('Login failed! Please try again.');
    }
  });
}

// Logout handler
function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  currentUser = null;
  window.location.href = 'login.html';
}

// Initialize auth state
updateAuthUI();