import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { useSelector } from 'react-redux'

const PLACEHOLDER_IMG = 'https://images.unsplash.com/photo-1588345921523-c2dcdb7f1dcd?w=400'

const statusConfig = {
  pending: { label: 'Pending', color: 'bg-amber-50 text-amber-700 border-amber-200', icon: '⏳' },
  processing: { label: 'Processing', color: 'bg-blue-50 text-blue-700 border-blue-200', icon: '⚙️' },
  shipped: { label: 'Shipped', color: 'bg-indigo-50 text-indigo-700 border-indigo-200', icon: '🚚' },
  delivered: { label: 'Delivered', color: 'bg-green-50 text-green-700 border-green-200', icon: '✅' },
  cancelled: { label: 'Cancelled', color: 'bg-red-50 text-red-700 border-red-200', icon: '❌' },
}

const OrderConfirmation = () => {
  const { id } = useParams()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const { userInfo } = useSelector((state) => state.auth)
  const navigate = useNavigate()

  useEffect(() => {
    if (!userInfo) {
      navigate('/login')
      return
    }
    fetchOrder()
  }, [id, userInfo])

  const fetchOrder = async () => {
    try {
      const { data } = await axios.get(`/api/orders/${id}`, {
        headers: { Authorization: `Bearer ${userInfo.token}` }
      })
      setOrder(data.data)
    } catch (err) {
      setError('Order not found or access denied.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const getImageSrc = (product) => {
    if (!product?.images || product.images.length === 0) return PLACEHOLDER_IMG
    const img = product.images[0]
    return img && img.trim() !== '' ? img : PLACEHOLDER_IMG
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-16 flex justify-center items-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-green-500 mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading your order confirmation...</p>
        </div>
      </div>
    )
  }

  if (error || !order) {
    return (
      <div className="container mx-auto px-4 py-16 text-center min-h-[60vh] flex flex-col justify-center items-center">
        <div className="text-6xl mb-4">⚠️</div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Order Not Found</h2>
        <p className="text-gray-500 mb-6">{error || 'We could not retrieve this order.'}</p>
        <Link to="/orders" className="bg-indigo-600 text-white font-bold px-6 py-3 rounded-xl hover:bg-indigo-700 transition">
          View My Orders
        </Link>
      </div>
    )
  }

  const orderStatus = statusConfig[order.orderStatus] || statusConfig.pending
  const itemCount = order.products?.reduce((sum, item) => sum + item.quantity, 0) || 0

  return (
    <div className="bg-gray-50 min-h-screen py-10">
      <div className="container mx-auto px-4 max-w-3xl">

        {/* Success Banner */}
        <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-3xl p-8 text-white text-center shadow-xl shadow-green-500/20 mb-8 relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_40%,rgba(255,255,255,0.1),transparent)] pointer-events-none"></div>
          <div className="relative z-10">
            <div className="text-6xl mb-3">🎉</div>
            <h1 className="text-3xl font-extrabold tracking-tight mb-2">Order Placed Successfully!</h1>
            <p className="text-green-100 text-base">
              Thank you for your purchase. Your order has been received and is being processed.
            </p>
          </div>
        </div>

        {/* Order ID & Date Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
          <div className="flex flex-col md:flex-row justify-between gap-4">
            <div>
              <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider mb-1">Order ID</p>
              <p className="text-lg font-black text-gray-900">#{order._id.slice(-8).toUpperCase()}</p>
              <p className="text-xs text-gray-400 font-mono mt-0.5">{order._id}</p>
            </div>
            <div className="md:text-center">
              <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider mb-1">Order Date</p>
              <p className="font-bold text-gray-800">{new Date(order.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
              <p className="text-xs text-gray-500">{new Date(order.createdAt).toLocaleTimeString()}</p>
            </div>
            <div className="md:text-right">
              <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider mb-1">Order Status</p>
              <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-extrabold border ${orderStatus.color}`}>
                {orderStatus.icon} {orderStatus.label}
              </span>
            </div>
          </div>
        </div>

        {/* Products Ordered */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
          <h2 className="text-lg font-extrabold text-gray-900 mb-4">
            📦 Items Ordered ({itemCount} item{itemCount !== 1 ? 's' : ''})
          </h2>
          <div className="space-y-4">
            {order.products?.map((item, idx) => {
              if (!item.product) return (
                <div key={idx} className="flex items-center gap-4 py-3 border-b border-gray-50 last:border-b-0">
                  <div className="w-16 h-16 bg-gray-100 rounded-xl flex items-center justify-center text-xs text-gray-400 flex-shrink-0">No image</div>
                  <div className="flex-1">
                    <p className="font-bold text-gray-500 text-sm">Product no longer available</p>
                    <p className="text-xs text-gray-400">Qty: {item.quantity}</p>
                  </div>
                </div>
              )
              return (
                <div key={item._id || idx} className="flex items-center gap-4 py-3 border-b border-gray-50 last:border-b-0">
                  <div className="w-16 h-16 rounded-xl overflow-hidden border border-gray-100 flex-shrink-0 bg-gray-50">
                    <img
                      src={getImageSrc(item.product)}
                      alt={item.product.title}
                      className="w-full h-full object-cover"
                      onError={(e) => { e.target.src = PLACEHOLDER_IMG }}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <Link
                      to={`/product/${item.product._id}`}
                      className="font-bold text-gray-900 text-sm hover:text-indigo-600 transition line-clamp-1"
                    >
                      {item.product.title}
                    </Link>
                    <p className="text-xs text-gray-400 mt-0.5">{item.product.category}</p>
                    <p className="text-xs text-gray-600 mt-1">
                      ${item.product.price.toFixed(2)} × {item.quantity}
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="font-black text-gray-900">${(item.product.price * item.quantity).toFixed(2)}</p>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Totals */}
          <div className="border-t border-gray-100 mt-4 pt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Subtotal</span>
              <span className="font-semibold">${order.totalAmount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Shipping</span>
              <span className="text-green-600 font-semibold">FREE</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-gray-100">
              <span className="font-extrabold text-gray-900 text-base">Total Paid</span>
              <span className="text-xl font-black text-indigo-700">${order.totalAmount.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Shipping & Payment Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-sm font-extrabold text-gray-500 uppercase tracking-wider mb-3">📍 Shipping To</h3>
            <div className="text-sm text-gray-700 space-y-1">
              {order.shippingAddress?.street && <p>{order.shippingAddress.street}</p>}
              {order.shippingAddress?.city && (
                <p>{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}</p>
              )}
              {order.shippingAddress?.country && <p className="font-semibold">{order.shippingAddress.country}</p>}
              {order.contactNumber && (
                <p className="text-gray-500 mt-2">📞 {order.contactNumber}</p>
              )}
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-sm font-extrabold text-gray-500 uppercase tracking-wider mb-3">💳 Payment</h3>
            <div className="text-sm space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-500">Method</span>
                <span className="font-semibold text-gray-800">Card (Simulated)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Payment Status</span>
                <span className={`font-extrabold uppercase text-xs px-2 py-1 rounded-full ${
                  order.paymentStatus === 'paid' ? 'bg-green-50 text-green-700 border border-green-100' :
                  order.paymentStatus === 'failed' ? 'bg-red-50 text-red-700 border border-red-100' :
                  'bg-amber-50 text-amber-700 border border-amber-100'
                }`}>
                  {order.paymentStatus}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-gray-100">
                <span className="text-gray-500 font-bold">Total Charged</span>
                <span className="font-black text-gray-900">${order.totalAmount.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4">
          <Link
            to="/orders"
            className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white text-center font-extrabold py-4 rounded-2xl shadow-lg shadow-indigo-600/20 transition"
          >
            📦 View My Orders
          </Link>
          <Link
            to="/"
            className="flex-1 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 text-center font-extrabold py-4 rounded-2xl shadow-sm transition"
          >
            🛍️ Continue Shopping
          </Link>
        </div>

      </div>
    </div>
  )
}

export default OrderConfirmation
