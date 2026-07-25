'use client';
import { useState, useEffect } from 'react';
import { fetchApi, getUser, setUser as updateLocalUser } from '@/lib/api';
import Link from 'next/link';

export default function CustomerDashboard() {
  const [activeTab, setActiveTab] = useState('subscriptions');
  const [orders, setOrders] = useState([]);
  const [recommendedCooks, setRecommendedCooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [toastMsg, setToastMsg] = useState({ text: '', type: 'success' });
  
  // Profile Form State
  const [profileData, setProfileData] = useState({ name: '', phone: '', address: '' });

  const showToast = (text, type = 'success') => {
    setToastMsg({ text, type });
    setTimeout(() => setToastMsg({ text: '', type: 'success' }), 3000);
  };

  useEffect(() => {
    const currentUser = getUser();
    setUser(currentUser);
    if (currentUser) {
      setProfileData({
        name: currentUser.name || '',
        phone: currentUser.phone || '',
        address: currentUser.address || ''
      });
    }
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [ordersData, cooksData] = await Promise.all([
        fetchApi('/orders/myorders'),
        fetchApi('/profiles/cooks')
      ]);
      setOrders(ordersData);
      
      // Shuffle and pick 3 cooks for recommendations
      const shuffledCooks = cooksData.sort(() => 0.5 - Math.random()).slice(0, 3);
      setRecommendedCooks(shuffledCooks);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    try {
      const updated = await fetchApi('/auth/profile', {
        method: 'PUT',
        body: JSON.stringify(profileData)
      });
      setUser(updated);
      updateLocalUser(updated); // Update local storage
      showToast('Profile updated successfully!', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to update profile', 'error');
    }
  };

  const activeSubscriptions = orders.filter(o => ['Accepted', 'Pending'].includes(o.status) && o.plan_type !== 'One-time');
  const pastOrders = orders.filter(o => o.status === 'Completed' || o.status === 'Cancelled' || o.plan_type === 'One-time');

  // Calculate Stats
  const totalMealsOrdered = orders.length;
  const totalSpent = orders.reduce((acc, order) => acc + (order.status !== 'Cancelled' ? order.total_price : 0), 0);
  const activePlanCount = activeSubscriptions.length;

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Accepted':
        return <span className="px-3 py-1 inline-flex text-xs font-bold rounded-md bg-green-100 text-green-800">ACTIVE</span>;
      case 'Pending':
        return <span className="px-3 py-1 inline-flex text-xs font-bold rounded-md bg-yellow-100 text-yellow-800">PENDING</span>;
      case 'Cancelled':
        return <span className="px-3 py-1 inline-flex text-xs font-bold rounded-md bg-red-100 text-red-800">CANCELLED</span>;
      default:
        return <span className="px-3 py-1 inline-flex text-xs font-bold rounded-md bg-gray-100 text-gray-800">{status.toUpperCase()}</span>;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-12 relative">
      {toastMsg.text && (
        <div className={`fixed top-20 left-1/2 transform -translate-x-1/2 z-50 text-white px-6 py-3 rounded-lg shadow-xl font-bold transition-all ${toastMsg.type === 'error' ? 'bg-red-600' : 'bg-green-600'}`}>
          {toastMsg.text}
        </div>
      )}
      
      {/* Premium Hero Banner */}
      <div className="bg-gradient-to-r from-orange-600 via-orange-500 to-yellow-500 pb-32 pt-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/food.png')] opacity-10"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 flex items-center">
          <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center text-4xl font-bold text-orange-600 shadow-xl mr-6 border-4 border-orange-200">
            {user?.name?.charAt(0) || '👤'}
          </div>
          <div>
            <h1 className="text-4xl md:text-5xl font-extrabold text-white tracking-tight drop-shadow-md">
              Welcome back, {user?.name?.split(' ')[0] || 'Customer'}!
            </h1>
            <p className="mt-2 text-lg text-orange-50 font-medium">
              Manage your daily meals, track subscriptions, and explore new home cooks.
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-20 relative z-20">
        
        {/* Quick Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 flex items-center transform hover:-translate-y-1 transition-transform duration-300">
            <div className="w-14 h-14 bg-orange-100 rounded-xl flex items-center justify-center text-orange-600 text-2xl mr-4">📅</div>
            <div>
              <p className="text-sm font-bold text-gray-500 uppercase tracking-wide">Active Plans</p>
              <p className="text-3xl font-black text-gray-900">{activePlanCount}</p>
            </div>
          </div>
          <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 flex items-center transform hover:-translate-y-1 transition-transform duration-300">
            <div className="w-14 h-14 bg-green-100 rounded-xl flex items-center justify-center text-green-600 text-2xl mr-4">🍽️</div>
            <div>
              <p className="text-sm font-bold text-gray-500 uppercase tracking-wide">Total Meals Ordered</p>
              <p className="text-3xl font-black text-gray-900">{totalMealsOrdered}</p>
            </div>
          </div>
          <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 flex items-center transform hover:-translate-y-1 transition-transform duration-300">
            <div className="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600 text-2xl mr-4">💰</div>
            <div>
              <p className="text-sm font-bold text-gray-500 uppercase tracking-wide">Total Spent</p>
              <p className="text-3xl font-black text-gray-900">${totalSpent}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
          
          {/* Tab Navigation */}
          <div className="border-b border-gray-200 bg-gray-50/80">
            <nav className="flex overflow-x-auto hide-scrollbar">
              <button
                onClick={() => setActiveTab('subscriptions')}
                className={`${activeTab === 'subscriptions' ? 'border-orange-500 text-orange-600 bg-white shadow-sm' : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-100'} flex-1 py-5 px-6 text-center border-b-2 font-bold text-sm sm:text-base transition-all whitespace-nowrap`}
              >
                Active Subscriptions <span className="ml-2 bg-gray-100 text-gray-600 py-0.5 px-2 rounded-full text-xs">{activeSubscriptions.length}</span>
              </button>
              <button
                onClick={() => setActiveTab('orders')}
                className={`${activeTab === 'orders' ? 'border-orange-500 text-orange-600 bg-white shadow-sm' : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-100'} flex-1 py-5 px-6 text-center border-b-2 font-bold text-sm sm:text-base transition-all whitespace-nowrap`}
              >
                Past Orders <span className="ml-2 bg-gray-100 text-gray-600 py-0.5 px-2 rounded-full text-xs">{pastOrders.length}</span>
              </button>
              <button
                onClick={() => setActiveTab('profile')}
                className={`${activeTab === 'profile' ? 'border-orange-500 text-orange-600 bg-white shadow-sm' : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-100'} flex-1 py-5 px-6 text-center border-b-2 font-bold text-sm sm:text-base transition-all whitespace-nowrap`}
              >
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
                
                {/* SUBSCRIPTIONS TAB */}
                {activeTab === 'subscriptions' && (
                  <div>
                    <div className="flex justify-between items-center mb-8">
                      <h3 className="text-2xl font-bold text-gray-900">Your Current Meal Plans</h3>
                      <Link href="/menu" className="bg-orange-50 text-orange-600 px-4 py-2 rounded-lg hover:bg-orange-100 font-bold text-sm flex items-center transition-colors">
                        Find More Food <span className="ml-2">→</span>
                      </Link>
                    </div>

                    {activeSubscriptions.length === 0 ? (
                      <div className="text-center py-16 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200 mb-12">
                        <div className="mx-auto h-24 w-24 bg-orange-100 rounded-full flex items-center justify-center mb-4">
                          <span className="text-4xl">🍽️</span>
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 mb-2">No Active Subscriptions</h3>
                        <p className="text-gray-500 mb-6 max-w-md mx-auto">You aren't currently subscribed to any meal plans. Discover authentic home-cooked meals near you!</p>
                        <Link href="/menu" className="inline-flex items-center px-8 py-3 font-bold rounded-xl shadow-md text-white bg-orange-600 hover:bg-orange-700 transition-all hover:-translate-y-0.5">
                          Browse Local Cooks
                        </Link>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-12">
                        {activeSubscriptions.map(sub => (
                          <div key={sub._id} className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm hover:shadow-xl transition-shadow relative overflow-hidden flex flex-col justify-between">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-orange-50 to-transparent rounded-bl-full -z-10"></div>
                            
                            <div>
                              <div className="flex justify-between items-start mb-4">
                                <div className="flex items-center">
                                  <div className="w-12 h-12 bg-orange-500 text-white rounded-full flex items-center justify-center font-bold text-xl mr-3 shadow-md">
                                    {sub.cook?.business_name?.charAt(0) || 'C'}
                                  </div>
                                  <div>
                                    <h4 className="text-lg font-bold text-gray-900 leading-tight">{sub.cook?.business_name || 'Cook Unavailable'}</h4>
                                    <p className="text-xs text-gray-500 font-medium">Order ID: {sub._id.substring(0, 8).toUpperCase()}</p>
                                  </div>
                                </div>
                                {getStatusBadge(sub.status)}
                              </div>
                              
                              <div className="bg-gray-50 rounded-xl p-4 mb-6 border border-gray-100">
                                <div className="flex justify-between items-center mb-3">
                                  <div>
                                    <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">Plan Type</p>
                                    <p className="font-black text-gray-900">{sub.plan_type} Plan</p>
                                  </div>
                                  <div className="text-right">
                                    <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">Total Cost</p>
                                    <p className="font-black text-orange-600 text-xl">${sub.total_price}</p>
                                  </div>
                                </div>
                                <div className="border-t border-gray-200 pt-3 flex items-center text-sm">
                                  <span className="mr-2">🚚</span>
                                  <span className="text-gray-600 font-medium">Next Delivery: <strong className="text-gray-900">Today, Lunch Time</strong></span>
                                </div>
                              </div>
                            </div>

                            <div className="flex gap-3 mt-auto">
                              <Link href={`/cook/${sub.cook?._id}`} className="flex-1 bg-white border-2 border-gray-200 text-gray-700 text-center py-2.5 rounded-xl font-bold text-sm hover:border-gray-300 hover:bg-gray-50 transition-all">
                                View Cook Menu
                              </Link>
                              <button className="flex-1 bg-red-50 text-red-700 text-center py-2.5 rounded-xl font-bold text-sm hover:bg-red-100 transition-colors" onClick={() => showToast('Cancellation request sent to cook.', 'success')}>
                                Cancel Plan
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Recommended Cooks Carousel */}
                    {recommendedCooks.length > 0 && (
                      <div className="mt-12 pt-10 border-t border-gray-100">
                        <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
                          <span className="bg-yellow-100 p-2 rounded-lg mr-3 text-yellow-600">⭐</span>
                          Recommended for you
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                          {recommendedCooks.map(cook => (
                            <Link href={`/cook/${cook._id}`} key={cook._id} className="block bg-white border border-gray-100 rounded-2xl p-5 hover:shadow-xl hover:-translate-y-1 transition-all group">
                              <div className="flex items-center mb-4">
                                <div className="w-10 h-10 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center font-bold text-lg mr-3 group-hover:bg-orange-600 group-hover:text-white transition-colors">
                                  {cook.business_name.charAt(0)}
                                </div>
                                <h4 className="font-bold text-gray-900 group-hover:text-orange-600 transition-colors">{cook.business_name}</h4>
                              </div>
                              <p className="text-sm text-gray-500 line-clamp-2 mb-4">{cook.description}</p>
                              <div className="text-xs font-bold text-orange-600 bg-orange-50 inline-block px-3 py-1 rounded-full">
                                {cook.service_areas?.[0] || 'Local Area'}
                              </div>
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* ORDERS TAB */}
                {activeTab === 'orders' && (
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-6">Past Order History</h3>
                    
                    {pastOrders.length === 0 ? (
                      <div className="text-center py-16 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
                        <p className="text-gray-500 font-medium">You don't have any past orders yet.</p>
                      </div>
                    ) : (
                      <div className="overflow-hidden bg-white shadow-sm ring-1 ring-black ring-opacity-5 rounded-xl border border-gray-100">
                        <table className="min-w-full divide-y divide-gray-200">
                          <thead className="bg-gray-50">
                            <tr>
                              <th scope="col" className="py-4 pl-6 pr-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Cook/Business</th>
                              <th scope="col" className="px-3 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Plan</th>
                              <th scope="col" className="px-3 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Amount</th>
                              <th scope="col" className="px-3 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                              <th scope="col" className="relative py-4 pl-3 pr-6">
                                <span className="sr-only">Action</span>
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-100 bg-white">
                            {pastOrders.map((order) => (
                              <tr key={order._id} className="hover:bg-gray-50 transition-colors">
                                <td className="whitespace-nowrap py-4 pl-6 pr-3 text-sm font-bold text-gray-900">
                                  {order.cook?.business_name || 'Unknown Cook'}
                                </td>
                                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500 font-medium">{order.plan_type}</td>
                                <td className="whitespace-nowrap px-3 py-4 text-sm font-black text-gray-900">${order.total_price}</td>
                                <td className="whitespace-nowrap px-3 py-4">
                                  {getStatusBadge(order.status)}
                                </td>
                                <td className="relative whitespace-nowrap py-4 pl-3 pr-6 text-right text-sm font-medium">
                                  <Link href={`/cook/${order.cook?._id}`} className="inline-flex items-center px-4 py-2 border-2 border-orange-100 text-orange-600 rounded-lg hover:bg-orange-50 font-bold transition-colors">
                                    Order Again
                                  </Link>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}

                {/* PROFILE SETTINGS TAB */}
                {activeTab === 'profile' && (
                  <div className="max-w-2xl">
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">Profile Settings</h3>
                    <p className="text-gray-500 mb-8">Update your delivery address and contact information.</p>
                    
                    <form onSubmit={handleProfileUpdate} className="bg-white border border-gray-100 rounded-2xl p-6 md:p-8 shadow-sm">
                      <div className="space-y-6">
                        <div>
                          <label className="block text-sm font-bold text-gray-700 mb-2">Full Name</label>
                          <input 
                            type="text" 
                            required 
                            value={profileData.name} 
                            onChange={e => setProfileData({...profileData, name: e.target.value})} 
                            className="block w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-xl shadow-sm focus:ring-orange-500 focus:border-orange-500 font-medium"
                          />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">Phone Number</label>
                            <input 
                              type="text" 
                              required 
                              value={profileData.phone} 
                              onChange={e => setProfileData({...profileData, phone: e.target.value})} 
                              className="block w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-xl shadow-sm focus:ring-orange-500 focus:border-orange-500 font-medium"
                              placeholder="e.g. 555-0198"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">Delivery Address</label>
                            <input 
                              type="text" 
                              required 
                              value={profileData.address} 
                              onChange={e => setProfileData({...profileData, address: e.target.value})} 
                              className="block w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-xl shadow-sm focus:ring-orange-500 focus:border-orange-500 font-medium"
                              placeholder="e.g. 123 Main St, Apt 4B"
                            />
                          </div>
                        </div>
                      </div>
                      
                      <div className="mt-8 pt-6 border-t border-gray-100">
                        <button type="submit" className="w-full md:w-auto bg-orange-600 text-white font-bold px-8 py-3 rounded-xl hover:bg-orange-700 shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-0.5">
                          Save Profile Changes
                        </button>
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
