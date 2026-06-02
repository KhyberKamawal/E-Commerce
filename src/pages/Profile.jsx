import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useSelector, useDispatch } from 'react-redux';
import { toast } from 'react-toastify';

const Profile = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState([]);
  const [fetchedUser, setFetchedUser] = useState(null);
  
  // Profile Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [country, setCountry] = useState('');

  // Password Change State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Selected Order for Modal Detail View
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showOrderModal, setShowOrderModal] = useState(false);

  const { userInfo } = useSelector((state) => state.auth);
  const navigate = useNavigate();

  useEffect(() => {
    if (!userInfo) {
      navigate('/login');
      return;
    }

    const fetchProfileAndOrders = async () => {
      try {
        // Fetch fresh user profile
        const profileRes = await axios.get('/api/auth/me', {
          headers: { Authorization: `Bearer ${userInfo.token}` }
        });
        const user = profileRes.data.data;
        
        setFetchedUser(user);
        setName(user.name || '');
        setEmail(user.email || '');
        setPhone(user.phone || '');
        setStreet(user.address?.street || '');
        setCity(user.address?.city || '');
        setState(user.address?.state || '');
        setZipCode(user.address?.zipCode || '');
        setCountry(user.address?.country || '');

        // Fetch user's orders
        const ordersRes = await axios.get('/api/orders/myorders', {
          headers: { Authorization: `Bearer ${userInfo.token}` }
        });
        setOrders(ordersRes.data.data || []);
      } catch (error) {
        console.error(error);
        toast.error('Failed to load profile details');
      } finally {
        setLoading(false);
      }
    };

    fetchProfileAndOrders();
  }, [userInfo, navigate]);

  const updateProfileHandler = async (e) => {
    e.preventDefault();
    try {
      const { data } = await axios.put(
        '/api/users/profile',
        {
          name,
          email,
          phone,
          address: { street, city, state, zipCode, country }
        },
        { headers: { Authorization: `Bearer ${userInfo.token}` } }
      );
      
      toast.success('Personal profile details updated!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error updating profile');
    }
  };

  const changePasswordHandler = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    
    try {
      await axios.put(
        '/api/users/changepassword',
        { currentPassword, newPassword },
        { headers: { Authorization: `Bearer ${userInfo.token}` } }
      );
      toast.success('Password changed successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error changing password');
    }
  };

  // Compute Stats
  const totalOrders = orders.length;
  const totalSpent = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
  const activeOrders = orders.filter(o => ['pending', 'processing', 'shipped'].includes(o.orderStatus));
  const pastOrders = orders.filter(o => ['delivered', 'cancelled'].includes(o.orderStatus));

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-16 flex justify-center items-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading your profile info...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen py-10">
      <div className="container mx-auto px-4 max-w-6xl">
        
        {/* User Quick Intro Banner */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-8 mb-8 text-white shadow-xl relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,rgba(99,102,241,0.15),transparent)] pointer-events-none"></div>
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
            <div className="flex items-center gap-5 text-center md:text-left flex-col md:flex-row">
              <div className="w-20 h-20 bg-indigo-500 rounded-2xl flex items-center justify-center font-black text-3xl shadow-inner uppercase">
                {name.charAt(0)}
              </div>
              <div>
                <h1 className="text-3xl font-extrabold tracking-tight">{name}</h1>
                <p className="text-indigo-300 font-medium text-sm mt-1">{email}</p>
                <p className="text-gray-400 text-xs mt-2">
                  Member since: {fetchedUser?.createdAt ? new Date(fetchedUser.createdAt).toLocaleDateString() : 'N/A'}
                </p>
              </div>
            </div>
            
            <div className="flex gap-4">
              <div className="bg-white/5 border border-white/10 px-5 py-3 rounded-2xl text-center">
                <span className="text-xs text-gray-400 block mb-0.5">Total Spent</span>
                <span className="text-xl font-black text-indigo-400">${totalSpent.toFixed(2)}</span>
              </div>
              <div className="bg-white/5 border border-white/10 px-5 py-3 rounded-2xl text-center">
                <span className="text-xs text-gray-400 block mb-0.5">Orders Placed</span>
                <span className="text-xl font-black text-indigo-400">{totalOrders}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Multi-Tab Navigation */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* Navigation Menu (Left) */}
          <div className="lg:col-span-1 space-y-2">
            <button
              onClick={() => setActiveTab('overview')}
              className={`w-full text-left px-5 py-3.5 rounded-2xl font-bold transition-all text-sm flex items-center gap-3 ${
                activeTab === 'overview'
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/10'
                  : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-100'
              }`}
            >
              📊 Overview
            </button>
            <button
              onClick={() => setActiveTab('personal')}
              className={`w-full text-left px-5 py-3.5 rounded-2xl font-bold transition-all text-sm flex items-center gap-3 ${
                activeTab === 'personal'
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/10'
                  : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-100'
              }`}
            >
              👤 Personal Info
            </button>
            <button
              onClick={() => setActiveTab('orders')}
              className={`w-full text-left px-5 py-3.5 rounded-2xl font-bold transition-all text-sm flex items-center gap-3 ${
                activeTab === 'orders'
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/10'
                  : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-100'
              }`}
            >
              📦 Order History
            </button>
            <button
              onClick={() => setActiveTab('password')}
              className={`w-full text-left px-5 py-3.5 rounded-2xl font-bold transition-all text-sm flex items-center gap-3 ${
                activeTab === 'password'
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/10'
                  : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-100'
              }`}
            >
              🔒 Security Settings
            </button>
          </div>

          {/* Active Tab Panel (Right) */}
          <div className="lg:col-span-3">
            
            {/* Overview Panel */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                
                {/* Active Orders Grid */}
                <div className="bg-white rounded-3xl p-6 md:p-8 border border-gray-100 shadow-sm">
                  <h2 className="text-xl font-bold text-gray-800 mb-5 flex items-center gap-2">
                    🚚 Active Tracked Shipments ({activeOrders.length})
                  </h2>
                  
                  {activeOrders.length === 0 ? (
                    <div className="text-center py-8 text-gray-500 text-sm">
                      No active processing shipments. All your orders are completed or delivered!
                    </div>
                  ) : (
                    <div className="divide-y divide-gray-100">
                      {activeOrders.map((order) => (
                        <div key={order._id} className="py-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-bold text-sm text-gray-900">Order #{order._id.slice(-6).toUpperCase()}</span>
                              <span className="text-xs text-gray-400">• {new Date(order.createdAt).toLocaleDateString()}</span>
                            </div>
                            <p className="text-xs text-gray-500">
                              Items: {order.products.reduce((acc, p) => acc + p.quantity, 0)} • Total: <span className="font-semibold text-gray-700">${order.totalAmount.toFixed(2)}</span>
                            </p>
                          </div>
                          <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end">
                            <span className={`px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wide ${
                              order.orderStatus === 'shipped' ? 'bg-blue-50 text-blue-700 border border-blue-100' :
                              order.orderStatus === 'processing' ? 'bg-amber-50 text-amber-700 border border-amber-100' :
                              'bg-purple-50 text-purple-700 border border-purple-100'
                            }`}>
                              {order.orderStatus}
                            </span>
                            <button
                              onClick={() => { setSelectedOrder(order); setShowOrderModal(true); }}
                              className="text-indigo-600 hover:text-indigo-800 text-xs font-bold"
                            >
                              Inspect Details →
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Quick Account Profile Stats */}
                <div className="bg-white rounded-3xl p-6 md:p-8 border border-gray-100 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="text-base font-bold text-gray-800 mb-3">📍 Primary Delivery Address</h3>
                    {street ? (
                      <div className="text-sm text-gray-600 leading-relaxed bg-gray-50 p-4 rounded-2xl border border-gray-100">
                        <p className="font-medium text-gray-800">{name}</p>
                        <p>{street}</p>
                        <p>{city}, {state} {zipCode}</p>
                        <p className="font-semibold">{country}</p>
                      </div>
                    ) : (
                      <p className="text-sm text-gray-500 italic bg-gray-50 p-4 rounded-2xl border border-gray-100 text-center">
                        No address provided. Click "Personal Info" to add.
                      </p>
                    )}
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-gray-800 mb-3">📞 Verification Details</h3>
                    <div className="text-sm text-gray-600 leading-relaxed bg-gray-50 p-4 rounded-2xl border border-gray-100 space-y-2">
                      <div className="flex justify-between">
                        <span className="text-gray-400">Mobile Phone:</span>
                        <span className="font-bold text-gray-700">{phone || 'Not provided'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Primary Email:</span>
                        <span className="font-bold text-gray-700">{email}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Account Type:</span>
                        <span className="font-extrabold text-indigo-600 uppercase text-xs">{userInfo?.user?.role || 'User'}</span>
                      </div>
                    </div>
                  </div>
                </div>

              </div>
            )}

            {/* Personal Information Tab */}
            {activeTab === 'personal' && (
              <div className="bg-white rounded-3xl p-6 md:p-8 border border-gray-100 shadow-sm">
                <h2 className="text-2xl font-extrabold text-gray-900 mb-6">👤 Update Personal Information</h2>
                
                <form onSubmit={updateProfileHandler} className="space-y-6">
                  
                  {/* Name and Email */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-gray-700 text-sm font-semibold mb-2">Full Name</label>
                      <input
                        type="text"
                        required
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-gray-700 text-sm font-semibold mb-2">Email Address</label>
                      <input
                        type="email"
                        required
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>
                  </div>

                  {/* Phone */}
                  <div>
                    <label className="block text-gray-700 text-sm font-semibold mb-2">Phone Number</label>
                    <input
                      type="text"
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+1 (555) 019-2834"
                    />
                  </div>

                  {/* Shipping Address Header */}
                  <div className="border-t border-gray-100 pt-6">
                    <h3 className="text-base font-bold text-gray-800 mb-4">📍 Shipping Address</h3>
                    
                    <div className="space-y-4">
                      <div>
                        <label className="block text-gray-700 text-xs font-semibold mb-1">Street Address</label>
                        <input
                          type="text"
                          className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition"
                          value={street}
                          onChange={(e) => setStreet(e.target.value)}
                          placeholder="123 Tech Lane"
                        />
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="col-span-2 md:col-span-2">
                          <label className="block text-gray-700 text-xs font-semibold mb-1">City</label>
                          <input
                            type="text"
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition"
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                            placeholder="Silicon Valley"
                          />
                        </div>
                        <div>
                          <label className="block text-gray-700 text-xs font-semibold mb-1">State</label>
                          <input
                            type="text"
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition"
                            value={state}
                            onChange={(e) => setState(e.target.value)}
                            placeholder="CA"
                          />
                        </div>
                        <div>
                          <label className="block text-gray-700 text-xs font-semibold mb-1">Zip Code</label>
                          <input
                            type="text"
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition"
                            value={zipCode}
                            onChange={(e) => setZipCode(e.target.value)}
                            placeholder="94025"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-gray-700 text-xs font-semibold mb-1">Country</label>
                        <input
                          type="text"
                          className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition"
                          value={country}
                          onChange={(e) => setCountry(e.target.value)}
                          placeholder="USA"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    className="w-full md:w-auto bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3.5 rounded-xl font-bold shadow-md shadow-indigo-600/10 transition"
                  >
                    Save Changes
                  </button>
                </form>
              </div>
            )}

            {/* Order History Tab */}
            {activeTab === 'orders' && (
              <div className="bg-white rounded-3xl p-6 md:p-8 border border-gray-100 shadow-sm">
                <h2 className="text-2xl font-extrabold text-gray-900 mb-6">📦 Completed & Ongoing Orders</h2>
                
                {orders.length === 0 ? (
                  <div className="text-center py-16 text-gray-500">
                    <p className="text-lg font-semibold mb-2">You haven't ordered anything yet.</p>
                    <p className="text-sm">Check our featured collection and start shopping today!</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-gray-200 text-left text-xs uppercase tracking-wider text-gray-500 font-bold">
                          <th className="pb-3">Order ID</th>
                          <th className="pb-3">Date</th>
                          <th className="pb-3">Items</th>
                          <th className="pb-3">Amount</th>
                          <th className="pb-3">Status</th>
                          <th className="pb-3 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 text-sm">
                        {orders.map((order) => (
                          <tr key={order._id} className="hover:bg-gray-50/50 transition">
                            <td className="py-4 font-bold text-gray-800">
                              #{order._id.slice(-6).toUpperCase()}
                            </td>
                            <td className="py-4 text-gray-500">
                              {new Date(order.createdAt).toLocaleDateString()}
                            </td>
                            <td className="py-4 text-gray-500">
                              {order.products.reduce((acc, p) => acc + p.quantity, 0)}
                            </td>
                            <td className="py-4 font-bold text-slate-800">
                              ${order.totalAmount.toFixed(2)}
                            </td>
                            <td className="py-4">
                              <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wide border ${
                                order.orderStatus === 'delivered' ? 'bg-green-50 text-green-700 border-green-100' :
                                order.orderStatus === 'cancelled' ? 'bg-red-50 text-red-700 border-red-100' :
                                order.orderStatus === 'shipped' ? 'bg-blue-50 text-blue-700 border-blue-100' :
                                'bg-amber-50 text-amber-700 border-amber-100'
                              }`}>
                                {order.orderStatus}
                              </span>
                            </td>
                            <td className="py-4 text-right">
                              <a
                                href={`/order-confirmation/${order._id}`}
                                className="text-indigo-600 hover:text-indigo-800 font-bold"
                              >
                                View
                              </a>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* Change Password Tab */}
            {activeTab === 'password' && (
              <div className="bg-white rounded-3xl p-6 md:p-8 border border-gray-100 shadow-sm">
                <h2 className="text-2xl font-extrabold text-gray-900 mb-6">🔒 Secure Password Management</h2>
                
                <form onSubmit={changePasswordHandler} className="space-y-6">
                  <div>
                    <label className="block text-gray-700 text-sm font-semibold mb-2">Current Password</label>
                    <input
                      type="password"
                      required
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-gray-700 text-sm font-semibold mb-2">New Password</label>
                      <input
                        type="password"
                        required
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-gray-700 text-sm font-semibold mb-2">Confirm New Password</label>
                      <input
                        type="password"
                        required
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full md:w-auto bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3.5 rounded-xl font-bold shadow-md shadow-indigo-600/10 transition"
                  >
                    Change Password
                  </button>
                </form>
              </div>
            )}

          </div>
        </div>

      </div>

      {/* Order Detail Modal */}
      {showOrderModal && selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-65 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-3xl p-6 md:p-8 max-w-2xl w-full mx-auto max-h-[85vh] overflow-y-auto shadow-2xl border border-gray-100 flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-center border-b border-gray-100 pb-4 mb-6">
                <div>
                  <h3 className="text-xl font-extrabold text-gray-900">
                    Order Details: #{selectedOrder._id.slice(-6).toUpperCase()}
                  </h3>
                  <p className="text-xs text-gray-500 mt-1">Placed on {new Date(selectedOrder.createdAt).toLocaleDateString()}</p>
                </div>
                <button
                  onClick={() => setShowOrderModal(false)}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-700 p-2 rounded-full font-bold text-xs"
                >
                  ✕ Close
                </button>
              </div>

              {/* Products List inside Order */}
              <h4 className="text-sm font-bold text-gray-700 mb-3">📦 Ordered Products</h4>
              <div className="space-y-4 mb-6">
                {selectedOrder.products.map((item, index) => (
                  <div key={index} className="flex justify-between items-center bg-gray-50 p-3 rounded-2xl border border-gray-100">
                    <div className="flex items-center gap-3">
                      {item.product?.images?.[0] ? (
                        <img 
                          src={item.product.images[0]} 
                          alt={item.product.title} 
                          className="w-12 h-12 object-cover rounded-lg border"
                        />
                      ) : (
                        <div className="w-12 h-12 bg-gray-200 rounded-lg flex items-center justify-center text-[10px] text-gray-400 font-bold">
                          No Img
                        </div>
                      )}
                      <div>
                        <p className="font-bold text-sm text-gray-800">{item.product?.title || 'Unknown Product'}</p>
                        <p className="text-xs text-gray-500">Qty: {item.quantity} • Unit: ${item.product?.price?.toFixed(2) || '0.00'}</p>
                      </div>
                    </div>
                    <span className="font-extrabold text-sm text-gray-800">
                      ${((item.product?.price || 0) * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Delivery Logistics */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-gray-100 pt-5 mb-5">
                <div>
                  <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">📍 Shipping Logistics</h4>
                  <div className="text-xs text-gray-600 leading-relaxed bg-gray-50/50 p-3 rounded-xl border">
                    <p className="font-bold text-gray-800">{name}</p>
                    <p>{selectedOrder.shippingAddress?.street}</p>
                    <p>{selectedOrder.shippingAddress?.city}, {selectedOrder.shippingAddress?.state} {selectedOrder.shippingAddress?.zipCode}</p>
                    <p>{selectedOrder.shippingAddress?.country}</p>
                  </div>
                </div>
                <div>
                  <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">💳 Payment Status & Summary</h4>
                  <div className="text-xs text-gray-600 bg-gray-50/50 p-3 rounded-xl border space-y-1.5">
                    <div className="flex justify-between">
                      <span>Status:</span>
                      <span className="font-extrabold uppercase text-green-600">{selectedOrder.paymentStatus}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Delivery Status:</span>
                      <span className="font-extrabold uppercase text-indigo-600">{selectedOrder.orderStatus}</span>
                    </div>
                    <div className="flex justify-between border-t border-gray-200 pt-1.5 font-bold text-sm text-slate-800">
                      <span>Total Amount:</span>
                      <span>${selectedOrder.totalAmount.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <button
              onClick={() => setShowOrderModal(false)}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3.5 rounded-2xl shadow-md transition mt-4"
            >
              Okay
            </button>
          </div>
        </div>
      )}

    </div>
  );
};

export default Profile;
