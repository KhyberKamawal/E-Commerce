import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  // Search/Filter State
  const [productSearch, setProductSearch] = useState('');
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('');
  const [orderPaymentFilter, setOrderPaymentFilter] = useState('');
  const [userSearch, setUserSearch] = useState('');

  // Pagination State
  const [productPage, setProductPage] = useState(1);
  const [orderPage, setOrderPage] = useState(1);
  const [userPage, setUserPage] = useState(1);
  const itemsPerPage = 8;

  // Modals & Forms State
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productFormData, setProductFormData] = useState({
    title: '',
    description: '',
    price: '',
    category: 'Electronics',
    stock: '',
    images: [] // Array of URLs
  });

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [editOrderStatus, setEditOrderStatus] = useState('');
  const [editPaymentStatus, setEditPaymentStatus] = useState('');

  const [selectedUser, setSelectedUser] = useState(null);
  const [showUserModal, setShowUserModal] = useState(false);

  const { userInfo } = useSelector((state) => state.auth);
  const navigate = useNavigate();

  const categories = ['Electronics', 'Accessories', 'Clothing', 'Home & Garden'];

  const fetchData = async () => {
    try {
      const [statsRes, productsRes, ordersRes, usersRes] = await Promise.all([
        axios.get('/api/admin/stats', { headers: { Authorization: `Bearer ${userInfo.token}` } }),
        axios.get('/api/products'),
        axios.get('/api/orders', { headers: { Authorization: `Bearer ${userInfo.token}` } }),
        axios.get('/api/users', { headers: { Authorization: `Bearer ${userInfo.token}` } })
      ]);
      
      setStats(statsRes.data.data);
      setProducts(productsRes.data.data);
      setFilteredProducts(productsRes.data.data);
      setOrders(ordersRes.data.data);
      setFilteredOrders(ordersRes.data.data);
      setUsers(usersRes.data.data);
      setFilteredUsers(usersRes.data.data);
    } catch (error) {
      console.error(error);
      toast.error('Error loading administrative data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!userInfo || userInfo.user?.role !== 'admin') {
      toast.error('Not authorized to access the Admin Dashboard');
      navigate('/');
      return;
    }
    fetchData();
  }, [userInfo, navigate]);

  // Product Filter & Search
  useEffect(() => {
    let filtered = products;
    if (productSearch) {
      filtered = filtered.filter(p =>
        p.title.toLowerCase().includes(productSearch.toLowerCase()) ||
        p.category.toLowerCase().includes(productSearch.toLowerCase())
      );
    }
    setFilteredProducts(filtered);
    setProductPage(1);
  }, [productSearch, products]);

  // Order Filter & Search
  useEffect(() => {
    let filtered = orders;
    
    if (orderSearch) {
      filtered = filtered.filter(o =>
        o._id.toLowerCase().includes(orderSearch.toLowerCase()) ||
        o.user?.name?.toLowerCase().includes(orderSearch.toLowerCase()) ||
        o.user?.email?.toLowerCase().includes(orderSearch.toLowerCase())
      );
    }

    if (orderStatusFilter) {
      filtered = filtered.filter(o => o.orderStatus === orderStatusFilter);
    }

    if (orderPaymentFilter) {
      filtered = filtered.filter(o => o.paymentStatus === orderPaymentFilter);
    }

    setFilteredOrders(filtered);
    setOrderPage(1);
  }, [orderSearch, orderStatusFilter, orderPaymentFilter, orders]);

  // User Filter & Search
  useEffect(() => {
    let filtered = users;
    if (userSearch) {
      filtered = filtered.filter(u =>
        u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
        u.email.toLowerCase().includes(userSearch.toLowerCase())
      );
    }
    setFilteredUsers(filtered);
    setUserPage(1);
  }, [userSearch, users]);

  // Image Upload handler for Add/Edit Modal
  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    const formData = new FormData();
    files.forEach(file => {
      formData.append('images', file);
    });

    setUploading(true);
    try {
      const { data } = await axios.post('/api/upload/multiple', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${userInfo.token}`
        }
      });
      
      setProductFormData(prev => ({
        ...prev,
        images: [...prev.images, ...data.data]
      }));
      toast.success('Images uploaded successfully!');
    } catch (error) {
      console.error(error);
      toast.error('Image uploading failed');
    } finally {
      setUploading(false);
    }
  };

  // Submit Product Add/Edit Form
  const handleProductSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...productFormData,
        price: parseFloat(productFormData.price),
        stock: parseInt(productFormData.stock)
      };

      if (editingProduct) {
        await axios.put(`/api/products/${editingProduct._id}`, payload, {
          headers: { Authorization: `Bearer ${userInfo.token}` }
        });
        toast.success('Product updated successfully!');
      } else {
        await axios.post('/api/products', payload, {
          headers: { Authorization: `Bearer ${userInfo.token}` }
        });
        toast.success('Product added successfully!');
      }
      setShowProductModal(false);
      resetProductForm();
      fetchData();
    } catch (error) {
      console.error(error);
      toast.error('Error saving product');
    }
  };

  const handleProductEdit = (product) => {
    setEditingProduct(product);
    setProductFormData({
      title: product.title,
      description: product.description,
      price: product.price,
      category: product.category,
      stock: product.stock,
      images: product.images || []
    });
    setShowProductModal(true);
  };

  const handleProductDelete = async (productId) => {
    if (window.confirm('Are you sure you want to permanently delete this product?')) {
      try {
        await axios.delete(`/api/products/${productId}`, {
          headers: { Authorization: `Bearer ${userInfo.token}` }
        });
        toast.success('Product deleted successfully!');
        fetchData();
      } catch (error) {
        console.error(error);
        toast.error('Error deleting product');
      }
    }
  };

  const resetProductForm = () => {
    setEditingProduct(null);
    setProductFormData({
      title: '',
      description: '',
      price: '',
      category: 'Electronics',
      stock: '',
      images: []
    });
  };

  // Order Status Update Submission
  const handleOrderStatusUpdate = async (e) => {
    e.preventDefault();
    try {
      await axios.put(
        `/api/orders/${selectedOrder._id}`,
        { orderStatus: editOrderStatus, paymentStatus: editPaymentStatus },
        { headers: { Authorization: `Bearer ${userInfo.token}` } }
      );
      toast.success('Order status updated successfully!');
      setShowOrderModal(false);
      fetchData();
    } catch (error) {
      console.error(error);
      toast.error('Failed to update order status');
    }
  };

  // Change User Role
  const handleUserRoleChange = async (userId, currentRole) => {
    const newRole = currentRole === 'admin' ? 'user' : 'admin';
    if (window.confirm(`Are you sure you want to change this user's role to ${newRole.toUpperCase()}?`)) {
      try {
        await axios.put(
          `/api/users/${userId}`,
          { role: newRole },
          { headers: { Authorization: `Bearer ${userInfo.token}` } }
        );
        toast.success('User role changed successfully!');
        fetchData();
      } catch (error) {
        console.error(error);
        toast.error('Error changing user role');
      }
    }
  };

  // Delete User
  const handleUserDelete = async (userId) => {
    if (window.confirm('Are you sure you want to deactivate/delete this user? This action is irreversible.')) {
      try {
        await axios.delete(`/api/users/${userId}`, {
          headers: { Authorization: `Bearer ${userInfo.token}` }
        });
        toast.success('User deactivated successfully!');
        fetchData();
      } catch (error) {
        console.error(error);
        toast.error('Failed to delete user');
      }
    }
  };

  // Pagination Helper
  const getPaginatedData = (data, currentPage) => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return data.slice(startIndex, startIndex + itemsPerPage);
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-16 flex justify-center items-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Securing connection and loading admin panel...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen py-10">
      <div className="container mx-auto px-4 max-w-7xl">
        
        {/* Header and Welcome */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Admin Executive Suite</h1>
            <p className="text-sm text-gray-500 mt-1">Manage operations, products, customer shipments, and roles.</p>
          </div>
          
          <div className="bg-indigo-50 border border-indigo-100 rounded-2xl px-5 py-2.5 flex items-center gap-3 text-indigo-800 font-bold text-sm">
            🛡️ Authorized Administrator
          </div>
        </div>

        {/* Global Statistics Panels */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-gradient-to-br from-blue-600 to-indigo-600 p-6 rounded-3xl text-white shadow-md">
            <span className="text-xs uppercase tracking-wider block mb-1 font-bold opacity-80">Total Users</span>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-black">{stats?.totalUsers || 0}</span>
              <span className="text-xs font-semibold text-blue-200">Registered</span>
            </div>
          </div>
          <div className="bg-gradient-to-br from-emerald-600 to-teal-600 p-6 rounded-3xl text-white shadow-md">
            <span className="text-xs uppercase tracking-wider block mb-1 font-bold opacity-80">Active Products</span>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-black">{stats?.totalProducts || 0}</span>
              <span className="text-xs font-semibold text-emerald-200">Catalog Size</span>
            </div>
          </div>
          <div className="bg-gradient-to-br from-purple-600 to-fuchsia-600 p-6 rounded-3xl text-white shadow-md">
            <span className="text-xs uppercase tracking-wider block mb-1 font-bold opacity-80">Total Orders</span>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-black">{stats?.totalOrders || 0}</span>
              <span className="text-xs font-semibold text-purple-200">Processed</span>
            </div>
          </div>
          <div className="bg-gradient-to-br from-amber-600 to-orange-600 p-6 rounded-3xl text-white shadow-md">
            <span className="text-xs uppercase tracking-wider block mb-1 font-bold opacity-80">Total Revenue</span>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-black">${stats?.totalRevenue?.toFixed(2) || '0.00'}</span>
              <span className="text-xs font-semibold text-amber-200">USD</span>
            </div>
          </div>
        </div>

        {/* Executive Tab Navigator */}
        <div className="flex flex-wrap gap-2 mb-8 bg-gray-200/60 border p-1 rounded-2xl w-full md:w-auto inline-flex">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`px-6 py-3 rounded-xl font-bold text-sm transition-all ${
              activeTab === 'dashboard' ? 'bg-white text-indigo-700 shadow-md' : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            📊 Operational Overview
          </button>
          <button
            onClick={() => setActiveTab('products')}
            className={`px-6 py-3 rounded-xl font-bold text-sm transition-all ${
              activeTab === 'products' ? 'bg-white text-indigo-700 shadow-md' : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            📦 Product Catalog ({products.length})
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={`px-6 py-3 rounded-xl font-bold text-sm transition-all ${
              activeTab === 'orders' ? 'bg-white text-indigo-700 shadow-md' : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            🚚 Order Shipments ({orders.length})
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`px-6 py-3 rounded-xl font-bold text-sm transition-all ${
              activeTab === 'users' ? 'bg-white text-indigo-700 shadow-md' : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            👥 User Accounts ({users.length})
          </button>
        </div>

        {/* Content Panels */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 md:p-8">
          
          {/* Dashboard Tab */}
          {activeTab === 'dashboard' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              
              {/* Low Stock Alerts */}
              <div>
                <h3 className="text-lg font-extrabold text-gray-800 mb-4 flex items-center gap-2">
                  ⚠️ Inventory Low-Stock Alerts
                </h3>
                <div className="space-y-3">
                  {stats?.lowStockProducts?.map((product) => (
                    <div key={product._id} className="flex justify-between items-center bg-red-50 p-4 rounded-2xl border border-red-100">
                      <div>
                        <p className="font-bold text-sm text-red-950">{product.title}</p>
                        <p className="text-xs text-red-700">Category: {product.category}</p>
                      </div>
                      <span className="bg-red-500 text-white font-extrabold text-xs px-3.5 py-1.5 rounded-xl shadow-sm">
                        Only {product.stock} units remaining!
                      </span>
                    </div>
                  ))}
                  {stats?.lowStockProducts?.length === 0 && (
                    <p className="text-gray-500 text-center py-10 bg-gray-50 border rounded-2xl text-sm italic">
                      All inventory products are sufficiently stocked.
                    </p>
                  )}
                </div>
              </div>

              {/* Recent User Registrations */}
              <div>
                <h3 className="text-lg font-extrabold text-gray-800 mb-4 flex items-center gap-2">
                  🆕 Recent Customer Accounts
                </h3>
                <div className="divide-y divide-gray-100 bg-gray-50 rounded-2xl p-4 border">
                  {stats?.recentUsers?.map((user) => (
                    <div key={user._id} className="py-3 flex justify-between items-center first:pt-0 last:pb-0">
                      <div>
                        <p className="font-bold text-sm text-gray-900">{user.name}</p>
                        <p className="text-xs text-gray-500">{user.email}</p>
                      </div>
                      <span className="text-[10px] text-gray-400 font-semibold bg-white border px-2.5 py-1 rounded-lg">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                  {stats?.recentUsers?.length === 0 && (
                    <p className="text-gray-500 text-center py-6 text-sm">No recent signups.</p>
                  )}
                </div>
              </div>

            </div>
          )}

          {/* Product Management Tab */}
          {activeTab === 'products' && (
            <div>
              <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-6">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">Manage Catalog</h3>
                  <p className="text-xs text-gray-500">Edit existing items or expand catalog selections.</p>
                </div>
                <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto">
                  <input
                    type="text"
                    placeholder="Search titles or categories..."
                    className="w-full md:w-64 px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                  />
                  <button
                    onClick={() => { resetProductForm(); setShowProductModal(true); }}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-bold text-sm shadow-md shadow-indigo-600/10 whitespace-nowrap"
                  >
                    ➕ Expand Catalog
                  </button>
                </div>
              </div>

              {/* Products Table */}
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200 text-left text-xs uppercase tracking-wider text-gray-500 font-bold">
                      <th className="pb-3">Product Name</th>
                      <th className="pb-3">Category</th>
                      <th className="pb-3">Price</th>
                      <th className="pb-3">Stock Level</th>
                      <th className="pb-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-sm">
                    {getPaginatedData(filteredProducts, productPage).map((product) => (
                      <tr key={product._id} className="hover:bg-gray-50/50 transition">
                        <td className="py-4">
                          <div className="flex items-center gap-3">
                            {product.images?.[0] ? (
                              <img src={product.images[0]} alt={product.title} className="w-12 h-12 object-cover rounded-xl border" />
                            ) : (
                              <div className="w-12 h-12 bg-gray-100 rounded-xl border flex items-center justify-center text-[10px] text-gray-400">No Image</div>
                            )}
                            <span className="font-bold text-gray-800 line-clamp-1">{product.title}</span>
                          </div>
                        </td>
                        <td className="py-4 text-gray-600 font-medium">{product.category}</td>
                        <td className="py-4 font-bold text-slate-800">${product.price.toFixed(2)}</td>
                        <td className="py-4 font-bold">
                          <span className={`px-2.5 py-1 rounded-full text-xs ${
                            product.stock < 10 ? 'bg-red-50 text-red-600 border border-red-100' : 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                          }`}>
                            {product.stock} Units
                          </span>
                        </td>
                        <td className="py-4 text-right space-x-2">
                          <button
                            onClick={() => handleProductEdit(product)}
                            className="bg-amber-500 hover:bg-amber-600 text-white px-3 py-1.5 rounded-lg font-bold text-xs shadow-sm"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleProductDelete(product._id)}
                            className="bg-red-500 hover:bg-red-600 text-white px-3 py-1.5 rounded-lg font-bold text-xs shadow-sm"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Product Catalog Pagination */}
              {filteredProducts.length > itemsPerPage && (
                <div className="flex justify-between items-center mt-6 pt-4 border-t">
                  <button
                    disabled={productPage === 1}
                    onClick={() => setProductPage(prev => prev - 1)}
                    className="px-4 py-2 border rounded-xl text-xs font-bold bg-white text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                  >
                    Previous
                  </button>
                  <span className="text-xs text-gray-500 font-bold">Page {productPage} of {Math.ceil(filteredProducts.length / itemsPerPage)}</span>
                  <button
                    disabled={productPage * itemsPerPage >= filteredProducts.length}
                    onClick={() => setProductPage(prev => prev + 1)}
                    className="px-4 py-2 border rounded-xl text-xs font-bold bg-white text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Orders Management Tab */}
          {activeTab === 'orders' && (
            <div>
              <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">Track Customer Orders</h3>
                  <p className="text-xs text-gray-500">Update fulfillment status or review delivery details.</p>
                </div>
                
                <div className="flex flex-wrap gap-3 w-full lg:w-auto">
                  <input
                    type="text"
                    placeholder="Search ID, customer email..."
                    className="flex-1 md:w-60 px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                  />
                  
                  <select
                    className="px-3 py-2 bg-gray-50 border rounded-xl text-sm font-semibold text-gray-700"
                    value={orderStatusFilter}
                    onChange={(e) => setOrderStatusFilter(e.target.value)}
                  >
                    <option value="">Fulfillment: All</option>
                    <option value="pending">Pending</option>
                    <option value="processing">Processing</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                  </select>

                  <select
                    className="px-3 py-2 bg-gray-50 border rounded-xl text-sm font-semibold text-gray-700"
                    value={orderPaymentFilter}
                    onChange={(e) => setOrderPaymentFilter(e.target.value)}
                  >
                    <option value="">Payment: All</option>
                    <option value="pending">Pending</option>
                    <option value="paid">Paid</option>
                    <option value="failed">Failed</option>
                  </select>
                </div>
              </div>

              {/* Orders Table */}
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200 text-left text-xs uppercase tracking-wider text-gray-500 font-bold">
                      <th className="pb-3">Order ID</th>
                      <th className="pb-3">Customer</th>
                      <th className="pb-3">Ordered Products</th>
                      <th className="pb-3">Quantity</th>
                      <th className="pb-3">Total Amount</th>
                      <th className="pb-3">Payment</th>
                      <th className="pb-3">Fulfillment</th>
                      <th className="pb-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-sm">
                    {getPaginatedData(filteredOrders, orderPage).map((order) => (
                      <tr key={order._id} className="hover:bg-gray-50/50 transition">
                        <td className="py-4 font-bold text-gray-800">
                          #{order._id.slice(-6).toUpperCase()}
                        </td>
                        <td className="py-4">
                          <p className="font-bold text-gray-800">{order.user?.name || 'Deleted Account'}</p>
                          <p className="text-xs text-gray-500">{order.user?.email || 'N/A'}</p>
                        </td>
                        <td className="py-4 max-w-[200px]">
                          <p className="text-gray-800 line-clamp-1">
                            {order.products.map(p => p.product?.title || 'Deleted Item').join(', ')}
                          </p>
                        </td>
                        <td className="py-4 text-center font-bold text-gray-600">
                          {order.products.reduce((sum, p) => sum + p.quantity, 0)}
                        </td>
                        <td className="py-4 font-bold text-slate-800">
                          ${order.totalAmount.toFixed(2)}
                        </td>
                        <td className="py-4">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase border ${
                            order.paymentStatus === 'paid' ? 'bg-green-50 text-green-700 border-green-100' :
                            order.paymentStatus === 'failed' ? 'bg-red-50 text-red-700 border-red-100' :
                            'bg-amber-50 text-amber-700 border-amber-100'
                          }`}>
                            {order.paymentStatus}
                          </span>
                        </td>
                        <td className="py-4">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase border ${
                            order.orderStatus === 'delivered' ? 'bg-green-50 text-green-700 border-green-100' :
                            order.orderStatus === 'cancelled' ? 'bg-red-50 text-red-700 border-red-100' :
                            order.orderStatus === 'shipped' ? 'bg-blue-50 text-blue-700 border-blue-100' :
                            'bg-amber-50 text-amber-700 border-amber-100'
                          }`}>
                            {order.orderStatus}
                          </span>
                        </td>
                        <td className="py-4 text-right">
                          <button
                            onClick={() => {
                              setSelectedOrder(order);
                              setEditOrderStatus(order.orderStatus);
                              setEditPaymentStatus(order.paymentStatus);
                              setShowOrderModal(true);
                            }}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-1.5 rounded-lg font-bold text-xs shadow-sm"
                          >
                            Update
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Orders Pagination */}
              {filteredOrders.length > itemsPerPage && (
                <div className="flex justify-between items-center mt-6 pt-4 border-t">
                  <button
                    disabled={orderPage === 1}
                    onClick={() => setOrderPage(prev => prev - 1)}
                    className="px-4 py-2 border rounded-xl text-xs font-bold bg-white text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                  >
                    Previous
                  </button>
                  <span className="text-xs text-gray-500 font-bold">Page {orderPage} of {Math.ceil(filteredOrders.length / itemsPerPage)}</span>
                  <button
                    disabled={orderPage * itemsPerPage >= filteredOrders.length}
                    onClick={() => setOrderPage(prev => prev + 1)}
                    className="px-4 py-2 border rounded-xl text-xs font-bold bg-white text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Users Management Tab */}
          {activeTab === 'users' && (
            <div>
              <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-6">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">Manage Customer Accounts</h3>
                  <p className="text-xs text-gray-500">Deactivate accounts, review histories, or adjust access privileges.</p>
                </div>
                <input
                  type="text"
                  placeholder="Search user names or emails..."
                  className="w-full md:w-64 px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                />
              </div>

              {/* Users Table */}
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200 text-left text-xs uppercase tracking-wider text-gray-500 font-bold">
                      <th className="pb-3">User Profile</th>
                      <th className="pb-3">Access Level</th>
                      <th className="pb-3">Orders Placed</th>
                      <th className="pb-3">Amount Spent</th>
                      <th className="pb-3">Registration Date</th>
                      <th className="pb-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-sm">
                    {getPaginatedData(filteredUsers, userPage).map((user) => (
                      <tr key={user._id} className="hover:bg-gray-50/50 transition">
                        <td className="py-4">
                          <p className="font-bold text-gray-800">{user.name}</p>
                          <p className="text-xs text-gray-500">{user.email}</p>
                          {user.phone && <p className="text-[10px] text-gray-400 mt-0.5">📞 {user.phone}</p>}
                        </td>
                        <td className="py-4">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase ${
                            user.role === 'admin' ? 'bg-indigo-50 text-indigo-700 border border-indigo-100' : 'bg-gray-100 text-gray-600'
                          }`}>
                            {user.role}
                          </span>
                        </td>
                        <td className="py-4 text-center font-bold text-gray-700">{user.totalOrders || 0}</td>
                        <td className="py-4 font-bold text-slate-800">${(user.totalSpent || 0).toFixed(2)}</td>
                        <td className="py-4 text-gray-500">{new Date(user.createdAt).toLocaleDateString()}</td>
                        <td className="py-4 text-right space-x-2">
                          <button
                            onClick={() => { setSelectedUser(user); setShowUserModal(true); }}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-lg font-bold text-xs shadow-sm"
                          >
                            Inspect History
                          </button>
                          <button
                            onClick={() => handleUserRoleChange(user._id, user.role)}
                            className="bg-amber-500 hover:bg-amber-600 text-white px-3 py-1.5 rounded-lg font-bold text-xs shadow-sm"
                            disabled={user._id === userInfo.user?._id}
                          >
                            Shift Role
                          </button>
                          <button
                            onClick={() => handleUserDelete(user._id)}
                            className="bg-red-500 hover:bg-red-600 text-white px-3 py-1.5 rounded-lg font-bold text-xs shadow-sm"
                            disabled={user._id === userInfo.user?._id}
                          >
                            Deactivate
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Users Pagination */}
              {filteredUsers.length > itemsPerPage && (
                <div className="flex justify-between items-center mt-6 pt-4 border-t">
                  <button
                    disabled={userPage === 1}
                    onClick={() => setUserPage(prev => prev - 1)}
                    className="px-4 py-2 border rounded-xl text-xs font-bold bg-white text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                  >
                    Previous
                  </button>
                  <span className="text-xs text-gray-500 font-bold">Page {userPage} of {Math.ceil(filteredUsers.length / itemsPerPage)}</span>
                  <button
                    disabled={userPage * itemsPerPage >= filteredUsers.length}
                    onClick={() => setUserPage(prev => prev + 1)}
                    className="px-4 py-2 border rounded-xl text-xs font-bold bg-white text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              )}
            </div>
          )}

        </div>
      </div>

      {/* Add / Edit Product Modal */}
      {showProductModal && (
        <div className="fixed inset-0 bg-black bg-opacity-65 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-3xl p-6 md:p-8 max-w-2xl w-full mx-auto max-h-[90vh] overflow-y-auto shadow-2xl border">
            <div className="flex justify-between items-center border-b pb-3 mb-5">
              <h2 className="text-2xl font-extrabold text-gray-900">{editingProduct ? 'Edit Catalog Product' : 'Add New Product'}</h2>
              <button onClick={() => setShowProductModal(false)} className="text-gray-500 hover:text-gray-700 text-sm font-bold">✕ Close</button>
            </div>
            
            <form onSubmit={handleProductSubmit} className="space-y-4">
              <div>
                <label className="block text-gray-700 text-sm font-semibold mb-1">Product Title</label>
                <input
                  type="text"
                  required
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white text-sm"
                  value={productFormData.title}
                  onChange={(e) => setProductFormData({ ...productFormData, title: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-gray-700 text-sm font-semibold mb-1">Short Description</label>
                <textarea
                  required
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white text-sm"
                  rows={3}
                  value={productFormData.description}
                  onChange={(e) => setProductFormData({ ...productFormData, description: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-700 text-sm font-semibold mb-1">Price ($ USD)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white text-sm"
                    value={productFormData.price}
                    onChange={(e) => setProductFormData({ ...productFormData, price: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-gray-700 text-sm font-semibold mb-1">Stock Quantity</label>
                  <input
                    type="number"
                    required
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white text-sm"
                    value={productFormData.stock}
                    onChange={(e) => setProductFormData({ ...productFormData, stock: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-700 text-sm font-semibold mb-1">Category</label>
                <select
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white text-sm"
                  value={productFormData.category}
                  onChange={(e) => setProductFormData({ ...productFormData, category: e.target.value })}
                >
                  {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                </select>
              </div>

              {/* Local File Upload Section */}
              <div className="border-t pt-4">
                <label className="block text-gray-700 text-sm font-semibold mb-1">Product Images</label>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="w-full text-xs text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 file:cursor-pointer mt-1 mb-3"
                />

                {uploading && <p className="text-xs text-indigo-600 animate-pulse font-bold">Uploading files to storage...</p>}

                {/* Previews and list of images */}
                {productFormData.images.length > 0 && (
                  <div className="grid grid-cols-4 gap-3 mt-3 bg-gray-50 p-3 rounded-2xl border">
                    {productFormData.images.map((img, idx) => (
                      <div key={idx} className="relative group rounded-xl overflow-hidden border aspect-square">
                        <img src={img} alt={`Preview ${idx + 1}`} className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setProductFormData(prev => ({
                            ...prev,
                            images: prev.images.filter((_, i) => i !== idx)
                          }))}
                          className="absolute top-1 right-1 bg-red-500 hover:bg-red-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-[10px] font-bold shadow-md"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex gap-4 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setShowProductModal(false)}
                  className="flex-1 bg-gray-200 text-gray-800 py-3 rounded-xl font-bold hover:bg-gray-300 text-sm transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploading}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl font-bold text-sm shadow-md transition disabled:opacity-50"
                >
                  {editingProduct ? 'Update Product' : 'Add Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View & Update Order Modal */}
      {showOrderModal && selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-65 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-3xl p-6 md:p-8 max-w-2xl w-full mx-auto max-h-[90vh] overflow-y-auto shadow-2xl border">
            <div className="flex justify-between items-center border-b pb-3 mb-5">
              <h2 className="text-xl font-extrabold text-gray-900">Review Order Logistics: #{selectedOrder._id.slice(-6).toUpperCase()}</h2>
              <button onClick={() => setShowOrderModal(false)} className="text-gray-500 hover:text-gray-700 text-sm font-bold">✕ Close</button>
            </div>

            <div className="space-y-5">
              {/* Customer Details */}
              <div className="bg-gray-50 p-4 rounded-2xl border">
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">👤 Customer Details</h4>
                <p className="text-sm font-bold text-gray-800">{selectedOrder.user?.name || 'Deleted Account'}</p>
                <p className="text-xs text-gray-500">{selectedOrder.user?.email || 'N/A'}</p>
                <p className="text-xs text-gray-400 mt-1">Order Placed: {new Date(selectedOrder.createdAt).toLocaleString()}</p>
              </div>

              {/* Products list */}
              <div>
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">📦 Products Summary</h4>
                <div className="space-y-2">
                  {selectedOrder.products.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center bg-gray-50/50 px-3 py-2 rounded-xl border text-xs">
                      <div>
                        <p className="font-bold text-gray-800">{item.product?.title || 'Deleted Catalog Item'}</p>
                        <p className="text-gray-500">Qty: {item.quantity} • Unit Price: ${item.product?.price?.toFixed(2) || '0.00'}</p>
                      </div>
                      <span className="font-bold text-gray-900">${((item.product?.price || 0) * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                  <div className="flex justify-between border-t pt-2 font-bold text-sm text-gray-800 px-3">
                    <span>Total Amount:</span>
                    <span>${selectedOrder.totalAmount.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Shipping Address */}
              <div className="bg-gray-50 p-4 rounded-2xl border">
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">📍 Shipping Destination</h4>
                <p className="text-xs text-gray-600 leading-relaxed">
                  {selectedOrder.shippingAddress?.street}, {selectedOrder.shippingAddress?.city}, {selectedOrder.shippingAddress?.state} {selectedOrder.shippingAddress?.zipCode}, {selectedOrder.shippingAddress?.country}
                </p>
              </div>

              {/* Status Update Form */}
              <form onSubmit={handleOrderStatusUpdate} className="space-y-4 border-t pt-4">
                <h4 className="text-sm font-bold text-gray-800">⚙️ Modify Fulfillment & Payment Status</h4>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-700 text-xs font-semibold mb-1">Fulfillment Status</label>
                    <select
                      className="w-full px-3 py-2 bg-gray-50 border rounded-xl text-xs font-bold text-gray-700"
                      value={editOrderStatus}
                      onChange={(e) => setEditOrderStatus(e.target.value)}
                    >
                      <option value="pending">Pending</option>
                      <option value="processing">Processing</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-gray-700 text-xs font-semibold mb-1">Payment Status</label>
                    <select
                      className="w-full px-3 py-2 bg-gray-50 border rounded-xl text-xs font-bold text-gray-700"
                      value={editPaymentStatus}
                      onChange={(e) => setEditPaymentStatus(e.target.value)}
                    >
                      <option value="pending">Pending</option>
                      <option value="paid">Paid</option>
                      <option value="failed">Failed</option>
                    </select>
                  </div>
                </div>

                <div className="flex gap-4 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowOrderModal(false)}
                    className="flex-1 bg-gray-200 text-gray-800 py-2.5 rounded-xl font-bold hover:bg-gray-300 text-xs transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 rounded-xl font-bold text-xs shadow-md transition"
                  >
                    Save Status Updates
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Inspect User Order History Modal */}
      {showUserModal && selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-65 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-3xl p-6 md:p-8 max-w-3xl w-full mx-auto max-h-[85vh] overflow-y-auto shadow-2xl border">
            <div className="flex justify-between items-center border-b pb-3 mb-5">
              <h2 className="text-xl font-extrabold text-gray-900">Fulfillment Log: {selectedUser.name}</h2>
              <button onClick={() => setShowUserModal(false)} className="text-gray-500 hover:text-gray-700 text-sm font-bold">✕ Close</button>
            </div>

            <div className="space-y-6">
              {/* User overview stats */}
              <div className="grid grid-cols-3 gap-4 bg-gray-50 p-4 rounded-2xl border text-center">
                <div>
                  <span className="text-[10px] text-gray-400 font-bold block uppercase mb-0.5">Total Orders</span>
                  <span className="text-xl font-black text-indigo-700">{selectedUser.totalOrders || 0}</span>
                </div>
                <div>
                  <span className="text-[10px] text-gray-400 font-bold block uppercase mb-0.5">Total Spent</span>
                  <span className="text-xl font-black text-indigo-700">${(selectedUser.totalSpent || 0).toFixed(2)}</span>
                </div>
                <div>
                  <span className="text-[10px] text-gray-400 font-bold block uppercase mb-0.5">Role Level</span>
                  <span className="text-xs font-black bg-indigo-100 text-indigo-800 border px-2.5 py-1 rounded-full uppercase tracking-wider inline-block">
                    {selectedUser.role}
                  </span>
                </div>
              </div>

              {/* Complete List of Orders placed by this user */}
              <div>
                <h4 className="text-sm font-bold text-gray-800 mb-3">🛍️ Historical Orders placed by this user</h4>
                
                {!selectedUser.orders || selectedUser.orders.length === 0 ? (
                  <p className="text-gray-500 text-center py-8 text-xs italic bg-gray-50 rounded-xl border">This user has not placed any orders yet.</p>
                ) : (
                  <div className="space-y-3">
                    {selectedUser.orders.map((order, idx) => (
                      <div key={idx} className="bg-white border rounded-2xl p-4 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-xs">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-bold text-gray-900">Order #{order._id.slice(-6).toUpperCase()}</span>
                            <span className="text-gray-400">• {new Date(order.createdAt).toLocaleDateString()}</span>
                          </div>
                          <p className="text-gray-500">
                            Products: {order.products?.map(p => p.product?.title || 'Item').join(', ')}
                          </p>
                        </div>
                        <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end">
                          <span className="font-bold text-slate-800">${order.totalAmount?.toFixed(2)}</span>
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase border ${
                            order.orderStatus === 'delivered' ? 'bg-green-50 text-green-700 border-green-100' :
                            order.orderStatus === 'cancelled' ? 'bg-red-50 text-red-700 border-red-100' :
                            'bg-amber-50 text-amber-700 border-amber-100'
                          }`}>
                            {order.orderStatus}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <button
              onClick={() => setShowUserModal(false)}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl text-sm shadow-md transition mt-6"
            >
              Okay
            </button>
          </div>
        </div>
      )}

    </div>
  );
};

export default AdminDashboard;
