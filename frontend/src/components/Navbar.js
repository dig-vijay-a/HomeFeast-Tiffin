'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { getUser, clearToken } from '@/lib/api';

export default function Navbar() {
  const [user, setUserState] = useState(null);
  const router = useRouter();

  useEffect(() => {
    const syncUser = () => setUserState(getUser());
    syncUser(); // Check on mount
    
    window.addEventListener('auth-change', syncUser);
    return () => window.removeEventListener('auth-change', syncUser);
  }, []);

  const handleLogout = () => {
    clearToken();
    setUserState(null);
    router.push('/');
  };

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex-shrink-0 flex items-center">
            <Link href={user ? `/dashboard/${user.role.toLowerCase()}` : "/"} className="text-2xl font-bold text-orange-600">
              HomeFeast
            </Link>
          </div>
          <div className="flex space-x-4 items-center">
            {(user && user.role === 'Customer') && (
              <Link href="/menu" className="text-gray-700 hover:text-orange-600 px-3 py-2 rounded-md text-sm font-medium">
                Find Food
              </Link>
            )}
            
            {user ? (
              <>
                <Link href={`/dashboard/${user.role.toLowerCase()}`} className="text-gray-700 hover:text-orange-600 px-3 py-2 rounded-md text-sm font-medium">
                  {user.role === 'Admin' ? 'Command Center' : 'Dashboard'}
                </Link>
                <button onClick={handleLogout} className="bg-gray-200 text-gray-800 hover:bg-gray-300 px-4 py-2 rounded-md text-sm font-medium transition-colors">
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="text-gray-700 hover:text-orange-600 px-3 py-2 rounded-md text-sm font-medium">
                  Login
                </Link>
                <Link href="/register" className="bg-orange-600 text-white hover:bg-orange-700 px-4 py-2 rounded-md text-sm font-medium transition-colors">
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
