'use client';
import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { fetchApi, getUser } from '@/lib/api';
import { useCart } from '@/context/CartContext';

export default function CookProfilePage({ params }) {
  // Unwrap params using React.use() in Next.js 14+ if it's a promise, or just use it if it's synchronous.
  // In Next.js App Router dynamic routes, params is an object, but unwrapping with use() is safer in Next 15.
  const resolvedParams = params?.id ? params : use(params);
  const router = useRouter();
  
  const [cook, setCook] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Review Form State
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState('');
  const [orderId, setOrderId] = useState(''); 
  const [user, setUser] = useState(null);
  const [toastMsg, setToastMsg] = useState({ text: '', type: 'success' });
  const [orderInstructions, setOrderInstructions] = useState('');

  const { cartItems, cookId, addToCart, removeFromCart, updateQuantity, clearCart, cartTotal, cartCount } = useCart();

  const showToast = (text, type = 'success') => {
    setToastMsg({ text, type });
    setTimeout(() => setToastMsg({ text: '', type: 'success' }), 3000);
  };

  useEffect(() => {
    const syncUser = () => setUser(getUser());
    syncUser();
    
    window.addEventListener('auth-change', syncUser);
    
    loadCookDetails();
    loadReviews();

    return () => window.removeEventListener('auth-change', syncUser);
  }, [resolvedParams.id]);

  const loadCookDetails = async () => {
    setLoading(true);
    try {
      const foundCook = await fetchApi(`/profiles/cooks/${resolvedParams.id}`);
      if (foundCook) {
        setCook(foundCook);
        const items = await fetchApi(`/menu/${foundCook._id}`);
        setMenuItems(items);
      } else {
        setError('Cook not found');
      }
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  const loadReviews = async () => {
    try {
      const reviewsData = await fetchApi(`/reviews/cook/${resolvedParams.id}`);
      setReviews(reviewsData);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubscribe = async (planType, estimatedPrice) => {
    if (!user) {
      showToast("Please login first to subscribe.", 'error');
      setTimeout(() => router.push('/login'), 1500);
      return;
    }
    try {
      const order = await fetchApi('/orders', {
        method: 'POST',
        body: JSON.stringify({
          cookId: cook._id,
          plan_type: planType,
          total_price: estimatedPrice
        })
      });

      const session = await fetchApi('/payments/create-checkout-session', {
        method: 'POST',
        body: JSON.stringify({ orderId: order._id })
      });

      if (session.url) {
        window.location.href = session.url;
      }
    } catch (err) {
      showToast(err.message || 'Failed to initialize payment', 'error');
    }
  };

  const handleCartCheckout = async () => {
    if (!user) {
      showToast("Please login first to checkout.", 'error');
      setTimeout(() => router.push('/login'), 1500);
      return;
    }
    if (cartItems.length === 0) return;

    try {
      const order = await fetchApi('/orders', {
        method: 'POST',
        body: JSON.stringify({
          cookId: cook._id,
          plan_type: 'One-time',
          total_price: cartTotal,
          items: cartItems,
          instructions: orderInstructions
        })
      });

      const session = await fetchApi('/payments/create-checkout-session', {
        method: 'POST',
        body: JSON.stringify({ orderId: order._id })
      });

      if (session.url) {
        clearCart();
        window.location.href = session.url;
      }
    } catch (err) {
      showToast(err.message || 'Failed to checkout cart', 'error');
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewError('');
    setReviewSuccess('');
    try {
      const newReview = await fetchApi('/reviews', {
        method: 'POST',
        body: JSON.stringify({
          orderId,
          cookId: cook._id,
          rating: Number(rating),
          comment
        })
      });
      setReviewSuccess('Review submitted successfully!');
      setComment('');
      setOrderId('');
      loadReviews();
    } catch (err) {
      setReviewError(err.message || 'Failed to submit review');
    }
  };

  if (loading) return (
    <div className="flex justify-center items-center min-h-screen bg-gray-50">
      <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-orange-600"></div>
    </div>
  );
  if (error) return <div className="text-center py-20 text-red-500 font-bold text-xl">{error}</div>;

  const avgRating = reviews.length > 0 
    ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
    : 'New';

  return (
    <div className="min-h-screen bg-gray-50 pb-12 relative">
      {toastMsg.text && (
        <div className={`fixed top-20 left-1/2 transform -translate-x-1/2 z-50 text-white px-6 py-3 rounded-lg shadow-xl font-bold transition-all ${toastMsg.type === 'error' ? 'bg-red-600' : 'bg-green-600'}`}>
          {toastMsg.text}
        </div>
      )}
      {/* Banner */}
      <div className="bg-gradient-to-r from-gray-900 to-gray-800 pb-24 pt-16 relative overflow-hidden">
        {cook.image_url ? (
          <img src={`http://localhost:5000${cook.image_url}`} alt="Cover" className="absolute inset-0 w-full h-full object-cover opacity-30 mix-blend-overlay" />
        ) : (
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/food.png')] opacity-5"></div>
        )}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end">
            <div>
              <div className="flex items-center gap-4 mb-2">
                <div className="w-16 h-16 bg-orange-500 rounded-full flex items-center justify-center text-white text-3xl font-bold shadow-lg">
                  {cook.business_name.charAt(0)}
                </div>
                <h1 className="text-4xl md:text-5xl font-extrabold text-white tracking-tight">{cook.business_name}</h1>
              </div>
              <p className="text-gray-300 mt-4 max-w-2xl text-lg">{cook.description}</p>
              
              <div className="flex flex-wrap gap-3 mt-6">
                <span className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 text-gray-300 px-4 py-2 rounded-full text-sm flex items-center">
                  <span className="mr-2">📍</span> {cook.service_areas?.join(', ')}
                </span>
                <span className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 text-gray-300 px-4 py-2 rounded-full text-sm flex items-center">
                  <span className="mr-2">⏰</span> {cook.delivery_timings}
                </span>
              </div>
            </div>
            
            <div className="mt-8 md:mt-0 bg-white/10 backdrop-blur-md border border-white/20 p-4 rounded-2xl flex items-center shadow-2xl">
              <span className="text-4xl text-yellow-400 mr-3">★</span>
              <div>
                <div className="text-3xl font-black text-white leading-none">{avgRating}</div>
                <div className="text-sm text-gray-300 mt-1">{reviews.length} Review{reviews.length !== 1 && 's'}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-20">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Menu Section */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
                <span className="bg-orange-100 text-orange-600 p-2 rounded-lg mr-3">🍽️</span> 
                Menu Offerings
              </h2>
              
              {menuItems.length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
                  <p className="text-gray-500">This cook has not uploaded any menu items yet.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {menuItems.map(item => (
                    <div key={item._id} className="border border-gray-100 rounded-xl overflow-hidden hover:shadow-md transition-shadow group relative flex flex-col bg-gray-50/50">
                      {item.image_url ? (
                        <div className="h-32 w-full bg-gray-200">
                          <img src={`http://localhost:5000${item.image_url}`} alt={item.dish_name} className="w-full h-full object-cover" />
                        </div>
                      ) : (
                        <div className="h-32 w-full bg-orange-100 flex items-center justify-center text-3xl">🍽️</div>
                      )}
                      <div className="p-5 flex-1 flex flex-col">
                        <div className="flex justify-between items-start mb-3">
                          <h4 className="text-lg font-bold text-gray-900 group-hover:text-orange-600 transition-colors pr-4">{item.dish_name}</h4>
                          <span className={`flex-shrink-0 px-2 py-1 text-xs font-bold rounded-md ${item.meal_type === 'Veg' ? 'bg-green-100 text-green-700 border border-green-200' : item.meal_type === 'Vegan' ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' : 'bg-red-100 text-red-700 border border-red-200'}`}>
                            {item.meal_type}
                          </span>
                        </div>
                        <p className="text-sm text-gray-500 mb-4 bg-white inline-block px-2 py-1 rounded border border-gray-200 self-start">{item.cuisine}</p>
                        <div className="flex items-end justify-between mt-auto">
                          <p className="text-2xl font-black text-orange-600">${item.price}</p>
                          <button 
                            onClick={() => addToCart(item, cook._id)}
                            className="bg-orange-100 hover:bg-orange-200 text-orange-700 font-bold px-4 py-2 rounded-lg text-sm transition-colors"
                          >
                            + Add
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Reviews Section */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
                <span className="bg-orange-100 text-orange-600 p-2 rounded-lg mr-3">💬</span> 
                Customer Reviews
              </h2>
              
              {user && user.role === 'Customer' && (
                <form onSubmit={handleReviewSubmit} className="bg-orange-50/50 p-6 rounded-xl mb-8 border border-orange-100">
                  <h4 className="font-bold text-gray-900 mb-4 flex items-center">Leave your feedback</h4>
                  {reviewError && <div className="bg-red-50 text-red-700 px-4 py-3 rounded-lg text-sm mb-4 border border-red-200">{reviewError}</div>}
                  {reviewSuccess && <div className="bg-green-50 text-green-700 px-4 py-3 rounded-lg text-sm mb-4 border border-green-200">{reviewSuccess}</div>}
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-4">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Order ID</label>
                      <input type="text" required value={orderId} onChange={(e) => setOrderId(e.target.value)} placeholder="Paste from Dashboard" className="block w-full px-4 py-3 bg-white border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Rating</label>
                      <select required value={rating} onChange={(e) => setRating(e.target.value)} className="block w-full px-4 py-3 bg-white border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm">
                        <option value="5">5 - Excellent 🌟</option>
                        <option value="4">4 - Very Good ⭐</option>
                        <option value="3">3 - Average 😐</option>
                        <option value="2">2 - Poor 👎</option>
                        <option value="1">1 - Terrible 🤮</option>
                      </select>
                    </div>
                  </div>
                  <div className="mb-6">
                    <label className="block text-sm font-bold text-gray-700 mb-2">Your Comment</label>
                    <textarea required value={comment} onChange={(e) => setComment(e.target.value)} rows="3" placeholder="Tell us how the food was!" className="block w-full px-4 py-3 bg-white border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"></textarea>
                  </div>
                  <button type="submit" className="w-full sm:w-auto bg-orange-600 text-white font-bold px-8 py-3 rounded-lg hover:bg-orange-700 shadow-md transition-colors">Post Review</button>
                </form>
              )}

              {reviews.length === 0 ? (
                <div className="text-center py-8 text-gray-500">No reviews yet. Be the first to try!</div>
              ) : (
                <div className="space-y-6">
                  {reviews.map(review => (
                    <div key={review._id} className="flex gap-4 p-5 rounded-xl border border-gray-100 hover:bg-gray-50 transition-colors">
                      <div className="w-12 h-12 bg-gradient-to-br from-gray-200 to-gray-300 rounded-full flex items-center justify-center text-gray-600 font-bold flex-shrink-0">
                        {(review.customer?.name || 'A').charAt(0)}
                      </div>
                      <div className="flex-grow">
                        <div className="flex items-center justify-between mb-1">
                          <h5 className="font-bold text-gray-900">{review.customer?.name || 'Anonymous'}</h5>
                          <span className="text-xs text-gray-400 font-medium">{new Date(review.createdAt).toLocaleDateString(undefined, {month: 'short', day: 'numeric', year: 'numeric'})}</span>
                        </div>
                        <div className="flex items-center mb-2">
                          <span className="text-yellow-400 text-sm tracking-widest">
                            {'★'.repeat(review.rating)}{'☆'.repeat(5-review.rating)}
                          </span>
                        </div>
                        <p className="text-gray-600 text-sm leading-relaxed">{review.comment}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Sticky Subscribe Panel & Cart */}
          <div className="lg:col-span-1 space-y-6">
            
            {/* Cart Panel */}
            {cookId === cook._id && cartCount > 0 && (
              <div className="bg-white p-6 rounded-2xl shadow-xl border border-orange-200 sticky top-24 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-orange-400 to-orange-600"></div>
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-bold text-gray-900 flex items-center">
                    <span className="mr-2">🛒</span> Your Order
                  </h3>
                  <span className="bg-orange-100 text-orange-800 text-xs font-bold px-2 py-1 rounded-full">{cartCount} items</span>
                </div>
                
                <div className="space-y-4 mb-6 max-h-[300px] overflow-y-auto pr-2">
                  {cartItems.map(item => (
                    <div key={item.menuItem} className="flex justify-between items-center border-b border-gray-50 pb-3">
                      <div className="flex-1">
                        <p className="text-sm font-bold text-gray-900 line-clamp-1">{item.dish_name}</p>
                        <p className="text-xs text-gray-500">${item.price}</p>
                      </div>
                      <div className="flex items-center bg-gray-50 rounded-lg ml-2">
                        <button onClick={() => updateQuantity(item.menuItem, item.quantity - 1)} className="px-2 py-1 text-gray-600 hover:text-orange-600 font-bold">-</button>
                        <span className="px-2 text-sm font-bold">{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.menuItem, item.quantity + 1)} className="px-2 py-1 text-gray-600 hover:text-orange-600 font-bold">+</button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mb-6">
                  <label className="block text-xs font-bold text-gray-700 mb-2">Special Instructions</label>
                  <textarea 
                    rows="2" 
                    value={orderInstructions}
                    onChange={(e) => setOrderInstructions(e.target.value)}
                    placeholder="e.g. Please make it less spicy" 
                    className="w-full text-sm p-3 border border-gray-200 rounded-lg focus:ring-orange-500 focus:border-orange-500 bg-gray-50"
                  />
                </div>

                <div className="border-t border-gray-100 pt-4 mb-6">
                  <div className="flex justify-between items-center text-lg font-black text-gray-900">
                    <span>Total</span>
                    <span className="text-orange-600">${cartTotal.toFixed(2)}</span>
                  </div>
                </div>

                <button 
                  onClick={handleCartCheckout}
                  className="w-full bg-orange-600 text-white font-bold py-3 rounded-xl hover:bg-orange-700 shadow-lg transition-colors flex justify-center items-center"
                >
                  Checkout <span className="ml-2">→</span>
                </button>
              </div>
            )}

            <div className={`bg-white p-6 rounded-2xl shadow-xl border border-gray-100 ${cookId !== cook._id || cartCount === 0 ? 'sticky top-24' : ''}`}>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Choose your Plan</h3>
              <p className="text-sm text-gray-500 mb-6 pb-6 border-b border-gray-100">Subscribe for regular deliveries or try a single meal.</p>
              
              <div className="space-y-4">
                <button 
                  onClick={() => handleSubscribe('Daily', cook.subscription_plans?.daily_price || 15)}
                  className="w-full flex items-center justify-between p-4 rounded-xl border-2 border-gray-100 hover:border-orange-500 hover:bg-orange-50/50 transition-all group text-left"
                >
                  <div>
                    <p className="font-bold text-gray-900 group-hover:text-orange-700">Daily Trial</p>
                    <p className="text-xs text-gray-500 mt-1">1 meal/day</p>
                  </div>
                  <div className="text-right">
                    <span className="block font-black text-xl text-gray-900 group-hover:text-orange-600">${cook.subscription_plans?.daily_price || 15}</span>
                  </div>
                </button>

                <button 
                  onClick={() => handleSubscribe('Weekly', cook.subscription_plans?.weekly_price || 90)}
                  className="w-full flex items-center justify-between p-4 rounded-xl border-2 border-orange-200 bg-orange-50 hover:border-orange-500 hover:bg-orange-100 transition-all group text-left relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 bg-orange-500 text-white text-[10px] font-bold px-2 py-1 rounded-bl-lg">POPULAR</div>
                  <div>
                    <p className="font-bold text-gray-900 group-hover:text-orange-700">Weekly Plan</p>
                    <p className="text-xs text-gray-500 mt-1">7 meals/week</p>
                  </div>
                  <div className="text-right mt-2">
                    <span className="block font-black text-xl text-orange-600">${cook.subscription_plans?.weekly_price || 90}</span>
                  </div>
                </button>

                <button 
                  onClick={() => handleSubscribe('Monthly', cook.subscription_plans?.monthly_price || 350)}
                  className="w-full flex items-center justify-between p-4 rounded-xl border-2 border-gray-100 hover:border-orange-500 hover:bg-orange-50/50 transition-all group text-left"
                >
                  <div>
                    <p className="font-bold text-gray-900 group-hover:text-orange-700">Monthly Plan</p>
                    <p className="text-xs text-gray-500 mt-1">30 meals/month</p>
                  </div>
                  <div className="text-right">
                    <span className="block font-black text-xl text-gray-900 group-hover:text-orange-600">${cook.subscription_plans?.monthly_price || 350}</span>
                  </div>
                </button>
              </div>

              <div className="mt-6 pt-6 border-t border-gray-100">
                <p className="text-xs text-center text-gray-400 flex items-center justify-center">
                  <span className="mr-1">🔒</span> Secure payments powered by Stripe
                </p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
