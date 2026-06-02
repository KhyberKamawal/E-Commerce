const BASE_URL = 'http://localhost:5000/api';

async function runTests() {
  console.log('\x1b[35m%s\x1b[0m', '==================================================');
  console.log('\x1b[35m%s\x1b[0m', '    STARTING E-COMMERCE API INTEGRATION TESTS     ');
  console.log('\x1b[35m%s\x1b[0m', '==================================================\n');

  let passedTests = 0;
  let failedTests = 0;

  function reportSuccess(msg) {
    passedTests++;
    console.log(`\x1b[32m✔ [SUCCESS]\x1b[0m ${msg}`);
  }

  function reportFailure(msg, err) {
    failedTests++;
    console.error(`\x1b[31m✘ [FAILED ]\x1b[0m ${msg}`);
    if (err) console.error(`   Detail: ${err}`);
  }

  let userToken = '';
  let adminToken = '';
  let testProductId = '';
  let testOrderId = '';
  let testCartItemId = '';

  // 1. User Registration (New User)
  try {
    const email = `testuser_${Date.now()}@example.com`;
    const res = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Testy Testerson',
        email,
        password: 'Password123'
      })
    });
    const json = await res.json();
    if (res.status === 201 && json.success) {
      reportSuccess(`User registration works! Registered: ${email}`);
    } else {
      reportFailure(`User registration failed. Status: ${res.status}, Message: ${json.message}`);
    }
  } catch (err) {
    reportFailure('User registration failed with network/server error', err.message);
  }

  // 2. Regular User Login
  try {
    const res = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'user@example.com',
        password: 'User123'
      })
    });
    const json = await res.json();
    if (res.status === 200 && json.token) {
      userToken = json.token;
      reportSuccess('Regular User login succeeded!');
    } else {
      reportFailure(`Regular User login failed. Status: ${res.status}, Message: ${json.message}`);
    }
  } catch (err) {
    reportFailure('Regular User login failed with error', err.message);
  }

  // 3. Admin User Login
  try {
    const res = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@example.com',
        password: 'Admin123'
      })
    });
    const json = await res.json();
    if (res.status === 200 && json.token) {
      adminToken = json.token;
      reportSuccess('Admin User login succeeded!');
    } else {
      reportFailure(`Admin User login failed. Status: ${res.status}, Message: ${json.message}`);
    }
  } catch (err) {
    reportFailure('Admin User login failed with error', err.message);
  }

  // 4. Fetch Profile for Regular User
  try {
    const res = await fetch(`${BASE_URL}/auth/me`, {
      headers: { 'Authorization': `Bearer ${userToken}` }
    });
    const json = await res.json();
    if (res.status === 200 && json.success && json.data.role === 'user') {
      reportSuccess(`Fetched profile. Welcome: ${json.data.name} (${json.data.role})`);
    } else {
      reportFailure(`Fetch profile failed. Status: ${res.status}`);
    }
  } catch (err) {
    reportFailure('Fetch profile failed with error', err.message);
  }

  // 5. Get All Products
  let existingProductId = '';
  try {
    const res = await fetch(`${BASE_URL}/products`);
    const json = await res.json();
    if (res.status === 200 && json.success && Array.isArray(json.data)) {
      if (json.data.length > 0) {
        existingProductId = json.data[0]._id;
      }
      reportSuccess(`Get products succeeded! Total products found: ${json.data.length}`);
    } else {
      reportFailure(`Get products failed. Status: ${res.status}`);
    }
  } catch (err) {
    reportFailure('Get products failed with error', err.message);
  }

  // 6. Get Single Product
  if (existingProductId) {
    try {
      const res = await fetch(`${BASE_URL}/products/${existingProductId}`);
      const json = await res.json();
      if (res.status === 200 && json.success) {
        reportSuccess(`Get single product succeeded! Product Title: "${json.data.title}"`);
      } else {
        reportFailure(`Get single product failed. Status: ${res.status}`);
      }
    } catch (err) {
      reportFailure('Get single product failed with error', err.message);
    }
  }

  // 7. Regular User tries to CREATE a product (SHOULD BE FORBIDDEN)
  try {
    const res = await fetch(`${BASE_URL}/products`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${userToken}`
      },
      body: JSON.stringify({
        title: 'Forbidden Smart Speaker',
        description: 'Should not allow creation',
        price: 99.99,
        category: 'Electronics',
        stock: 10
      })
    });
    const json = await res.json();
    if (res.status === 403 || res.status === 401) {
      reportSuccess('Security Check Passed: Regular user is forbidden from creating products!');
    } else {
      reportFailure(`Security Check Failed: Regular user created a product or got wrong status: ${res.status}`);
    }
  } catch (err) {
    reportFailure('Security product creation check failed with error', err.message);
  }

  // 8. Admin User CREATES a product (SHOULD SUCCEED)
  try {
    const res = await fetch(`${BASE_URL}/products`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${adminToken}`
      },
      body: JSON.stringify({
        title: 'Super-Ultra-Premium Coffee Grinder',
        description: 'High end mechanical burr grinder with custom alloy body and precise step adjustments.',
        price: 450.00,
        category: 'Home & Garden',
        stock: 25,
        images: ['https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=800']
      })
    });
    const json = await res.json();
    if (res.status === 201 && json.success) {
      testProductId = json.data._id;
      reportSuccess(`Admin created product successfully! Product ID: ${testProductId}`);
    } else {
      reportFailure(`Admin product creation failed. Status: ${res.status}, Message: ${json.message}`);
    }
  } catch (err) {
    reportFailure('Admin product creation failed with error', err.message);
  }

  // 9. Admin updates a product
  if (testProductId) {
    try {
      const res = await fetch(`${BASE_URL}/products/${testProductId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify({
          price: 399.99,
          stock: 30
        })
      });
      const json = await res.json();
      if (res.status === 200 && json.success && json.data.price === 399.99) {
        reportSuccess('Admin updated product details (price and stock) successfully!');
      } else {
        reportFailure(`Admin product update failed. Status: ${res.status}`);
      }
    } catch (err) {
      reportFailure('Admin product update failed with error', err.message);
    }
  }

  // 10. Regular User adds product to Cart
  const productToAddToCart = testProductId || existingProductId;
  if (productToAddToCart) {
    try {
      const res = await fetch(`${BASE_URL}/cart`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${userToken}`
        },
        body: JSON.stringify({
          productId: productToAddToCart,
          quantity: 2
        })
      });
      const json = await res.json();
      if (res.status === 200 && json.success) {
        reportSuccess('Regular user successfully added product to their cart!');
      } else {
        reportFailure(`Add to cart failed. Status: ${res.status}, Message: ${json.message}`);
      }
    } catch (err) {
      reportFailure('Add to cart failed with error', err.message);
    }
  }

  // 11. Regular User views Cart & captures the cart item
  try {
    const res = await fetch(`${BASE_URL}/cart`, {
      headers: { 'Authorization': `Bearer ${userToken}` }
    });
    const json = await res.json();
    if (res.status === 200 && json.success && Array.isArray(json.data.products)) {
      const cartProducts = json.data.products;
      const foundItem = cartProducts.find(item => item.product && (item.product._id === productToAddToCart || item.product === productToAddToCart));
      testCartItemId = foundItem ? (foundItem.product._id || foundItem.product) : '';
      reportSuccess(`Get user cart succeeded! Items count: ${cartProducts.length}`);
    } else {
      reportFailure(`Get cart failed. Status: ${res.status}`);
    }
  } catch (err) {
    reportFailure('Get cart failed with error', err.message);
  }

  // 12. Regular User updates quantity of an item in the cart
  if (testCartItemId) {
    try {
      const res = await fetch(`${BASE_URL}/cart/${testCartItemId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${userToken}`
        },
        body: JSON.stringify({
          quantity: 3
        })
      });
      const json = await res.json();
      const updatedItem = json.data.products.find(item => item.product && (item.product._id === testCartItemId || item.product === testCartItemId));
      if (res.status === 200 && json.success && updatedItem && updatedItem.quantity === 3) {
        reportSuccess('Update cart item quantity to 3 succeeded!');
      } else {
        reportFailure(`Update cart item quantity failed. Status: ${res.status}`);
      }
    } catch (err) {
      reportFailure('Update cart item quantity failed with error', err.message);
    }
  }

  // 13. Regular User checkouts (places Order)
  try {
    const res = await fetch(`${BASE_URL}/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${userToken}`
      },
      body: JSON.stringify({
        shippingAddress: {
          street: '123 Tech Lane',
          city: 'Silicon Valley',
          state: 'CA',
          zipCode: '94025',
          country: 'USA'
        }
      })
    });
    const json = await res.json();
    if (res.status === 201 && json.success) {
      testOrderId = json.data._id;
      reportSuccess(`Order placed successfully via checkout! Order ID: ${testOrderId}, Total: $${json.data.totalAmount}`);
    } else {
      reportFailure(`Order placement failed. Status: ${res.status}, Message: ${json.message}`);
    }
  } catch (err) {
    reportFailure('Order placement failed with error', err.message);
  }

  // 14. Regular User checks Order History
  try {
    const res = await fetch(`${BASE_URL}/orders/myorders`, {
      headers: { 'Authorization': `Bearer ${userToken}` }
    });
    const json = await res.json();
    if (res.status === 200 && json.success && Array.isArray(json.data)) {
      reportSuccess(`Fetched user order history. Total orders: ${json.data.length}`);
    } else {
      reportFailure(`Fetch order history failed. Status: ${res.status}`);
    }
  } catch (err) {
    reportFailure('Fetch order history failed with error', err.message);
  }

  // 15. Regular User tries to GET ALL orders (SHOULD BE FORBIDDEN)
  try {
    const res = await fetch(`${BASE_URL}/orders`, {
      headers: { 'Authorization': `Bearer ${userToken}` }
    });
    const json = await res.json();
    if (res.status === 403 || res.status === 401) {
      reportSuccess('Security Check Passed: Regular user is forbidden from getting all orders!');
    } else {
      reportFailure(`Security Check Failed: Regular user fetched all orders or got wrong status: ${res.status}`);
    }
  } catch (err) {
    reportFailure('Security order list check failed with error', err.message);
  }

  // 16. Admin User gets all orders (SHOULD SUCCEED)
  try {
    const res = await fetch(`${BASE_URL}/orders`, {
      headers: { 'Authorization': `Bearer ${adminToken}` }
    });
    const json = await res.json();
    if (res.status === 200 && json.success && Array.isArray(json.data)) {
      reportSuccess(`Admin fetched all orders successfully! Total orders in system: ${json.data.length}`);
    } else {
      reportFailure(`Admin fetch all orders failed. Status: ${res.status}`);
    }
  } catch (err) {
    reportFailure('Admin fetch all orders failed with error', err.message);
  }

  // 17. Admin User updates order status
  if (testOrderId) {
    try {
      const res = await fetch(`${BASE_URL}/orders/${testOrderId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify({
          orderStatus: 'shipped'
        })
      });
      const json = await res.json();
      if (res.status === 200 && json.success && json.data.orderStatus === 'shipped') {
        reportSuccess(`Admin successfully updated order status of ${testOrderId} to "shipped"!`);
      } else {
        reportFailure(`Admin update order status failed. Status: ${res.status}`);
      }
    } catch (err) {
      reportFailure('Admin update order status failed with error', err.message);
    }
  }

  // 18. Regular User tries to get Admin Stats (SHOULD BE FORBIDDEN)
  try {
    const res = await fetch(`${BASE_URL}/admin/stats`, {
      headers: { 'Authorization': `Bearer ${userToken}` }
    });
    const json = await res.json();
    if (res.status === 403 || res.status === 401) {
      reportSuccess('Security Check Passed: Regular user is forbidden from accessing Admin Dashboard stats!');
    } else {
      reportFailure(`Security Check Failed: Regular user accessed admin stats or got wrong status: ${res.status}`);
    }
  } catch (err) {
    reportFailure('Security admin stats check failed with error', err.message);
  }

  // 19. Admin User gets Admin Dashboard stats (SHOULD SUCCEED)
  try {
    const res = await fetch(`${BASE_URL}/admin/stats`, {
      headers: { 'Authorization': `Bearer ${adminToken}` }
    });
    const json = await res.json();
    if (res.status === 200 && json.success) {
      const { totalRevenue, totalOrders, totalProducts, totalUsers } = json.data;
      reportSuccess(`Admin Dashboard Stats retrieved! Users: ${totalUsers}, Products: ${totalProducts}, Orders: ${totalOrders}, Revenue: $${totalRevenue}`);
    } else {
      reportFailure(`Admin fetch dashboard stats failed. Status: ${res.status}`);
    }
  } catch (err) {
    reportFailure('Admin fetch dashboard stats failed with error', err.message);
  }

  // 20. Regular User updates their profile details
  try {
    const res = await fetch(`${BASE_URL}/users/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${userToken}`
      },
      body: JSON.stringify({
        name: 'User Redefined'
      })
    });
    const json = await res.json();
    if (res.status === 200 && json.success && json.data.name === 'User Redefined') {
      reportSuccess('User profile name updated successfully!');
    } else {
      reportFailure(`User profile update failed. Status: ${res.status}`);
    }
  } catch (err) {
    reportFailure('User profile update failed with error', err.message);
  }

  // 21. Log out the user
  try {
    const res = await fetch(`${BASE_URL}/auth/logout`, {
      headers: { 'Authorization': `Bearer ${userToken}` }
    });
    const json = await res.json();
    if (res.status === 200 && json.success) {
      reportSuccess('User logged out successfully!');
    } else {
      reportFailure(`User logout failed. Status: ${res.status}`);
    }
  } catch (err) {
    reportFailure('User logout failed with error', err.message);
  }

  // 22. Admin Deletes the test product (CLEANUP)
  if (testProductId) {
    try {
      const res = await fetch(`${BASE_URL}/products/${testProductId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${adminToken}` }
      });
      const json = await res.json();
      if (res.status === 200 && json.success) {
        reportSuccess('Admin successfully deleted the test product (cleanup done).');
      } else {
        reportFailure(`Admin delete product failed. Status: ${res.status}`);
      }
    } catch (err) {
      reportFailure('Admin delete product failed with error', err.message);
    }
  }

  console.log('\n\x1b[35m%s\x1b[0m', '==================================================');
  console.log(`    TEST RUN SUMMARY:`);
  console.log(`    \x1b[32m✔ Passed: ${passedTests}\x1b[0m`);
  console.log(`    \x1b[31m✘ Failed: ${failedTests}\x1b[0m`);
  console.log('\x1b[35m%s\x1b[0m', '==================================================\n');

  if (failedTests > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

runTests();
