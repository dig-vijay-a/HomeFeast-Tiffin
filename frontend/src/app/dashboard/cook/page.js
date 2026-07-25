'use client';
import { useState, useEffect } from 'react';
import { fetchApi, getUser } from '@/lib/api';

export default function CookDashboard() {
  const [activeTab, setActiveTab] = useState('menu');
  const [menuItems, setMenuItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [profile, setProfile] = useState({ business_name: '', description: '', service_areas: '', delivery_timings: '' });
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  
  const [newItem, setNewItem] = useState({ dish_name: '', meal_type: 'Veg', cuisine: '', price: '', image_url: '' });
  const [showAddForm, setShowAddForm] = useState(false);
  
  const [profileImageFile, setProfileImageFile] = useState(null);
  const [itemImageFile, setItemImageFile] = useState(null);

  const uploadImage = async (file) => {
    const formData = new FormData();
    formData.append('image', file);
    try {
      const res = await fetchApi('/upload', {
        method: 'POST',
        body: formData,
      });
      return res.imageUrl;
    } catch (err) {
      console.error(err);
      return null;
    }
  };

  const [toastMsg, setToastMsg] = useState({ text: '', type: 'success' });
  const showToast = (text, type = 'success') => {
    setToastMsg({ text, type });
    setTimeout(() => setToastMsg({ text: '', type: 'success' }), 3000);
  };

  useEffect(() => {
    const syncUser = () => setUser(getUser());
    syncUser();
    window.addEventListener('auth-change', syncUser);
    
    loadData();

    return () => window.removeEventListener('auth-change', syncUser);
  }, [activeTab]);

  const loadData = async () => {
    setLoading(true);
    try {
      const u = getUser();
      if (u) {
        const myProfile = await fetchApi('/profiles/cook/me');
        if (myProfile) {
          setProfile(myProfile);
          
          if (activeTab === 'menu' || activeTab === 'profile') {
            const items = await fetchApi(`/menu/${myProfile._id}`);
            setMenuItems(items);
          } else if (activeTab === 'orders' || activeTab === 'earnings') {
            const fetchedOrders = await fetchApi('/orders/cookorders');
            setOrders(fetchedOrders);
          } else if (activeTab === 'reviews') {
            const fetchedReviews = await fetchApi(`/reviews/cook/${myProfile._id}`);
            setReviews(fetchedReviews);
          }
        }
      }
    } catch (err) {
      console.error('Error loading data', err);
    }
    setLoading(false);
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    try {
      let finalImageUrl = profile.image_url;
      if (profileImageFile) {
        const uploadedUrl = await uploadImage(profileImageFile);
        if (uploadedUrl) finalImageUrl = uploadedUrl;
      }

      await fetchApi('/profiles/cook', {
        method: 'POST',
        body: JSON.stringify({
          ...profile,
          image_url: finalImageUrl,
          service_areas: typeof profile.service_areas === 'string' ? profile.service_areas.split(',') : profile.service_areas
        }),
      });
      loadData();
      showToast('Profile saved successfully!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleAddItem = async (e) => {
    e.preventDefault();
    try {
      let finalImageUrl = newItem.image_url;
      if (itemImageFile) {
        const uploadedUrl = await uploadImage(itemImageFile);
        if (uploadedUrl) finalImageUrl = uploadedUrl;
      }

      const added = await fetchApi('/menu', {
        method: 'POST',
        body: JSON.stringify({ ...newItem, image_url: finalImageUrl, price: Number(newItem.price) }),
      });
      setMenuItems([...menuItems, added]);
      setShowAddForm(false);
      setNewItem({ dish_name: '', meal_type: 'Veg', cuisine: '', price: '', image_url: '' });
      setItemImageFile(null);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleOrderStatus = async (orderId, status) => {
    try {
      await fetchApi(`/orders/${orderId}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status }),
      });
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-12 relative">
      {toastMsg.text && (
        <div className={`fixed top-20 left-1/2 transform -translate-x-1/2 z-50 text-white px-6 py-3 rounded-lg shadow-xl font-bold transition-all ${toastMsg.type === 'error' ? 'bg-red-600' : 'bg-green-600'}`}>
          {toastMsg.text}
        </div>
      )}
      {/* Hero Banner */}
      <div className="bg-gradient-to-r from-gray-900 to-gray-800 pb-24 pt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center">
            <div className="w-16 h-16 bg-orange-500 rounded-full flex items-center justify-center text-white text-3xl font-bold shadow-lg mr-4">
              {profile.business_name ? profile.business_name.charAt(0) : '👨‍🍳'}
            </div>
            <div>
              <h1 className="text-3xl font-extrabold text-white tracking-tight">
                Cook Dashboard
              </h1>
              <p className="mt-1 text-gray-400">
                Manage your menu, fulfill orders, and update your public profile.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12">
        
        {/* Stat Widgets */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 relative z-10">
          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100 flex items-center">
            <div className="bg-orange-100 p-3 rounded-lg text-orange-600 mr-4">🍽️</div>
            <div>
              <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Menu Items</p>
              <p className="text-2xl font-black text-gray-900">{menuItems.length}</p>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100 flex items-center">
            <div className="bg-green-100 p-3 rounded-lg text-green-600 mr-4">📦</div>
            <div>
              <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Total Orders</p>
              <p className="text-2xl font-black text-gray-900">{orders.length}</p>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100 flex items-center">
            <div className="bg-blue-100 p-3 rounded-lg text-blue-600 mr-4">👤</div>
            <div>
              <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Profile Status</p>
              <p className="text-lg font-black text-gray-900">{profile.is_approved ? 'Verified' : 'Pending'}</p>
            </div>
          </div>
        </div>

        {/* Main Content Card */}
        <div className="bg-white rounded-xl shadow-xl overflow-hidden border border-gray-100">
          
          <div className="border-b border-gray-200 bg-gray-50/50">
            <nav className="flex -mb-px overflow-x-auto">
              <button onClick={() => setActiveTab('menu')} className={`${activeTab === 'menu' ? 'border-orange-500 text-orange-600 bg-white' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} whitespace-nowrap py-5 px-6 border-b-2 font-bold text-sm transition-colors`}>
                My Menu
              </button>
              <button onClick={() => setActiveTab('orders')} className={`${activeTab === 'orders' ? 'border-orange-500 text-orange-600 bg-white' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} whitespace-nowrap py-5 px-6 border-b-2 font-bold text-sm transition-colors`}>
                Incoming Orders
              </button>
              <button onClick={() => setActiveTab('earnings')} className={`${activeTab === 'earnings' ? 'border-orange-500 text-orange-600 bg-white' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} whitespace-nowrap py-5 px-6 border-b-2 font-bold text-sm transition-colors`}>
                Earnings
              </button>
              <button onClick={() => setActiveTab('reviews')} className={`${activeTab === 'reviews' ? 'border-orange-500 text-orange-600 bg-white' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} whitespace-nowrap py-5 px-6 border-b-2 font-bold text-sm transition-colors`}>
                Reviews
              </button>
              <button onClick={() => setActiveTab('profile')} className={`${activeTab === 'profile' ? 'border-orange-500 text-orange-600 bg-white' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} whitespace-nowrap py-5 px-6 border-b-2 font-bold text-sm transition-colors`}>
                Profile Settings
              </button>
            </nav>
          </div>

          <div className="p-6 sm:p-10">
            {loading ? (
              <div className="flex justify-center items-center py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600"></div>
              </div>
            ) : (
              <div className="animate-fade-in-up">
                
                {/* MENU TAB */}
                {activeTab === 'menu' && (
                  <div>
                    <div className="flex justify-between items-center mb-8">
                      <h3 className="text-xl font-bold text-gray-900">Manage Menu Items</h3>
                      <button onClick={() => setShowAddForm(!showAddForm)} className="bg-gray-900 text-white px-5 py-2 rounded-lg font-semibold hover:bg-gray-800 transition-colors shadow-sm">
                        {showAddForm ? 'Cancel' : '+ Add New Item'}
                      </button>
                    </div>
                    
                    {showAddForm && (
                      <form onSubmit={handleAddItem} className="bg-orange-50/50 border border-orange-100 p-6 rounded-xl mb-8 shadow-sm">
                        <h4 className="font-bold text-gray-900 mb-4">Create New Dish</h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                          <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1">Dish Name</label>
                            <input required type="text" value={newItem.dish_name} onChange={e => setNewItem({...newItem, dish_name: e.target.value})} className="block w-full px-3 py-2 bg-white border border-gray-300 rounded-lg shadow-sm focus:ring-orange-500 focus:border-orange-500" placeholder="e.g. Pasta" />
                          </div>
                          <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1">Type</label>
                            <select value={newItem.meal_type} onChange={e => setNewItem({...newItem, meal_type: e.target.value})} className="block w-full px-3 py-2 bg-white border border-gray-300 rounded-lg shadow-sm focus:ring-orange-500 focus:border-orange-500">
                              <option>Veg</option><option>Non-Veg</option><option>Vegan</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1">Cuisine</label>
                            <input type="text" required value={newItem.cuisine} onChange={e => setNewItem({...newItem, cuisine: e.target.value})} className="block w-full px-3 py-2 bg-white border border-gray-300 rounded-lg shadow-sm focus:ring-orange-500 focus:border-orange-500" placeholder="e.g. Italian" />
                          </div>
                          <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1">Price ($)</label>
                            <input required type="number" value={newItem.price} onChange={e => setNewItem({...newItem, price: e.target.value})} className="block w-full px-3 py-2 bg-white border border-gray-300 rounded-lg shadow-sm focus:ring-orange-500 focus:border-orange-500" placeholder="0.00" />
                          </div>
                          <div className="sm:col-span-2 lg:col-span-4">
                            <label className="block text-sm font-bold text-gray-700 mb-1">Dish Image</label>
                            <input type="file" accept="image/*" onChange={e => setItemImageFile(e.target.files[0])} className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-orange-50 file:text-orange-700 hover:file:bg-orange-100" />
                          </div>
                        </div>
                        <button type="submit" className="mt-6 bg-orange-600 text-white font-bold px-6 py-2 rounded-lg hover:bg-orange-700 shadow-md">Save Item to Menu</button>
                      </form>
                    )}

                    {menuItems.length === 0 ? (
                      <div className="text-center py-16 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
                        <span className="text-4xl block mb-2">🍳</span>
                        <p className="text-gray-500 font-medium">Your menu is currently empty. Start adding dishes!</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {menuItems.map(item => (
                          <div key={item._id} className="border border-gray-100 rounded-xl overflow-hidden hover:shadow-lg transition-shadow bg-white flex flex-col">
                            {item.image_url ? (
                              <div className="w-full h-40 bg-gray-200">
                                <img src={`http://localhost:5000${item.image_url}`} alt={item.dish_name} className="w-full h-full object-cover" />
                              </div>
                            ) : (
                              <div className="w-full h-40 bg-orange-100 flex items-center justify-center text-4xl">🍽️</div>
                            )}
                            <div className="p-5 flex-1 flex flex-col">
                              <div className="flex justify-between items-start mb-3">
                                <h4 className="text-lg font-bold text-gray-900 pr-2">{item.dish_name}</h4>
                                <span className={`px-2 py-1 text-[10px] uppercase font-bold rounded-md ${item.meal_type === 'Veg' ? 'bg-green-100 text-green-700' : item.meal_type === 'Vegan' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-700'}`}>
                                  {item.meal_type}
                                </span>
                              </div>
                              <p className="text-sm text-gray-500 mb-4 inline-block px-2 py-1 bg-gray-100 rounded self-start">{item.cuisine}</p>
                              <div className="flex items-center justify-between border-t border-gray-100 pt-3 mt-auto">
                                <p className="font-black text-orange-600 text-xl">${item.price}</p>
                                <button className="text-red-500 text-sm font-semibold hover:text-red-700">Delete</button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* ORDERS TAB */}
                {activeTab === 'orders' && (
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-6">Manage Incoming Orders</h3>
                    {orders.length === 0 ? (
                      <div className="text-center py-16 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
                        <span className="text-4xl block mb-2">🧾</span>
                        <p className="text-gray-500 font-medium">No incoming orders yet. Share your profile to get customers!</p>
                      </div>
                    ) : (
                      <div className="overflow-hidden bg-white shadow-sm ring-1 ring-black ring-opacity-5 rounded-xl">
                        <table className="min-w-full divide-y divide-gray-200">
                          <thead className="bg-gray-50">
                            <tr>
                              <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900">Customer</th>
                              <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Total</th>
                              <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Details</th>
                              <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Status</th>
                              <th scope="col" className="relative py-3.5 pl-3 pr-4 sm:pr-6"><span className="sr-only">Actions</span></th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-200 bg-white">
                            {orders.map(order => (
                              <tr key={order._id} className="hover:bg-gray-50 transition-colors">
                                <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900">
                                  {order.customer?.name}
                                </td>
                                <td className="whitespace-nowrap px-3 py-4 text-sm font-bold text-gray-900">${order.total_price}</td>
                                <td className="px-3 py-4 text-sm text-gray-500 max-w-xs">
                                  {order.items && order.items.length > 0 ? (
                                    <div>
                                      {order.items.map((item, idx) => (
                                        <div key={idx} className="text-xs">{item.quantity}x {item.dish_name}</div>
                                      ))}
                                    </div>
                                  ) : (
                                    <span className="text-xs italic text-gray-400">Subscription Only</span>
                                  )}
                                  {order.instructions && (
                                    <div className="mt-1 text-xs text-orange-600 bg-orange-50 p-1 rounded border border-orange-100">
                                      <span className="font-bold">Note:</span> {order.instructions}
                                    </div>
                                  )}
                                </td>
                                <td className="whitespace-nowrap px-3 py-4 text-sm">
                                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                    order.status === 'Accepted' ? 'bg-green-100 text-green-800' : 
                                    order.status === 'Rejected' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'
                                  }`}>
                                    {order.status}
                                  </span>
                                </td>
                                <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
                                  {order.status === 'Pending' && (
                                    <div className="flex justify-end gap-2">
                                      <button onClick={() => handleOrderStatus(order._id, 'Accepted')} className="text-white bg-green-600 hover:bg-green-700 px-3 py-1 rounded shadow-sm transition-colors">Accept</button>
                                      <button onClick={() => handleOrderStatus(order._id, 'Rejected')} className="text-white bg-red-600 hover:bg-red-700 px-3 py-1 rounded shadow-sm transition-colors">Reject</button>
                                    </div>
                                  )}
                                  {order.status === 'Accepted' && (
                                    <div className="flex justify-end gap-2">
                                      <button onClick={() => handleOrderStatus(order._id, 'Ready for Pickup')} className="text-white bg-orange-600 hover:bg-orange-700 px-3 py-1 rounded shadow-sm transition-colors text-xs whitespace-nowrap">Ready for Pickup</button>
                                    </div>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}

                {/* EARNINGS TAB */}
                {activeTab === 'earnings' && (
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-6">Earnings & Analytics</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
                      <div className="bg-green-50 border border-green-200 rounded-xl p-6 text-center shadow-sm">
                        <p className="text-sm font-bold text-green-700 uppercase mb-2">Total Revenue (Completed)</p>
                        <h4 className="text-5xl font-black text-green-800">
                          ${orders.filter(o => o.status === 'Delivered').reduce((sum, o) => sum + o.total_price, 0).toFixed(2)}
                        </h4>
                      </div>
                      <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 text-center shadow-sm">
                        <p className="text-sm font-bold text-blue-700 uppercase mb-2">Completed Orders</p>
                        <h4 className="text-5xl font-black text-blue-800">
                          {orders.filter(o => o.status === 'Delivered').length}
                        </h4>
                      </div>
                    </div>
                  </div>
                )}

                {/* REVIEWS TAB */}
                {activeTab === 'reviews' && (
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-6">Customer Reviews</h3>
                    {reviews.length === 0 ? (
                      <div className="text-center py-16 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
                        <span className="text-4xl block mb-2">⭐</span>
                        <p className="text-gray-500 font-medium">You don't have any reviews yet.</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {reviews.map(review => (
                          <div key={review._id} className="bg-white border border-gray-200 p-6 rounded-xl shadow-sm">
                            <div className="flex justify-between items-start mb-2">
                              <h4 className="font-bold text-gray-900">{review.customer?.name}</h4>
                              <div className="flex text-yellow-400">
                                {[...Array(5)].map((_, i) => (
                                  <span key={i} className={i < review.rating ? 'text-yellow-400' : 'text-gray-300'}>★</span>
                                ))}
                              </div>
                            </div>
                            <p className="text-gray-700">{review.comment}</p>
                            <p className="text-xs text-gray-400 mt-2">{new Date(review.createdAt).toLocaleDateString()}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* PROFILE TAB */}
                {activeTab === 'profile' && (
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-6">Public Profile Settings</h3>
                    <form onSubmit={handleProfileSave} className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm max-w-2xl">
                      <div className="space-y-6">
                        <div>
                          <label className="block text-sm font-bold text-gray-700 mb-2">Cover Image</label>
                          {profile.image_url && (
                            <img src={`http://localhost:5000${profile.image_url}`} alt="Cover" className="h-32 w-full object-cover rounded-lg mb-3 shadow-sm" />
                          )}
                          <input type="file" accept="image/*" onChange={e => setProfileImageFile(e.target.files[0])} className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-gray-100 file:text-gray-700 hover:file:bg-gray-200" />
                        </div>
                        <div>
                          <label className="block text-sm font-bold text-gray-700 mb-1">Business Name</label>
                          <input type="text" value={profile.business_name || ''} onChange={e => setProfile({...profile, business_name: e.target.value})} className="block w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg shadow-sm focus:ring-orange-500 focus:border-orange-500" required />
                        </div>
                        <div>
                          <label className="block text-sm font-bold text-gray-700 mb-1">Description</label>
                          <textarea rows="4" value={profile.description || ''} onChange={e => setProfile({...profile, description: e.target.value})} className="block w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg shadow-sm focus:ring-orange-500 focus:border-orange-500"></textarea>
                        </div>
                        <div>
                          <label className="block text-sm font-bold text-gray-700 mb-1">Service Areas <span className="text-gray-400 font-normal">(comma separated)</span></label>
                          <input type="text" value={profile.service_areas || ''} onChange={e => setProfile({...profile, service_areas: e.target.value})} className="block w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg shadow-sm focus:ring-orange-500 focus:border-orange-500" placeholder="e.g. Downtown, Westside" />
                        </div>
                        <div>
                          <label className="block text-sm font-bold text-gray-700 mb-1">Delivery Timings</label>
                          <input type="text" value={profile.delivery_timings || ''} onChange={e => setProfile({...profile, delivery_timings: e.target.value})} className="block w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg shadow-sm focus:ring-orange-500 focus:border-orange-500" placeholder="e.g. Lunch (12PM - 2PM)" />
                        </div>
                      </div>

                      <div className="mt-8">
                        <h4 className="text-lg font-bold text-gray-900 mb-4 pb-2 border-b border-gray-100">Subscription Pricing</h4>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                          <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1">Daily Trial ($)</label>
                            <input type="number" min="0" value={profile.subscription_plans?.daily_price || 15} onChange={e => setProfile({...profile, subscription_plans: {...profile.subscription_plans, daily_price: Number(e.target.value)}})} className="block w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg shadow-sm focus:ring-orange-500 focus:border-orange-500" />
                          </div>
                          <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1">Weekly Plan ($)</label>
                            <input type="number" min="0" value={profile.subscription_plans?.weekly_price || 90} onChange={e => setProfile({...profile, subscription_plans: {...profile.subscription_plans, weekly_price: Number(e.target.value)}})} className="block w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg shadow-sm focus:ring-orange-500 focus:border-orange-500" />
                          </div>
                          <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1">Monthly Plan ($)</label>
                            <input type="number" min="0" value={profile.subscription_plans?.monthly_price || 350} onChange={e => setProfile({...profile, subscription_plans: {...profile.subscription_plans, monthly_price: Number(e.target.value)}})} className="block w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg shadow-sm focus:ring-orange-500 focus:border-orange-500" />
                          </div>
                        </div>
                      </div>

                      <div className="mt-8 border-t border-gray-100 pt-6">
                        <button type="submit" className="w-full sm:w-auto bg-orange-600 text-white font-bold px-8 py-3 rounded-lg hover:bg-orange-700 shadow-md transition-colors">Save Changes</button>
                      </div>
                    </form>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
