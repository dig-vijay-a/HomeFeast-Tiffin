'use client';
import { useState, useEffect } from 'react';
import { fetchApi, BASE_URL } from '@/lib/api';
import Link from 'next/link';

export default function MenuPage() {
  const [cooks, setCooks] = useState([]);
  const [filteredCooks, setFilteredCooks] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [filters, setFilters] = useState({
    cuisine: '',
    mealType: '',
    maxPrice: ''
  });

  useEffect(() => {
    loadCooks();
  }, []);

  const loadCooks = async () => {
    try {
      const data = await fetchApi('/profiles/cooks');
      setCooks(data);
      setFilteredCooks(data);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const applyFilters = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const queryParams = new URLSearchParams();
      if (filters.cuisine) queryParams.append('cuisine', filters.cuisine);
      if (filters.mealType) queryParams.append('meal_type', filters.mealType);
      if (filters.maxPrice) queryParams.append('max_price', filters.maxPrice);

      const data = await fetchApi(`/profiles/cooks?${queryParams.toString()}`);
      setFilteredCooks(data);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      {/* Header */}
      <div className="bg-orange-600 pb-24 pt-12 text-center text-white">
        <h1 className="text-4xl font-extrabold tracking-tight mb-4">Discover Local Chefs</h1>
        <p className="text-lg text-orange-100 max-w-2xl mx-auto px-4">Find the perfect home-cooked meals tailored to your taste and diet.</p>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12">
        <div className="flex flex-col md:flex-row gap-8">
          
          {/* Sticky Filter Sidebar */}
          <div className="md:w-1/4">
            <div className="bg-white p-6 rounded-2xl shadow-xl sticky top-24 border border-gray-100">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">Filters</h2>
                <span className="text-xl">🎛️</span>
              </div>
              <form onSubmit={applyFilters} className="space-y-6">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Cuisine</label>
                  <select 
                    name="cuisine" 
                    value={filters.cuisine} 
                    onChange={handleFilterChange}
                    className="w-full border-gray-300 rounded-lg shadow-sm focus:ring-orange-500 focus:border-orange-500 bg-gray-50 py-3 px-4 text-sm"
                  >
                    <option value="">Any Cuisine</option>
                    <option value="North Indian">North Indian</option>
                    <option value="South Indian">South Indian</option>
                    <option value="Gujarati">Gujarati</option>
                    <option value="Healthy/Keto">Healthy / Keto</option>
                    <option value="Chinese">Chinese</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Meal Type</label>
                  <select 
                    name="mealType" 
                    value={filters.mealType} 
                    onChange={handleFilterChange}
                    className="w-full border-gray-300 rounded-lg shadow-sm focus:ring-orange-500 focus:border-orange-500 bg-gray-50 py-3 px-4 text-sm"
                  >
                    <option value="">Any Type</option>
                    <option value="Veg">Vegetarian</option>
                    <option value="Non-Veg">Non-Vegetarian</option>
                    <option value="Vegan">Vegan</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Max Price per Meal ($)</label>
                  <input 
                    type="number" 
                    name="maxPrice" 
                    value={filters.maxPrice} 
                    onChange={handleFilterChange}
                    placeholder="e.g. 15"
                    className="w-full border-gray-300 rounded-lg shadow-sm focus:ring-orange-500 focus:border-orange-500 bg-gray-50 py-3 px-4 text-sm"
                  />
                </div>
                <button type="submit" className="w-full bg-orange-600 text-white font-bold py-3 px-4 rounded-xl hover:bg-orange-700 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5">
                  Apply Filters
                </button>
              </form>
            </div>
          </div>

          {/* Cook Grid */}
          <div className="md:w-3/4">
            {loading ? (
              <div className="flex justify-center items-center py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600"></div>
              </div>
            ) : (
              <div>
                <p className="text-sm text-gray-500 font-semibold mb-4 uppercase tracking-wider">Showing {filteredCooks.length} Cooks</p>
                {filteredCooks.length === 0 ? (
                  <div className="bg-white rounded-2xl border-2 border-dashed border-gray-200 text-center py-20">
                    <span className="text-5xl block mb-4">🍽️</span>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">No cooks found</h3>
                    <p className="text-gray-500">Try adjusting your filters to see more results.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {filteredCooks.map(cook => (
                      <div key={cook._id} className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-300 group flex flex-col h-full">
                        <div className="h-24 bg-gradient-to-r from-orange-100 to-yellow-50 relative">
                           {cook.image_url ? (
                            <img src={`${BASE_URL}${cook.image_url}`} alt={cook.business_name} className="w-full h-full object-cover opacity-80" />
                          ) : null}
                           {/* Profile Icon Overlay */}
                           <div className="absolute -bottom-8 left-6 w-16 h-16 bg-white rounded-full p-1 shadow-md z-10">
                              <div className="w-full h-full bg-orange-500 rounded-full flex items-center justify-center text-white font-bold text-xl">
                                {cook.business_name.charAt(0)}
                              </div>
                           </div>
                        </div>
                        
                        <div className="pt-10 p-6 flex-grow flex flex-col">
                          <h3 className="text-xl font-bold text-gray-900 mb-1 group-hover:text-orange-600 transition-colors">{cook.business_name}</h3>
                          <p className="text-sm text-gray-500 line-clamp-2 mb-4 flex-grow">{cook.description}</p>
                          
                          <div className="flex flex-wrap gap-2 mb-6">
                            {cook.service_areas?.slice(0, 2).map((area, idx) => (
                              <span key={idx} className="bg-gray-100 text-gray-600 text-xs font-semibold px-2.5 py-1 rounded-md">
                                📍 {area}
                              </span>
                            ))}
                          </div>
                          
                          <Link href={`/cook/${cook._id}`} className="block w-full text-center bg-gray-50 hover:bg-orange-600 hover:text-white text-gray-900 font-bold py-3 rounded-xl transition-colors duration-300">
                            View Menu & Subscribe
                          </Link>
                        </div>
                      </div>
                    ))}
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
