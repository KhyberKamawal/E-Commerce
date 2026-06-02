import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { useSelector } from 'react-redux'
import { toast } from 'react-toastify'

const PLACEHOLDER_IMG = 'https://images.unsplash.com/photo-1588345921523-c2dcdb7f1dcd?w=400'

const statusConfig = {
  pending: { label: 'Pending', color: 'bg-amber-50 text-amber-700 border-amber-200', icon: '⏳' },
  processing: { label: 'Processing', color: 'bg-blue-50 text-blue-700 border-blue-200', icon: '⚙️' },
  shipped: { label: 'Shipped', color: 'bg-indigo-50 text-indigo-700 border-indigo-200', icon: '🚚' },
  delivered: { label: 'Delivered', color: 'bg-green-50 text-green-700 border-green-200', icon: '✅' },
  cancelled: { label: 'Cancelled', color: 'bg-red-50 text-red-700 border-red-200', icon: '❌' },
}

const OrderHistory = () => {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [expandedOrder, setExpandedOrder] = useState(null)
  const { userInfo } = useSelector((state) => state.auth)
  const navigate = useNavigate()

  useEffect(() => {
    if (!userInfo) {
      navigate('/login')
      return
    }
    fetchOrders()
  }, [userInfo, navigate])

  const fetchOrders = async () => {
    try {
      const { data } = await axios.get('/api/orders/myorders', {
        headers: { Authorization: `Bearer ${userInfo.token}` }
      })
      setOrders(data.data)
    } catch (error) {
      console.error(error)
      toast.error('Failed to load orders')
    } finally {
      setLoading(false)
    }
  }

  const getImageSrc = (product) => {
    if (!product?.images || product.images.length === 0) return PLACEHOLDER_IMG
    const img = product.images[0]
    return img && img.trim() !== '' ? img : PLACEHOLDER_IMG
  }

  const filteredOrders = orders.filter(order => {
    if (filter === 'all') return true
    if (filter === 'active') return ['pending', 'processing', 'shipped'].includes(order.orderStatus)
    if (filter === 'completed') return order.orderStatus === 'delivered'
    if (filter === 'cancelled') return order.orderStatus === 'cancelled'
    return true
  })

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-16 flex justify-center items-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading your orders...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-gray-50 min-h-screen py-10">
      <div className="container mx-auto px-4 max-w-4xl">

        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Order History</h1>
            <p className="text-gray-500 text-sm mt-1">{orders.length} order{orders.length !== 1 ? 's' : ''} placed in total</p>
          </div>
          <Link
            to="/"
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-5 py-2.5 rounded-xl text-sm shadow-md shadow-indigo-600/15 transition"
          >
            🛍️ Shop More
          </Link>
        </div>

        {/* Filter Tabs */}
        {orders.length > 0 && (
          <div className="flex gap-2 mb-6 flex-wrap">
            {['all', 'active', 'completed', 'cancelled'].map((tab) => (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={`px-4 py-2 rounded-xl text-sm font-bold transition-all capitalize ${
                  filter === tab
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                    : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                }`}
              >
                {tab === 'all' ? `All (${orders.length})` :
                 tab === 'active' ? `Active (${orders.filter(o => ['pending', 'processing', 'shipped'].includes(o.orderStatus)).length})` :
                 tab === 'completed' ? `Delivered (${orders.filter(o => o.orderStatus === 'delivered').length})` :
                 `Cancelled (${orders.filter(o => o.orderStatus === 'cancelled').length})`}
              </button>
            ))}
          </div>
        )}

        {filteredOrders.length === 0 ? (
          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm text-center py-20">
            <div className="text-6xl mb-4">📦</div>
            <h2 className="text-xl font-bold text-gray-800 mb-2">No orders found</h2>
            <p className="text-gray-500 mb-6 text-sm">
              {filter === 'all' ? "You haven't placed any orders yet." : `No ${filter} orders found.`}
            </p>
            {filter === 'all' && (
              <Link to="/" className="bg-indigo-600 text-white font-bold px-6 py-3 rounded-xl hover:bg-indigo-700 transition text-sm">
                Start Shopping
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((order) => {
              const status = statusConfig[order.orderStatus] || statusConfig.pending
              const itemCount = order.products?.reduce((sum, p) => sum + p.quantity, 0) || 0
              const isExpanded = expandedOrder === order._id

              return (
                <div key={order._id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">

                  {/* Order Header Row */}
                  <div className="p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <span className="font-black text-gray-900">#{order._id.slice(-6).toUpperCase()}</span>
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-extrabold border ${status.color}`}>
                          {status.icon} {status.label}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-gray-400">
                        <span>📅 {new Date(order.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</span>
                        <span>·</span>
                        <span>{itemCount} item{itemCount !== 1 ? 's' : ''}</span>
                        <span>·</span>
                        <span className={`font-bold ${order.paymentStatus === 'paid' ? 'text-green-600' : 'text-amber-600'}`}>
                          💳 {order.paymentStatus}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end">
                      <span className="text-xl font-black text-gray-900">${order.totalAmount.toFixed(2)}</span>
                      <div className="flex gap-2">
                        <Link
                          to={`/order-confirmation/${order._id}`}
                          className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs px-3 py-1.5 rounded-lg transition border border-indigo-100"
                        >
                          View Details
                        </Link>
                        <button
                          onClick={() => setExpandedOrder(isExpanded ? null : order._id)}
                          className="bg-gray-100 hover:bg-gray-200 text-gray-600 font-bold text-xs px-3 py-1.5 rounded-lg transition"
                        >
                          {isExpanded ? '▲ Hide' : '▼ Items'}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Product Images Row (always visible) */}
                  <div className="px-5 pb-4 flex gap-2 flex-wrap">
                    {order.products?.slice(0, 4).map((item, idx) => {
                      if (!item.product) return null
                      return (
                        <div key={idx} className="relative">
                          <div className="w-12 h-12 rounded-lg overflow-hidden border border-gray-100 bg-gray-50">
                            <img
                              src={getImageSrc(item.product)}
                              alt={item.product.title}
                              className="w-full h-full object-cover"
                              onError={(e) => { e.target.src = PLACEHOLDER_IMG }}
                            />
                          </div>
                          {item.quantity > 1 && (
                            <span className="absolute -top-1 -right-1 bg-indigo-600 text-white text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center">
                              {item.quantity}
                            </span>
                          )}
                        </div>
                      )
                    })}
                    {order.products?.length > 4 && (
                      <div className="w-12 h-12 rounded-lg bg-gray-100 border border-gray-200 flex items-center justify-center text-xs font-bold text-gray-500">
                        +{order.products.length - 4}
                      </div>
                    )}
                  </div>

                  {/* Expanded Items List */}
                  {isExpanded && (
                    <div className="border-t border-gray-100 px-5 py-4 space-y-3 bg-gray-50/50">
                      <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Order Items</h4>
                      {order.products?.map((item, idx) => {
                        if (!item.product) return null
                        return (
                          <div key={idx} className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-xl overflow-hidden border border-gray-100 flex-shrink-0">
                              <img
                                src={getImageSrc(item.product)}
                                alt={item.product.title}
                                className="w-full h-full object-cover"
                                onError={(e) => { e.target.src = PLACEHOLDER_IMG }}
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-bold text-sm text-gray-800 line-clamp-1">{item.product.title}</p>
                              <p className="text-xs text-gray-400">${item.product.price?.toFixed(2)} × {item.quantity}</p>
                            </div>
                            <span className="font-black text-sm text-gray-900 flex-shrink-0">
                              ${((item.product.price || 0) * item.quantity).toFixed(2)}
                            </span>
                          </div>
                        )
                      })}

                      {/* Shipping info */}
                      {order.shippingAddress && (
                        <div className="border-t border-gray-200 pt-3 mt-3">
                          <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Shipping Address</p>
                          <p className="text-xs text-gray-600">
                            {order.shippingAddress.street}, {order.shippingAddress.city},{' '}
                            {order.shippingAddress.state} {order.shippingAddress.zipCode},{' '}
                            {order.shippingAddress.country}
                          </p>
                          {order.contactNumber && (
                            <p className="text-xs text-gray-500 mt-1">📞 {order.contactNumber}</p>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

export default OrderHistory
