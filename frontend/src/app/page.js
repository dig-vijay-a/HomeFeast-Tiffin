'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getUser, fetchApi } from '@/lib/api';

export default function Home() {
  const router = useRouter();
  const [stats, setStats] = useState({ cooks: 0, customers: 0, averageRating: '0.0' });

  useEffect(() => {
    const user = getUser();
    if (user && user.role) {
      router.push(`/dashboard/${user.role.toLowerCase()}`);
    } else {
      const loadStats = async () => {
        try {
          const data = await fetchApi('/stats');
          setStats(data);
        } catch (err) {
          console.error('Failed to load stats', err);
        }
      };
      loadStats();
    }
  }, [router]);

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-orange-600 via-orange-500 to-red-500 text-white overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/food.png')] opacity-10"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-32 relative z-10 flex flex-col md:flex-row items-center">
          <div className="md:w-1/2 text-center md:text-left">
            <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight mb-6 leading-tight drop-shadow-lg">
              Taste the warmth of <span className="text-yellow-300">Home</span>.
            </h1>
            <p className="text-xl md:text-2xl font-light mb-10 max-w-lg mx-auto md:mx-0 text-orange-50 drop-shadow-sm">
              Discover verified local home cooks delivering fresh, hygienic, and authentic meals directly to your doorstep.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
              <Link href="/menu" className="bg-white text-orange-600 px-8 py-4 rounded-full font-bold text-lg shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all duration-300">
                Find Homemade Food
              </Link>
              <Link href="/register" className="bg-transparent border-2 border-white text-white px-8 py-4 rounded-full font-bold text-lg hover:bg-white hover:text-orange-600 transition-all duration-300">
                Become a Cook
              </Link>
            </div>
          </div>
          <div className="md:w-1/2 mt-16 md:mt-0 relative hidden md:block">
            <div className="absolute inset-0 bg-orange-400 rounded-full blur-3xl opacity-50 mix-blend-multiply animate-pulse"></div>
            {/* Using an emoji composition as a placeholder for a rich graphic to ensure it looks good immediately */}
            <div className="relative text-[180px] leading-none text-center transform hover:rotate-12 hover:scale-110 transition-transform duration-500 cursor-default drop-shadow-2xl">
              🥘
            </div>
          </div>
        </div>
        
        {/* Curved bottom separator */}
        <div className="absolute bottom-0 w-full overflow-hidden leading-none">
          <svg className="relative block w-full h-[60px]" data-name="Layer 1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 120" preserveAspectRatio="none">
            <path d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V120H0V95.8C59.71,118,130.85,130.43,200.7,126.1,245.54,123.3,284.1,105.7,321.39,56.44Z" className="fill-white"></path>
          </svg>
        </div>
      </section>

      {/* Trust & Stats Section */}
      <section className="bg-white py-12 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center divide-x divide-gray-100">
            <div>
              <p className="text-4xl font-black text-gray-900 mb-1">{stats.cooks}+</p>
              <p className="text-sm text-gray-500 uppercase tracking-wide font-semibold">Verified Cooks</p>
            </div>
            <div>
              <p className="text-4xl font-black text-gray-900 mb-1">{stats.customers}+</p>
              <p className="text-sm text-gray-500 uppercase tracking-wide font-semibold">Happy Customers</p>
            </div>
            <div>
              <p className="text-4xl font-black text-gray-900 mb-1">{stats.averageRating}</p>
              <p className="text-sm text-gray-500 uppercase tracking-wide font-semibold">Average Rating</p>
            </div>
            <div>
              <p className="text-4xl font-black text-gray-900 mb-1">100%</p>
              <p className="text-sm text-gray-500 uppercase tracking-wide font-semibold">Hygienic</p>
            </div>
          </div>
        </div>
      </section>

      {/* How it Works Section */}
      <section className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">How HomeFeast Works</h2>
            <p className="mt-4 max-w-2xl text-xl text-gray-500 mx-auto">Get healthy, homemade meals in three simple steps.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {/* Step 1 */}
            <div className="bg-white rounded-3xl p-8 shadow-sm hover:shadow-xl transition-shadow duration-300 border border-gray-100 text-center group">
              <div className="w-20 h-20 mx-auto bg-orange-100 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-orange-600 transition-all duration-300">
                <span className="text-4xl group-hover:grayscale">🔍</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">1. Discover Cooks</h3>
              <p className="text-gray-500">Browse through verified local home cooks in your area. Check their menus, hygiene ratings, and reviews.</p>
            </div>
            {/* Step 2 */}
            <div className="bg-white rounded-3xl p-8 shadow-sm hover:shadow-xl transition-shadow duration-300 border border-gray-100 text-center group">
              <div className="w-20 h-20 mx-auto bg-orange-100 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-orange-600 transition-all duration-300">
                <span className="text-4xl">🗓️</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">2. Choose a Plan</h3>
              <p className="text-gray-500">Subscribe to flexible Daily, Weekly, or Monthly meal plans that perfectly fit your schedule and dietary needs.</p>
            </div>
            {/* Step 3 */}
            <div className="bg-white rounded-3xl p-8 shadow-sm hover:shadow-xl transition-shadow duration-300 border border-gray-100 text-center group">
              <div className="w-20 h-20 mx-auto bg-orange-100 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-orange-600 transition-all duration-300">
                <span className="text-4xl">🛵</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">3. Enjoy Fresh Food</h3>
              <p className="text-gray-500">Receive hot, freshly prepared home-cooked meals delivered straight to your doorstep on time, every time.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gray-900 py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-extrabold text-white sm:text-4xl mb-6">
            Ready to ditch restaurant food?
          </h2>
          <p className="text-xl text-gray-400 mb-10">
            Join thousands of professionals and students who have already switched to healthier, affordable homemade meals.
          </p>
          <Link href="/register" className="inline-block bg-orange-600 text-white px-10 py-4 rounded-full font-bold text-lg shadow-lg hover:bg-orange-500 hover:scale-105 transition-all duration-300">
            Create an Account for Free
          </Link>
        </div>
      </section>
    </div>
  );
}
