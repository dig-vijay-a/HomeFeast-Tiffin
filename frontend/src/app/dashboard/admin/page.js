'use client';
import { useState, useEffect } from 'react';
import { fetchApi, getUser } from '@/lib/api';

export default function AdminDashboard() {
  const [stats, setStats] = useState({ totalUsers: 0, pendingCooks: 0, activeOrders: 0 });
  const [pendingCooks, setPendingCooks] = useState([]);
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [toastMsg, setToastMsg] = useState({ text: '', type: 'success' });

  const showToast = (text, type = 'success') => {
    setToastMsg({ text, type });
    setTimeout(() => setToastMsg({ text: '', type: 'success' }), 3000);
  };

  useEffect(() => {
    const syncUser = () => {
      const u = getUser();
      if (!u || u.role !== 'Admin') {
        window.location.href = '/login';
      }
    };
    syncUser();
    
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [statsData, cooksData, usersData, ordersData] = await Promise.all([
        fetchApi('/admin/stats'),
        fetchApi('/admin/cooks/pending'),
        fetchApi('/admin/users'),
        fetchApi('/admin/orders')
      ]);
      setStats(statsData);
      setPendingCooks(cooksData);
      setUsers(usersData);
      setOrders(ordersData);
    } catch (err) {
      console.error(err);
      showToast('Failed to load data', 'error');
    }
    setLoading(false);
  };

  const handleApprove = async (cookId) => {
    try {
      await fetchApi(`/admin/cooks/${cookId}/approve`, { method: 'PUT' });
      loadData();
      showToast('Cook Approved successfully!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to remove this user? This action cannot be undone.')) return;
    try {
      await fetchApi(`/admin/users/${userId}`, {
        method: 'DELETE'
      });
      loadData();
      showToast('User removed successfully!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (loading) return (
    <div className="flex justify-center items-center min-h-screen bg-gray-50">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 pb-12 relative">
      {toastMsg.text && (
        <div className={`fixed top-20 left-1/2 transform -translate-x-1/2 z-50 text-white px-6 py-3 rounded-lg shadow-xl font-bold transition-all animate-fade-in-up ${toastMsg.type === 'error' ? 'bg-red-600' : 'bg-green-600'}`}>
          {toastMsg.text}
        </div>
      )}
      
      {/* Admin Hero Header */}
      <div className="bg-gradient-to-r from-blue-900 via-gray-900 to-black pb-24 pt-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex items-center">
            <div className="w-16 h-16 bg-blue-600 rounded-xl flex items-center justify-center text-white text-3xl font-bold shadow-lg mr-4 border border-blue-400">
              🛡️
            </div>
            <div>
              <h1 className="text-3xl font-extrabold text-white tracking-tight">
                Admin Command Center
              </h1>
              <p className="mt-1 text-blue-200">
                Monitor platform metrics, manage users, and track all orders.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12 relative z-20">
        
        <div className="bg-white shadow-xl rounded-xl border border-gray-100 overflow-hidden mb-8">
          <div className="flex border-b border-gray-200 overflow-x-auto">
            <button 
              onClick={() => setActiveTab('overview')}
              className={`px-6 py-4 font-bold text-sm transition-colors whitespace-nowrap ${activeTab === 'overview' ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50/50' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}
            >
              Overview & Stats
            </button>
            <button 
              onClick={() => setActiveTab('approvals')}
              className={`px-6 py-4 font-bold text-sm transition-colors whitespace-nowrap ${activeTab === 'approvals' ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50/50' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}
            >
              Cook Approvals ({pendingCooks.length})
            </button>
            <button 
              onClick={() => setActiveTab('users')}
              className={`px-6 py-4 font-bold text-sm transition-colors whitespace-nowrap ${activeTab === 'users' ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50/50' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}
            >
              User Management ({users.length})
            </button>
            <button 
              onClick={() => setActiveTab('orders')}
              className={`px-6 py-4 font-bold text-sm transition-colors whitespace-nowrap ${activeTab === 'orders' ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50/50' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}
            >
              Platform Orders ({orders.length})
            </button>
          </div>
        </div>

        <div className="animate-fade-in-up">
            
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 flex flex-col justify-between relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-24 h-24 bg-blue-50 rounded-bl-full -z-10 group-hover:scale-110 transition-transform"></div>
                <div className="flex justify-between items-start mb-4">
                  <div className="p-3 bg-blue-100 rounded-lg text-blue-600">👥</div>
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-1">Total Users</p>
                  <h3 className="text-4xl font-black text-gray-900">{stats.totalUsers}</h3>
                </div>
              </div>
              
              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 flex flex-col justify-between relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-24 h-24 bg-orange-50 rounded-bl-full -z-10 group-hover:scale-110 transition-transform"></div>
                <div className="flex justify-between items-start mb-4">
                  <div className="p-3 bg-orange-100 rounded-lg text-orange-600">⏳</div>
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-1">Pending Cooks</p>
                  <h3 className="text-4xl font-black text-orange-600">{stats.pendingCooks}</h3>
                </div>
              </div>
              
              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 flex flex-col justify-between relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-24 h-24 bg-green-50 rounded-bl-full -z-10 group-hover:scale-110 transition-transform"></div>
                <div className="flex justify-between items-start mb-4">
                  <div className="p-3 bg-green-100 rounded-lg text-green-600">📈</div>
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-1">Active Orders</p>
                  <h3 className="text-4xl font-black text-gray-900">{stats.activeOrders}</h3>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'approvals' && (
            <div className="bg-white shadow-xl rounded-xl border border-gray-100 overflow-hidden">
              <div className="px-6 py-5 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center">
                <h3 className="text-xl font-bold text-gray-900">Cook Approval Queue</h3>
              </div>
              
              <div className="p-0">
                {pendingCooks.length === 0 ? (
                  <div className="text-center py-16">
                    <span className="text-4xl block mb-3">✅</span>
                    <h3 className="text-lg font-bold text-gray-900">All caught up!</h3>
                    <p className="text-gray-500">There are no pending cook approvals at this time.</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-white">
                        <tr>
                          <th className="py-4 pl-6 pr-3 text-left text-xs font-bold text-gray-500 uppercase">Business Details</th>
                          <th className="px-3 py-4 text-left text-xs font-bold text-gray-500 uppercase">Applicant Info</th>
                          <th className="px-3 py-4 text-left text-xs font-bold text-gray-500 uppercase">Service Areas</th>
                          <th className="relative py-4 pl-3 pr-6 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-100">
                        {pendingCooks.map(cook => (
                          <tr key={cook._id} className="hover:bg-blue-50/30 transition-colors">
                            <td className="whitespace-nowrap py-4 pl-6 pr-3">
                              <div className="flex items-center">
                                <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 font-bold mr-3">
                                  {cook.business_name.charAt(0)}
                                </div>
                                <div>
                                  <p className="text-sm font-bold text-gray-900">{cook.business_name}</p>
                                  <p className="text-xs text-gray-500">{cook.delivery_timings}</p>
                                </div>
                              </div>
                            </td>
                            <td className="whitespace-nowrap px-3 py-4">
                              <p className="text-sm font-medium text-gray-900">{cook.user?.name}</p>
                              <p className="text-xs text-gray-500">{cook.user?.email}</p>
                            </td>
                            <td className="px-3 py-4 text-sm text-gray-500">
                              <div className="flex flex-wrap gap-1">
                                {cook.service_areas?.map((area, idx) => (
                                  <span key={idx} className="inline-block bg-gray-100 rounded px-2 py-0.5 text-xs">{area}</span>
                                ))}
                              </div>
                            </td>
                            <td className="whitespace-nowrap py-4 pl-3 pr-6 text-right text-sm font-medium">
                              <button 
                                onClick={() => handleApprove(cook._id)} 
                                className="bg-blue-600 text-white font-bold px-4 py-2 rounded-lg hover:bg-blue-700 shadow-sm transition-colors"
                              >
                                Approve Cook
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'users' && (
            <div className="bg-white shadow-xl rounded-xl border border-gray-100 overflow-hidden">
              <div className="px-6 py-5 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center">
                <h3 className="text-xl font-bold text-gray-900">Platform Users</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-white">
                    <tr>
                      <th className="py-4 pl-6 pr-3 text-left text-xs font-bold text-gray-500 uppercase">User</th>
                      <th className="px-3 py-4 text-left text-xs font-bold text-gray-500 uppercase">Email</th>
                      <th className="px-3 py-4 text-left text-xs font-bold text-gray-500 uppercase">Joined</th>
                      <th className="px-3 py-4 text-left text-xs font-bold text-gray-500 uppercase">Role</th>
                      <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase">Action</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-100">
                    {users.map(u => (
                      <tr key={u._id} className="hover:bg-blue-50/30 transition-colors">
                        <td className="whitespace-nowrap py-4 pl-6 pr-3 text-sm font-bold text-gray-900">{u.name}</td>
                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{u.email}</td>
                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{new Date(u.createdAt).toLocaleDateString()}</td>
                        <td className="whitespace-nowrap px-3 py-4 text-sm">
                          <span className={`px-2 py-1 inline-flex text-xs leading-5 font-bold rounded-full 
                            ${u.role === 'Admin' ? 'bg-red-100 text-red-800' : 
                              u.role === 'Cook' ? 'bg-orange-100 text-orange-800' : 
                              u.role === 'Driver' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'}`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="whitespace-nowrap py-4 pl-3 pr-6 text-right text-sm">
                          {u.email !== 'admin@admin.com' ? (
                            <button 
                              onClick={() => handleDeleteUser(u._id)}
                              className="text-red-600 hover:text-red-900 font-bold bg-red-50 hover:bg-red-100 px-3 py-1 rounded-lg transition-colors"
                            >
                              Remove
                            </button>
                          ) : (
                            <span className="text-gray-400 text-xs italic">Protected</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="bg-white shadow-xl rounded-xl border border-gray-100 overflow-hidden">
              <div className="px-6 py-5 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center">
                <h3 className="text-xl font-bold text-gray-900">All Platform Orders</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-white">
                    <tr>
                      <th className="py-4 pl-6 pr-3 text-left text-xs font-bold text-gray-500 uppercase">Order ID / Date</th>
                      <th className="px-3 py-4 text-left text-xs font-bold text-gray-500 uppercase">Customer</th>
                      <th className="px-3 py-4 text-left text-xs font-bold text-gray-500 uppercase">Cook</th>
                      <th className="px-3 py-4 text-left text-xs font-bold text-gray-500 uppercase">Total</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase">Status / Driver</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-100">
                    {orders.map(o => (
                      <tr key={o._id} className="hover:bg-blue-50/30 transition-colors">
                        <td className="whitespace-nowrap py-4 pl-6 pr-3">
                          <p className="text-xs font-mono text-gray-500">{o._id.substring(o._id.length - 8)}</p>
                          <p className="text-sm text-gray-900">{new Date(o.createdAt).toLocaleString()}</p>
                        </td>
                        <td className="whitespace-nowrap px-3 py-4 text-sm font-medium text-gray-900">{o.customer?.name}</td>
                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{o.cook?.business_name}</td>
                        <td className="whitespace-nowrap px-3 py-4 text-sm font-bold text-gray-900">${o.total_price}</td>
                        <td className="whitespace-nowrap px-6 py-4">
                          <p className="text-sm font-bold mb-1">
                            <span className={`px-2 py-1 rounded text-xs
                                ${o.status === 'Delivered' ? 'bg-green-100 text-green-800' :
                                  o.status === 'Cancelled' ? 'bg-red-100 text-red-800' :
                                  o.status === 'Out for Delivery' ? 'bg-blue-100 text-blue-800' : 'bg-yellow-100 text-yellow-800'}
                              `}>
                              {o.status}
                            </span>
                          </p>
                          <p className="text-xs text-gray-500">{o.driver ? `Driver: ${o.driver.name}` : 'Unassigned'}</p>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
