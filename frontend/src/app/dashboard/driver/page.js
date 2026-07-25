'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { fetchApi, getUser } from '@/lib/api';

export default function DriverDashboard() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [availableOrders, setAvailableOrders] = useState([]);
  const [myDeliveries, setMyDeliveries] = useState([]);
  const [history, setHistory] = useState([]);
  const [profile, setProfile] = useState({ vehicle_type: 'Scooter', service_areas: [], is_active: true });
  
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('available');
  const [newArea, setNewArea] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    const currentUser = getUser();
    if (!currentUser) {
      router.push('/login');
    } else if (currentUser.role !== 'Driver') {
      router.push(`/dashboard/${currentUser.role.toLowerCase()}`);
    } else {
      setUser(currentUser);
      loadDashboardData();
    }
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [available, my, hist, prof] = await Promise.all([
        fetchApi('/driver/available'),
        fetchApi('/driver/my-deliveries'),
        fetchApi('/driver/history'),
        fetchApi('/driver/profile')
      ]);
      setAvailableOrders(available);
      setMyDeliveries(my);
      setHistory(hist);
      if (prof) setProfile(prof);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleClaimOrder = async (orderId) => {
    try {
      await fetchApi(`/driver/orders/${orderId}/claim`, { method: 'PUT' });
      loadDashboardData();
      setActiveTab('deliveries');
    } catch (err) {
      alert(err.message || 'Failed to claim order');
    }
  };

  const handleDeliverOrder = async (orderId) => {
    try {
      await fetchApi(`/driver/orders/${orderId}/deliver`, { method: 'PUT' });
      loadDashboardData();
      setActiveTab('history');
    } catch (err) {
      alert(err.message || 'Failed to update delivery status');
    }
  };

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const saveProfile = async () => {
    try {
      setSavingProfile(true);
      const updated = await fetchApi('/driver/profile', {
        method: 'PUT',
        body: JSON.stringify(profile)
      });
      setProfile(updated);
      showToast('Profile saved successfully!');
    } catch (err) {
      alert(err.message || 'Failed to save profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const addServiceArea = () => {
    if (newArea.trim() && !profile.service_areas.includes(newArea.trim())) {
      setProfile({ ...profile, service_areas: [...profile.service_areas, newArea.trim()] });
      setNewArea('');
    }
  };

  const removeServiceArea = (area) => {
    setProfile({ ...profile, service_areas: profile.service_areas.filter(a => a !== area) });
  };

  if (loading) return (
    <div className="flex justify-center items-center min-h-[60vh]">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-orange-500"></div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative">
      {toast && (
        <div className="fixed top-24 left-1/2 transform -translate-x-1/2 z-50 bg-gray-900 text-white px-6 py-3 rounded-lg shadow-xl font-bold animate-fade-in-up">
          {toast}
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        
        {/* Header */}
        <div className="bg-orange-600 px-8 py-10 text-white relative overflow-hidden">
          <div className="relative z-10 flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-black mb-2">Driver Dashboard</h1>
              <p className="text-orange-100 text-lg">Welcome back, {user?.name}</p>
            </div>
            <div className="hidden sm:block text-right">
              <span className={`inline-block px-3 py-1 rounded-full text-sm font-bold ${profile.is_active ? 'bg-green-500 text-white' : 'bg-gray-500 text-white'}`}>
                {profile.is_active ? 'Online & Active' : 'Offline'}
              </span>
            </div>
          </div>
          <div className="absolute -bottom-10 -right-10 text-9xl opacity-20 transform -rotate-12">🛵</div>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap border-b border-gray-200">
          <button 
            onClick={() => setActiveTab('available')}
            className={`flex-1 py-4 px-2 text-center font-bold text-sm transition-colors ${activeTab === 'available' ? 'text-orange-600 border-b-2 border-orange-600 bg-orange-50/50' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}
          >
            Available ({availableOrders.length})
          </button>
          <button 
            onClick={() => setActiveTab('deliveries')}
            className={`flex-1 py-4 px-2 text-center font-bold text-sm transition-colors ${activeTab === 'deliveries' ? 'text-orange-600 border-b-2 border-orange-600 bg-orange-50/50' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}
          >
            Active ({myDeliveries.filter(d => d.status === 'Out for Delivery').length})
          </button>
          <button 
            onClick={() => setActiveTab('history')}
            className={`flex-1 py-4 px-2 text-center font-bold text-sm transition-colors ${activeTab === 'history' ? 'text-orange-600 border-b-2 border-orange-600 bg-orange-50/50' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}
          >
            History
          </button>
          <button 
            onClick={() => setActiveTab('settings')}
            className={`flex-1 py-4 px-2 text-center font-bold text-sm transition-colors ${activeTab === 'settings' ? 'text-orange-600 border-b-2 border-orange-600 bg-orange-50/50' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}
          >
            Settings
          </button>
        </div>

        {/* Content */}
        <div className="p-8">
          
          {activeTab === 'available' && (
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-6">Orders Ready for Pickup</h2>
              {!profile.is_active ? (
                 <div className="text-center py-12 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                  <p className="text-gray-500 font-medium text-lg">You are currently marked as Offline.</p>
                  <p className="text-gray-400 mt-2">Go to Settings to go Online and start receiving orders.</p>
                 </div>
              ) : availableOrders.length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                  <p className="text-gray-500">No orders are currently available for pickup in your area.</p>
                </div>
              ) : (
                <div className="grid gap-6 md:grid-cols-2">
                  {availableOrders.map(order => (
                    <div key={order._id} className="border border-gray-200 rounded-xl p-6 bg-white shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
                      <div className="absolute top-0 right-0 bg-green-500 text-white text-xs font-bold px-3 py-1 rounded-bl-lg">READY</div>
                      <div className="flex justify-between items-start mb-4 mt-2">
                        <div>
                          <h3 className="font-bold text-gray-900 text-2xl">${order.total_price}</h3>
                        </div>
                        <button 
                          onClick={() => handleClaimOrder(order._id)}
                          className="bg-orange-600 hover:bg-orange-700 text-white font-bold py-2 px-4 rounded-lg text-sm shadow-sm transition-colors"
                        >
                          Claim Delivery
                        </button>
                      </div>
                      <div className="space-y-4">
                        <div className="flex items-start">
                          <span className="mr-3 text-2xl">👨‍🍳</span>
                          <div>
                            <p className="text-xs text-gray-500 font-bold uppercase">Pickup From</p>
                            <p className="font-bold text-gray-900">{order.cook?.business_name}</p>
                            <p className="text-sm text-gray-600">{order.cook?.address}</p>
                          </div>
                        </div>
                        <div className="flex items-start">
                          <span className="mr-3 text-2xl">📍</span>
                          <div>
                            <p className="text-xs text-gray-500 font-bold uppercase">Deliver To</p>
                            <p className="font-bold text-gray-900">{order.customer?.name}</p>
                            <p className="text-sm text-gray-600">{order.customer?.address}</p>
                            <p className="text-sm text-gray-600">{order.customer?.phone}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'deliveries' && (
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-6">Your Active Deliveries</h2>
              {myDeliveries.filter(d => d.status === 'Out for Delivery').length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                  <p className="text-gray-500">You haven't claimed any active deliveries.</p>
                </div>
              ) : (
                <div className="grid gap-6 md:grid-cols-2">
                  {myDeliveries.filter(d => d.status === 'Out for Delivery').map(order => (
                    <div key={order._id} className="border-2 border-orange-200 bg-orange-50/30 rounded-xl p-6 shadow-sm">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <span className="inline-block px-2 py-1 text-xs font-bold rounded mb-2 bg-blue-100 text-blue-800">
                            {order.status}
                          </span>
                          <h3 className="font-bold text-gray-900 text-2xl">${order.total_price}</h3>
                        </div>
                        <button 
                          onClick={() => handleDeliverOrder(order._id)}
                          className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg text-sm shadow-sm transition-colors"
                        >
                          Mark Delivered
                        </button>
                      </div>
                      <div className="space-y-4">
                        <div className="flex items-start">
                          <span className="mr-3 text-2xl">👨‍🍳</span>
                          <div>
                            <p className="text-xs text-gray-500 font-bold uppercase">Pickup</p>
                            <p className="font-bold text-gray-900">{order.cook?.business_name}</p>
                            <p className="text-sm text-gray-600">{order.cook?.address}</p>
                          </div>
                        </div>
                        <div className="flex items-start">
                          <span className="mr-3 text-2xl">📍</span>
                          <div>
                            <p className="text-xs text-gray-500 font-bold uppercase">Dropoff</p>
                            <p className="font-bold text-gray-900">{order.customer?.name}</p>
                            <p className="text-sm text-gray-600">{order.customer?.address}</p>
                            <p className="text-sm text-gray-600 font-medium">📞 {order.customer?.phone}</p>
                          </div>
                        </div>
                        {order.instructions && (
                          <div className="mt-3 bg-yellow-100 p-4 rounded-lg border border-yellow-200 text-sm">
                            <span className="font-bold text-yellow-900">Delivery Note: </span>
                            <span className="text-yellow-800">{order.instructions}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'history' && (
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-6">Delivery History</h2>
              <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                  <h3 className="text-lg font-bold text-gray-900">Completed Deliveries</h3>
                  <span className="bg-green-100 text-green-800 font-bold px-3 py-1 rounded-full text-sm">{history.length} Total</span>
                </div>
                {history.length === 0 ? (
                   <div className="text-center py-12">
                     <p className="text-gray-500">No completed deliveries yet.</p>
                   </div>
                ) : (
                  <ul className="divide-y divide-gray-100">
                    {history.map(order => (
                      <li key={order._id} className="p-6 hover:bg-gray-50 transition-colors">
                        <div className="flex justify-between items-center">
                          <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center text-xl">
                              ✅
                            </div>
                            <div>
                              <p className="font-bold text-gray-900 text-lg">Delivered to {order.customer?.name}</p>
                              <p className="text-sm text-gray-500">From {order.cook?.business_name}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-gray-900">${order.total_price}</p>
                            <p className="text-xs text-gray-400">{new Date(order.updatedAt).toLocaleDateString()}</p>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="max-w-2xl">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Driver Settings</h2>
              
              <div className="space-y-6">
                <div className="bg-gray-50 p-6 rounded-xl border border-gray-200 flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-gray-900">Active Status</h3>
                    <p className="text-sm text-gray-500">Toggle whether you are currently accepting orders.</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      className="sr-only peer" 
                      checked={profile.is_active} 
                      onChange={(e) => setProfile({...profile, is_active: e.target.checked})}
                    />
                    <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-600"></div>
                  </label>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Vehicle Type</label>
                  <select 
                    value={profile.vehicle_type} 
                    onChange={(e) => setProfile({...profile, vehicle_type: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-orange-500 focus:border-orange-500"
                  >
                    <option value="Bicycle">Bicycle 🚲</option>
                    <option value="Scooter">Scooter 🛵</option>
                    <option value="Car">Car 🚗</option>
                    <option value="Van">Van 🚐</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Service Areas (Cities / Neighborhoods)</label>
                  <p className="text-sm text-gray-500 mb-3">Add the locations where you are currently available to deliver.</p>
                  <div className="flex space-x-2 mb-4">
                    <input 
                      type="text"
                      value={newArea}
                      onChange={(e) => setNewArea(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && addServiceArea()}
                      placeholder="e.g. Downtown"
                      className="flex-grow px-4 py-3 border border-gray-300 rounded-xl focus:ring-orange-500 focus:border-orange-500"
                    />
                    <button 
                      onClick={addServiceArea}
                      className="bg-gray-800 text-white px-6 py-3 rounded-xl font-bold hover:bg-gray-700 transition-colors"
                    >
                      Add
                    </button>
                  </div>
                  
                  <div className="flex flex-wrap gap-2">
                    {profile.service_areas.map((area, idx) => (
                      <span key={idx} className="inline-flex items-center bg-orange-100 text-orange-800 rounded-full px-4 py-2 font-medium text-sm">
                        {area}
                        <button 
                          onClick={() => removeServiceArea(area)}
                          className="ml-2 text-orange-600 hover:text-orange-900 font-bold"
                        >
                          &times;
                        </button>
                      </span>
                    ))}
                    {profile.service_areas.length === 0 && (
                      <p className="text-sm text-gray-400 italic">No service areas added. You might not receive orders.</p>
                    )}
                  </div>
                </div>

                <div className="pt-6 border-t border-gray-200">
                  <button 
                    onClick={saveProfile}
                    disabled={savingProfile}
                    className="w-full bg-orange-600 text-white font-bold py-4 rounded-xl shadow-md hover:bg-orange-700 transition-colors disabled:opacity-75"
                  >
                    {savingProfile ? 'Saving...' : 'Save Settings'}
                  </button>
                </div>
              </div>

            </div>
          )}

        </div>
      </div>
    </div>
  );
}
