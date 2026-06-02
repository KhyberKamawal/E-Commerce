import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { useSelector } from 'react-redux'
import { toast } from 'react-toastify'

const ProductDetails = () => {
  const { id } = useParams()
  const [product, setProduct] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [loading, setLoading] = useState(true)
  const { userInfo } = useSelector((state) => state.auth)
  const navigate = useNavigate()

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const { data } = await axios.get(`/api/products/${id}`)
        setProduct(data.data)
      } catch (error) {
        console.error(error)
      } finally {
        setLoading(false)
      }
    }
    fetchProduct()
  }, [id])

  const addToCartHandler = async () => {
    if (!userInfo) {
      navigate('/login')
      return
    }

    try {
      await axios.post('/api/cart', {
        productId: product._id,
        quantity
      }, {
        headers: { Authorization: `Bearer ${userInfo.token}` }
      })
      toast.success('Product added to cart!')
      navigate('/cart')
    } catch (error) {
      toast.error('Error adding to cart')
    }
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8 flex justify-center items-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading product...</p>
        </div>
      </div>
    )
  }

  if (!product) {
    return <div className="container mx-auto px-4 py-8 text-center text-xl text-gray-600">Product not found</div>
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <button
        onClick={() => navigate(-1)}
        className="text-blue-600 hover:text-blue-800 font-semibold mb-6 flex items-center"
      >
        ← Back to Products
      </button>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Image Gallery */}
        <div>
          <div className="bg-white rounded-2xl shadow-md overflow-hidden mb-4">
            {product.images?.[currentImageIndex] ? (
              <img
                src={product.images[currentImageIndex]}
                alt={product.title}
                className="w-full h-96 object-cover"
              />
            ) : (
              <div className="w-full h-96 bg-gray-100 flex items-center justify-center">
                <span className="text-gray-400 text-xl">No Image</span>
              </div>
            )}
          </div>
          {product.images?.length > 1 && (
            <div className="grid grid-cols-4 gap-2">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentImageIndex(idx)}
                  className={`rounded-lg overflow-hidden border-2 ${
                    currentImageIndex === idx ? 'border-blue-600' : 'border-gray-200'
                  }`}
                >
                  <img src={img} alt={`View ${idx + 1}`} className="w-full h-24 object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div>
          <h1 className="text-3xl md:text-4xl font-bold mb-3 text-gray-900">{product.title}</h1>
          <div className="flex items-center gap-4 mb-6">
            <div className="flex items-center gap-1 text-yellow-500">
              {'★'.repeat(Math.floor(product.ratings))}
              {'☆'.repeat(5 - Math.floor(product.ratings))}
            </div>
            <span className="text-gray-600">({product.numReviews} reviews)</span>
            <span className="text-gray-400">•</span>
            <span className="text-gray-700 font-medium">{product.category}</span>
          </div>

          <div className="text-4xl font-bold text-blue-600 mb-6">${product.price.toFixed(2)}</div>
          <p className="text-lg text-gray-700 mb-8 leading-relaxed">{product.description}</p>

          <div className="bg-gray-50 p-6 rounded-xl mb-6">
            <div className="flex items-center justify-between mb-4">
              <span className="font-semibold text-gray-800">Availability:</span>
              <span className={product.stock > 0 ? 'text-green-600 font-semibold' : 'text-red-600 font-semibold'}>
                {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
              </span>
            </div>
            {product.stock > 0 && (
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <label className="font-semibold text-gray-700">Qty:</label>
                  <select
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                    className="border-2 border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {[...Array(Math.min(product.stock, 10))].map((_, i) => (
                      <option key={i + 1} value={i + 1}>{i + 1}</option>
                    ))}
                  </select>
                </div>
              </div>
            )}
          </div>

          {product.stock > 0 && (
            <button
              onClick={addToCartHandler}
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-700 text-white py-4 rounded-xl font-semibold text-lg hover:from-blue-700 hover:to-indigo-800 transition duration-300"
            >
              Add to Cart
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default ProductDetails
