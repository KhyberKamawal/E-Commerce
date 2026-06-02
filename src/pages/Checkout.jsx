import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import axios from 'axios'
import { useSelector } from 'react-redux'
import { toast } from 'react-toastify'

const PLACEHOLDER_IMG = 'https://images.unsplash.com/photo-1588345921523-c2dcdb7f1dcd?w=400'

const Checkout = () => {
  const [cart, setCart] = useState(null)
  const [loadingCart, setLoadingCart] = useState(true)
  const [placing, setPlacing] = useState(false)
  const [userProfile, setUserProfile] = useState(null)

  const [contactNumber, setContactNumber] = useState('')
  const [shippingAddress, setShippingAddress] = useState({
    street: '',
    city: '',
    state: '',
    zipCode: '',
    country: ''
  })

  const { userInfo } = useSelector((state) => state.auth)
  const navigate = useNavigate()

  useEffect(() => {
    if (!userInfo) {
      navigate('/login')
      return
    }
    fetchCartAndProfile()
  }, [userInfo, navigate])

  const fetchCartAndProfile = async () => {
    try {
      const [cartRes, profileRes] = await Promise.all([
        axios.get('/api/cart', { headers: { Authorization: `Bearer ${userInfo.token}` } }),
        axios.get('/api/auth/me', { headers: { Authorization: `Bearer ${userInfo.token}` } })
      ])

      const cartData = cartRes.data.data
      const profile = profileRes.data.data

      setCart(cartData)
      setUserProfile(profile)

      // Pre-fill address from profile
      if (profile.address?.street) {
        setShippingAddress({
          street: profile.address.street || '',
          city: profile.address.city || '',
          state: profile.address.state || '',
          zipCode: profile.address.zipCode || '',
          country: profile.address.country || ''
        })
      }
      if (profile.phone) setContactNumber(profile.phone)

      // Redirect if cart is empty
      if (!cartData || cartData.products.length === 0) {
        toast.info('Your cart is empty. Add items before checking out.')
        navigate('/cart')
      }
    } catch (error) {
      console.error(error)
      toast.error('Error loading checkout')
    } finally {
      setLoadingCart(false)
    }
  }

  const getImageSrc = (product) => {
    if (!product?.images || product.images.length === 0) return PLACEHOLDER_IMG
    const img = product.images[0]
    return img && img.trim() !== '' ? img : PLACEHOLDER_IMG
  }

  const calculateTotal = () => {
    if (!cart?.products) return 0
    return cart.products.reduce((acc, item) => {
      if (!item.product) return acc
      return acc + item.product.price * item.quantity
    }, 0)
  }

  const itemCount = cart?.products?.reduce((acc, item) => acc + item.quantity, 0) || 0

  const submitHandler = async (e) => {
    e.preventDefault()
    if (!cart || cart.products.length === 0) {
      toast.error('Your cart is empty')
      return
    }

    setPlacing(true)
    try {
      const { data } = await axios.post(
        '/api/orders',
        { shippingAddress, contactNumber },
        { headers: { Authorization: `Bearer ${userInfo.token}` } }
      )
      toast.success('🎉 Order placed successfully!')
      navigate(`/order-confirmation/${data.data._id}`)
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error placing order. Please try again.')
    } finally {
      setPlacing(false)
    }
  }

  const handleAddressChange = (field, value) => {
    setShippingAddress(prev => ({ ...prev, [field]: value }))
  }

  if (loadingCart) {
    return (
      <div className="container mx-auto px-4 py-16 flex justify-center items-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Preparing checkout...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-gray-50 min-h-screen py-10">
      <div className="container mx-auto px-4 max-w-6xl">

        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-gray-400 mb-6 font-medium">
          <Link to="/cart" className="hover:text-indigo-600 transition">Cart</Link>
          <span>›</span>
          <span className="text-gray-900 font-bold">Checkout</span>
          <span>›</span>
          <span className="text-gray-400">Confirmation</span>
        </div>

        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight mb-8">Checkout</h1>

        <form onSubmit={submitHandler}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

            {/* LEFT: Forms */}
            <div className="lg:col-span-2 space-y-6">

              {/* Customer Info */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <h2 className="text-lg font-extrabold text-gray-900 mb-4 flex items-center gap-2">
                  <span className="w-7 h-7 bg-indigo-100 text-indigo-600 rounded-lg flex items-center justify-center text-sm font-black">1</span>
                  Customer Information
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-700 text-sm font-semibold mb-1.5">Full Name</label>
                    <input
                      type="text"
                      readOnly
                      value={userProfile?.name || userInfo?.user?.name || ''}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-700 cursor-not-allowed"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 text-sm font-semibold mb-1.5">Email Address</label>
                    <input
                      type="email"
                      readOnly
                      value={userProfile?.email || userInfo?.user?.email || ''}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-700 cursor-not-allowed"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-gray-700 text-sm font-semibold mb-1.5">Contact Number <span className="text-red-500">*</span></label>
                    <input
                      type="tel"
                      required
                      placeholder="+1 (555) 000-0000"
                      value={contactNumber}
                      onChange={(e) => setContactNumber(e.target.value)}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Shipping Address */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <h2 className="text-lg font-extrabold text-gray-900 mb-4 flex items-center gap-2">
                  <span className="w-7 h-7 bg-indigo-100 text-indigo-600 rounded-lg flex items-center justify-center text-sm font-black">2</span>
                  Shipping Address
                </h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-gray-700 text-sm font-semibold mb-1.5">Street Address <span className="text-red-500">*</span></label>
                    <input
                      type="text"
                      required
                      placeholder="123 Main Street, Apt 4B"
                      value={shippingAddress.street}
                      onChange={(e) => handleAddressChange('street', e.target.value)}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-gray-700 text-sm font-semibold mb-1.5">City <span className="text-red-500">*</span></label>
                      <input
                        type="text"
                        required
                        placeholder="New York"
                        value={shippingAddress.city}
                        onChange={(e) => handleAddressChange('city', e.target.value)}
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-700 text-sm font-semibold mb-1.5">State / Province <span className="text-red-500">*</span></label>
                      <input
                        type="text"
                        required
                        placeholder="NY"
                        value={shippingAddress.state}
                        onChange={(e) => handleAddressChange('state', e.target.value)}
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-700 text-sm font-semibold mb-1.5">ZIP / Postal Code <span className="text-red-500">*</span></label>
                      <input
                        type="text"
                        required
                        placeholder="10001"
                        value={shippingAddress.zipCode}
                        onChange={(e) => handleAddressChange('zipCode', e.target.value)}
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-700 text-sm font-semibold mb-1.5">Country <span className="text-red-500">*</span></label>
                      <input
                        type="text"
                        required
                        placeholder="United States"
                        value={shippingAddress.country}
                        onChange={(e) => handleAddressChange('country', e.target.value)}
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition text-sm"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Cart Items Review */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <h2 className="text-lg font-extrabold text-gray-900 mb-4 flex items-center gap-2">
                  <span className="w-7 h-7 bg-indigo-100 text-indigo-600 rounded-lg flex items-center justify-center text-sm font-black">3</span>
                  Review Your Order ({itemCount} item{itemCount !== 1 ? 's' : ''})
                </h2>
                <div className="space-y-4">
                  {cart?.products?.map((item) => {
                    if (!item.product) return null
                    return (
                      <div key={item._id || item.product._id} className="flex items-center gap-4 py-3 border-b border-gray-50 last:border-b-0">
                        <div className="w-16 h-16 rounded-xl overflow-hidden border border-gray-100 flex-shrink-0 bg-gray-50">
                          <img
                            src={getImageSrc(item.product)}
                            alt={item.product.title}
                            className="w-full h-full object-cover"
                            onError={(e) => { e.target.src = PLACEHOLDER_IMG }}
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-gray-900 text-sm line-clamp-1">{item.product.title}</p>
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
              </div>
            </div>

            {/* RIGHT: Order Total + Submit */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sticky top-24">
                <h2 className="text-xl font-extrabold text-gray-900 mb-5">Order Total</h2>

                <div className="space-y-3 mb-5 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Subtotal ({itemCount} items)</span>
                    <span className="font-semibold text-gray-800">${calculateTotal().toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Shipping</span>
                    <span className="text-green-600 font-bold">FREE</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Payment Method</span>
                    <span className="font-semibold text-gray-700">💳 Card (Simulated)</span>
                  </div>
                </div>

                <div className="border-t border-gray-100 pt-4 mb-6">
                  <div className="flex justify-between items-center">
                    <span className="font-extrabold text-gray-900 text-base">Total Amount</span>
                    <span className="text-2xl font-black text-indigo-700">${calculateTotal().toFixed(2)}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={placing}
                  className="w-full bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 disabled:opacity-60 disabled:cursor-not-allowed text-white font-extrabold py-4 rounded-2xl shadow-lg shadow-indigo-600/20 transition duration-200 flex items-center justify-center gap-2"
                >
                  {placing ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                      Placing Order...
                    </>
                  ) : (
                    '✅ Place Order'
                  )}
                </button>

                <p className="text-center text-xs text-gray-400 mt-4 flex items-center justify-center gap-1">
                  🔒 Your information is secure
                </p>

                <Link
                  to="/cart"
                  className="block text-center text-indigo-600 hover:text-indigo-800 font-semibold text-sm mt-3 transition"
                >
                  ← Back to Cart
                </Link>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}

export default Checkout
