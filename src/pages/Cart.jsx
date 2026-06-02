import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { useSelector } from 'react-redux'
import { toast } from 'react-toastify'

const PLACEHOLDER_IMG = 'https://images.unsplash.com/photo-1588345921523-c2dcdb7f1dcd?w=400'

const Cart = () => {
  const [cart, setCart] = useState(null)
  const [loading, setLoading] = useState(true)
  const [updatingItems, setUpdatingItems] = useState({})
  const { userInfo } = useSelector((state) => state.auth)
  const navigate = useNavigate()

  useEffect(() => {
    if (!userInfo) {
      navigate('/login')
      return
    }
    fetchCart()
  }, [userInfo, navigate])

  const fetchCart = async () => {
    try {
      const { data } = await axios.get('/api/cart', {
        headers: { Authorization: `Bearer ${userInfo.token}` }
      })
      setCart(data.data)
    } catch (error) {
      console.error(error)
      toast.error('Failed to load cart')
    } finally {
      setLoading(false)
    }
  }

  const updateQuantity = async (productId, qty) => {
    if (qty < 1) return
    setUpdatingItems(prev => ({ ...prev, [productId]: true }))
    try {
      const { data } = await axios.put(`/api/cart/${productId}`, { quantity: qty }, {
        headers: { Authorization: `Bearer ${userInfo.token}` }
      })
      setCart(data.data)
    } catch (error) {
      toast.error('Error updating quantity')
    } finally {
      setUpdatingItems(prev => ({ ...prev, [productId]: false }))
    }
  }

  const removeItem = async (productId) => {
    setUpdatingItems(prev => ({ ...prev, [productId]: 'removing' }))
    try {
      const { data } = await axios.delete(`/api/cart/${productId}`, {
        headers: { Authorization: `Bearer ${userInfo.token}` }
      })
      setCart(data.data)
      toast.success('Item removed from cart')
    } catch (error) {
      toast.error('Error removing item')
    } finally {
      setUpdatingItems(prev => ({ ...prev, [productId]: false }))
    }
  }

  const getImageSrc = (product) => {
    if (!product?.images || product.images.length === 0) return PLACEHOLDER_IMG
    const img = product.images[0]
    if (!img || img.trim() === '') return PLACEHOLDER_IMG
    return img
  }

  const calculateSubtotal = () => {
    if (!cart?.products) return 0
    return cart.products.reduce((acc, item) => {
      if (!item.product) return acc
      return acc + (item.product.price * item.quantity)
    }, 0)
  }

  const itemCount = cart?.products?.reduce((acc, item) => acc + item.quantity, 0) || 0

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-16 flex justify-center items-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading your cart...</p>
        </div>
      </div>
    )
  }

  if (!cart || cart.products.length === 0) {
    return (
      <div className="container mx-auto px-4 py-16 text-center min-h-[60vh] flex flex-col justify-center items-center">
        <div className="text-8xl mb-6">🛒</div>
        <h2 className="text-3xl font-extrabold text-gray-800 mb-3">Your cart is empty</h2>
        <p className="text-gray-500 mb-8 max-w-sm">Looks like you haven't added anything to your cart yet. Explore our collection!</p>
        <Link
          to="/"
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-8 py-3.5 rounded-2xl shadow-lg shadow-indigo-600/20 transition"
        >
          🛍️ Browse Products
        </Link>
      </div>
    )
  }

  return (
    <div className="bg-gray-50 min-h-screen py-10">
      <div className="container mx-auto px-4 max-w-6xl">

        {/* Page Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Shopping Cart</h1>
            <p className="text-gray-500 text-sm mt-1">{itemCount} item{itemCount !== 1 ? 's' : ''} in your cart</p>
          </div>
          <Link to="/" className="text-indigo-600 hover:text-indigo-800 font-semibold text-sm flex items-center gap-1">
            ← Continue Shopping
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {cart.products.map((item) => {
              if (!item.product) return null
              const isUpdating = updatingItems[item.product._id]
              const isRemoving = isUpdating === 'removing'
              const imgSrc = getImageSrc(item.product)
              const lineTotal = (item.product.price * item.quantity).toFixed(2)

              return (
                <div
                  key={item._id || item.product._id}
                  className={`bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex gap-5 items-start transition-all ${isRemoving ? 'opacity-50 scale-95' : ''}`}
                >
                  {/* Product Image */}
                  <Link to={`/product/${item.product._id}`} className="flex-shrink-0">
                    <div className="w-24 h-24 rounded-xl overflow-hidden border border-gray-100 bg-gray-50">
                      <img
                        src={imgSrc}
                        alt={item.product.title}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                        onError={(e) => { e.target.src = PLACEHOLDER_IMG }}
                      />
                    </div>
                  </Link>

                  {/* Product Info */}
                  <div className="flex-1 min-w-0">
                    <Link
                      to={`/product/${item.product._id}`}
                      className="font-bold text-gray-900 text-base hover:text-indigo-600 transition-colors line-clamp-1 block"
                    >
                      {item.product.title}
                    </Link>
                    <p className="text-xs text-gray-400 mt-0.5 mb-3">{item.product.category}</p>
                    <p className="text-lg font-black text-indigo-600">${item.product.price.toFixed(2)} <span className="text-gray-400 font-normal text-xs">/ unit</span></p>

                    {/* Quantity Controls */}
                    <div className="flex items-center gap-3 mt-3">
                      <div className="flex items-center bg-gray-100 rounded-xl overflow-hidden border border-gray-200">
                        <button
                          onClick={() => updateQuantity(item.product._id, item.quantity - 1)}
                          disabled={item.quantity <= 1 || isUpdating}
                          className="w-9 h-9 flex items-center justify-center font-bold text-gray-600 hover:bg-gray-200 disabled:opacity-40 disabled:cursor-not-allowed transition"
                        >
                          −
                        </button>
                        <span className="px-4 py-1 font-black text-gray-800 min-w-[40px] text-center text-sm">
                          {isUpdating && isUpdating !== 'removing' ? '...' : item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.product._id, item.quantity + 1)}
                          disabled={item.quantity >= item.product.stock || isUpdating}
                          className="w-9 h-9 flex items-center justify-center font-bold text-gray-600 hover:bg-gray-200 disabled:opacity-40 disabled:cursor-not-allowed transition"
                        >
                          +
                        </button>
                      </div>

                      {item.product.stock <= 5 && (
                        <span className="text-amber-600 text-xs font-semibold">
                          Only {item.product.stock} left!
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Right Side: Subtotal + Remove */}
                  <div className="flex flex-col items-end justify-between h-full gap-4 flex-shrink-0">
                    <div className="text-right">
                      <p className="text-xs text-gray-400 mb-0.5">Subtotal</p>
                      <p className="text-xl font-black text-gray-900">${lineTotal}</p>
                    </div>
                    <button
                      onClick={() => removeItem(item.product._id)}
                      disabled={isUpdating}
                      className="text-red-400 hover:text-red-600 text-xs font-bold flex items-center gap-1 transition disabled:opacity-50"
                    >
                      🗑 Remove
                    </button>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sticky top-24">
              <h2 className="text-xl font-extrabold text-gray-900 mb-5">Order Summary</h2>

              <div className="space-y-3 mb-5">
                {cart.products.map((item) => {
                  if (!item.product) return null
                  return (
                    <div key={item._id || item.product._id} className="flex justify-between text-sm">
                      <span className="text-gray-600 truncate max-w-[140px]">
                        {item.product.title} ×{item.quantity}
                      </span>
                      <span className="font-semibold text-gray-800 flex-shrink-0">
                        ${(item.product.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  )
                })}
              </div>

              <div className="border-t border-gray-100 pt-4 mb-6">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-gray-500">Subtotal ({itemCount} items)</span>
                  <span className="font-bold text-gray-800">${calculateSubtotal().toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-gray-500">Shipping</span>
                  <span className="text-green-600 font-semibold text-sm">Free</span>
                </div>
                <div className="flex justify-between items-center pt-3 border-t border-gray-100">
                  <span className="font-extrabold text-gray-900">Total</span>
                  <span className="text-2xl font-black text-indigo-700">${calculateSubtotal().toFixed(2)}</span>
                </div>
              </div>

              <Link
                to="/checkout"
                className="block w-full bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white text-center py-4 rounded-2xl font-extrabold text-sm shadow-lg shadow-indigo-600/20 transition duration-200"
              >
                Proceed to Checkout →
              </Link>

              <p className="text-center text-xs text-gray-400 mt-3 flex items-center justify-center gap-1">
                🔒 Secure Checkout
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Cart
