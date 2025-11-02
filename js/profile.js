// Profile Page JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // Check authentication
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user'));
    
    if (!token || !user) {
        window.location.href = 'login.html';
        return;
    }

    // Load user info
    loadUserProfile();
    loadUserOrders();

    // Tab switching functionality
    const tabBtns = document.querySelectorAll('.tab-btn');
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            if (btn.classList.contains('logout-btn')) return;
            
            // Remove active class from all tabs
            tabBtns.forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(content => {
                content.classList.add('hidden');
            });

            // Add active class to clicked tab
            btn.classList.add('active');
            document.getElementById(`${btn.dataset.tab}-tab`).classList.remove('hidden');
        });
    });

    // Handle profile update form
    document.getElementById('profile-form').addEventListener('submit', updateProfile);
});

function loadUserProfile() {
    const user = JSON.parse(localStorage.getItem('user'));
    document.getElementById('profile-name').textContent = user.name;
    document.getElementById('profile-email').textContent = user.email;
    
    // Fill update form
    document.getElementById('update-name').value = user.name;
    document.getElementById('update-email').value = user.email;
}

async function loadUserOrders() {
    const token = localStorage.getItem('token');
    try {
        const response = await fetch(`${API_URL}/orders`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        const data = await response.json();
        
        const ordersList = document.getElementById('orders-list');
        if (data.orders && data.orders.length > 0) {
            ordersList.innerHTML = data.orders.map(order => `
                <div class="order-card">
                    <div class="order-header">
                        <h4>Order #${order._id.slice(-6)}</h4>
                        <span class="order-status ${order.status.toLowerCase()}">${order.status}</span>
                    </div>
                    <div class="order-date">Ordered on: ${new Date(order.createdAt).toLocaleDateString()}</div>
                    <div class="order-shipping">
                        <h5>Shipping To:</h5>
                        <p>${order.shippingAddress.name} • ${order.shippingAddress.phone}</p>
                        <p>${order.shippingAddress.address}${order.shippingAddress.landmark ? ', ' + order.shippingAddress.landmark : ''}</p>
                        <p>${order.shippingAddress.state} - ${order.shippingAddress.pincode}</p>
                    </div>
                    <div class="order-items">
                        ${order.items.map(item => `
                            <div class="order-item">
                                <img src="${item.image}" alt="${item.name}">
                                <div class="item-details">
                                    <p>${item.name}</p>
                                    <p>Quantity: ${item.quantity}</p>
                                    <p>₹${item.price}</p>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                    <div class="order-total">Total: ₹${order.total}</div>
                </div>
            `).join('');
        } else {
            ordersList.innerHTML = '<p class="no-orders">No orders yet</p>';
        }
    } catch (error) {
        console.error('Error loading orders:', error);
        document.getElementById('orders-list').innerHTML = 
            '<p class="error">Error loading orders. Please try again later.</p>';
    }
}

async function updateProfile(e) {
    e.preventDefault();
    const token = localStorage.getItem('token');
    const formData = {
        name: document.getElementById('update-name').value,
        password: document.getElementById('update-password').value
    };

    try {
        const response = await fetch(`${API_URL}/profile/update`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(formData)
        });

        const data = await response.json();
        if (response.ok) {
            // Update local storage
            const user = JSON.parse(localStorage.getItem('user'));
            user.name = formData.name;
            localStorage.setItem('user', JSON.stringify(user));
            
            // Update display
            loadUserProfile();
            alert('Profile updated successfully!');
            document.getElementById('update-password').value = '';
        } else {
            alert(data.message || 'Error updating profile');
        }
    } catch (error) {
        console.error('Error updating profile:', error);
        alert('Error updating profile. Please try again later.');
    }
}