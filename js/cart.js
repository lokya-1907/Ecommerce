function loadCart() {
  const cart = JSON.parse(localStorage.getItem("cart")) || [];
  const cartContainer = document.getElementById("cart-items");
  const totalEl = document.getElementById("cart-total");
  cartContainer.innerHTML = "";

  if (cart.length === 0) {
    cartContainer.innerHTML = "<p>Your cart is empty.</p>";
    totalEl.innerText = "Total: ₹0";
    updateCartCount();
    return;
  }

  let total = 0;

  cart.forEach((item, index) => {
    total += item.price * item.qty;

    const div = document.createElement("div");
    div.className = "cart-item";

    div.innerHTML = `
      <img src="${item.image}" alt="${item.name}" />
      <div class="cart-details">
        <h3>${item.name}</h3>
        <p>₹${item.price} x ${item.qty} = ₹${item.price * item.qty}</p>
        <div class="qty-controls">
          <button class="qty-btn" onclick="decreaseQty(${index})">-</button>
          <span>${item.qty}</span>
          <button class="qty-btn" onclick="increaseQty(${index})">+</button>
        </div>
      </div>
      <button class="remove-btn" onclick="removeItem(${index})">Remove</button>
    `;

    cartContainer.appendChild(div);
  });

  totalEl.innerText = `Total: ₹${total}`;
  updateCartCount();
}

function updateCartCount() {
  const cart = JSON.parse(localStorage.getItem("cart")) || [];
  document.querySelectorAll("#cart-count").forEach(el => {
    el.innerText = cart.reduce((sum, item) => sum + item.qty, 0);
  });
}

function increaseQty(index) {
  const cart = JSON.parse(localStorage.getItem("cart")) || [];
  cart[index].qty += 1;
  localStorage.setItem("cart", JSON.stringify(cart));
  loadCart();
}

function decreaseQty(index) {
  const cart = JSON.parse(localStorage.getItem("cart")) || [];
  if (cart[index].qty > 1) {
    cart[index].qty -= 1;
  } else {
    cart.splice(index, 1);
  }
  localStorage.setItem("cart", JSON.stringify(cart));
  loadCart();
}

function removeItem(index) {
  const cart = JSON.parse(localStorage.getItem("cart")) || [];
  cart.splice(index, 1);
  localStorage.setItem("cart", JSON.stringify(cart));
  loadCart();
}

function emptyCart() {
  if (confirm("Are you sure you want to empty the cart?")) {
    localStorage.removeItem("cart");
    loadCart();
  }
}

// Make sure all products added from main.js include qty
function fixQtyOnLoad() {
  const cart = JSON.parse(localStorage.getItem("cart")) || [];
  cart.forEach(item => {
    if (!item.qty) item.qty = 1;
  });
  localStorage.setItem("cart", JSON.stringify(cart));
}

async function placeOrder(event) {
  event.preventDefault();
  
  const cart = JSON.parse(localStorage.getItem("cart")) || [];
  if (cart.length === 0) {
    alert("Your cart is empty! Please add items before placing an order.");
    return;
  }

  const token = localStorage.getItem('token');
  if (!token) {
    window.location.href = 'login.html';
    return;
  }

  // Get form values
  const orderData = {
    items: cart,
    total: parseFloat(document.getElementById("cart-total").innerText.replace("Total: ₹", "")),
    shippingAddress: {
      name: document.getElementById("name").value,
      email: document.getElementById("email").value,
      phone: document.getElementById("phone").value,
      address: document.getElementById("address").value,
      state: document.getElementById("state").value,
      pincode: document.getElementById("pincode").value,
      landmark: document.getElementById("landmark").value
    },
    paymentMethod: document.getElementById("payment").value
  };

  // Basic client-side validation for address fields
  if (!orderData.shippingAddress.state || !orderData.shippingAddress.pincode) {
    alert('Please fill in state and pincode.');
    return;
  }
  // pincode numeric check (India 6-digit example)
  const pin = orderData.shippingAddress.pincode.replace(/\s+/g, '');
  if (!/^\d{4,6}$/.test(pin)) {
    // allow 4-6 digits (some regions vary); adjust as needed
    alert('Please enter a valid pincode (4-6 digits).');
    return;
  }

  try {
    const response = await fetch('http://localhost:4000/api/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(orderData)
    });

    const data = await response.json();

    if (response.ok) {
      alert("Order placed successfully! You can track your order in your profile.");
      
      // Clear the cart
      localStorage.removeItem("cart");
      
      // Reset the form
      document.getElementById("order-form").reset();
      hideOrderForm();
      
      // Reload cart display
      loadCart();

      // Redirect to profile page to see order
      setTimeout(() => {
        window.location.href = 'profile.html';
      }, 1500);
    } else {
      throw new Error(data.message || 'Error placing order');
    }
  } catch (error) {
    console.error('Error placing order:', error);
    alert(error.message || 'Error placing order. Please try again.');
  }
}

function showOrderForm() {
  const cart = JSON.parse(localStorage.getItem("cart")) || [];
  if (cart.length === 0) {
    alert("Your cart is empty! Please add items before placing an order.");
    return;
  }
  document.getElementById("orderModal").style.display = "block";
}

function hideOrderForm() {
  document.getElementById("orderModal").style.display = "none";
}

// Close modal when clicking outside
window.onclick = function(event) {
  const modal = document.getElementById("orderModal");
  if (event.target == modal) {
    hideOrderForm();
  }
}

window.onload = () => {
  fixQtyOnLoad();
  loadCart();
};
