'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { fetchApi, setToken, setUser } from '@/lib/api';
import Link from 'next/link';

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'Customer',
    phone: '',
    address: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const data = await fetchApi('/auth/register', {
        method: 'POST',
        body: JSON.stringify(formData),
      });
      
      setToken(data.token);
      setUser(data);
      
      if (data.role === 'Admin') router.push('/dashboard/admin');
      else if (data.role === 'Cook') router.push('/dashboard/cook');
      else router.push('/dashboard/customer');
      
    } catch (err) {
      setError(err.message || 'Registration failed');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex flex-row-reverse">
      {/* Left Side - Brand/Graphic */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-gray-900 to-gray-800 text-white flex-col justify-center px-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
        <div className="relative z-10 max-w-lg mx-auto">
          <div className="w-20 h-20 bg-orange-600 rounded-2xl flex items-center justify-center text-5xl mb-8 shadow-2xl border border-orange-500 transform -rotate-3">
            🛵
          </div>
          <h1 className="text-5xl font-extrabold mb-6 leading-tight">Start your culinary journey.</h1>
          <p className="text-xl text-gray-300 font-light mb-8 leading-relaxed">
            Whether you are looking to discover authentic homemade meals or turn your passion for cooking into a thriving business, HomeFeast is your platform.
          </p>
          <ul className="space-y-4">
            <li className="flex items-center text-gray-300"><span className="text-orange-500 mr-3 text-xl">✓</span> Flexible subscription plans</li>
            <li className="flex items-center text-gray-300"><span className="text-orange-500 mr-3 text-xl">✓</span> Stringent hygiene verification</li>
            <li className="flex items-center text-gray-300"><span className="text-orange-500 mr-3 text-xl">✓</span> Secure payments & transparent reviews</li>
          </ul>
        </div>
      </div>

      {/* Right Side - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center bg-gray-50 px-6 sm:px-12 py-12">
        <div className="max-w-md w-full space-y-8 bg-white p-10 rounded-3xl shadow-xl border border-gray-100 my-8">
          <div>
            <h2 className="text-center text-3xl font-extrabold text-gray-900">Create an account</h2>
            <p className="mt-2 text-center text-sm text-gray-600">
              Already have an account? <Link href="/login" className="font-medium text-orange-600 hover:text-orange-500">Sign in</Link>
            </p>
          </div>
          
          <form className="mt-8 space-y-6" onSubmit={handleRegister}>
            {error && (
              <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md">
                <p className="text-sm text-red-700 font-medium">{error}</p>
              </div>
            )}
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Account Type</label>
                <div className="grid grid-cols-3 gap-2 mt-2">
                  <div 
                    onClick={() => setFormData({...formData, role: 'Customer'})}
                    className={`cursor-pointer border rounded-xl p-2 text-center font-bold text-sm transition-all ${formData.role === 'Customer' ? 'border-orange-500 bg-orange-50 text-orange-700' : 'border-gray-200 text-gray-500 hover:bg-gray-50'}`}
                  >
                    Customer 🍽️
                  </div>
                  <div 
                    onClick={() => setFormData({...formData, role: 'Cook'})}
                    className={`cursor-pointer border rounded-xl p-2 text-center font-bold text-sm transition-all ${formData.role === 'Cook' ? 'border-orange-500 bg-orange-50 text-orange-700' : 'border-gray-200 text-gray-500 hover:bg-gray-50'}`}
                  >
                    Cook 👨‍🍳
                  </div>
                  <div 
                    onClick={() => setFormData({...formData, role: 'Driver'})}
                    className={`cursor-pointer border rounded-xl p-2 text-center font-bold text-sm transition-all ${formData.role === 'Driver' ? 'border-orange-500 bg-orange-50 text-orange-700' : 'border-gray-200 text-gray-500 hover:bg-gray-50'}`}
                  >
                    Driver 🛵
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Full Name</label>
                <input type="text" name="name" required value={formData.name} onChange={handleChange} className="appearance-none relative block w-full px-4 py-3 border border-gray-300 bg-gray-50 placeholder-gray-400 text-gray-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-colors sm:text-sm" placeholder="John Doe" />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Email Address</label>
                <input type="email" name="email" required value={formData.email} onChange={handleChange} className="appearance-none relative block w-full px-4 py-3 border border-gray-300 bg-gray-50 placeholder-gray-400 text-gray-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-colors sm:text-sm" placeholder="you@example.com" />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Password</label>
                <input type="password" name="password" required value={formData.password} onChange={handleChange} className="appearance-none relative block w-full px-4 py-3 border border-gray-300 bg-gray-50 placeholder-gray-400 text-gray-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-colors sm:text-sm" placeholder="••••••••" />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Phone</label>
                  <input type="text" name="phone" required value={formData.phone} onChange={handleChange} className="appearance-none relative block w-full px-4 py-3 border border-gray-300 bg-gray-50 placeholder-gray-400 text-gray-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-colors sm:text-sm" placeholder="555-0123" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">City/Area</label>
                  <input type="text" name="address" required value={formData.address} onChange={handleChange} className="appearance-none relative block w-full px-4 py-3 border border-gray-300 bg-gray-50 placeholder-gray-400 text-gray-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-colors sm:text-sm" placeholder="Downtown" />
                </div>
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={loading}
                className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-bold rounded-xl text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 shadow-md transition-all disabled:opacity-70"
              >
                {loading ? 'Creating account...' : 'Create Account'}
              </button>
            </div>
            
          </form>
        </div>
      </div>
    </div>
  );
}
