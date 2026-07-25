'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { getUser } from '@/lib/api';

export default function NotFound() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    setUser(getUser());
  }, []);
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="text-[120px] leading-none mb-4 animate-bounce">
          🍽️
        </div>
        <h1 className="text-6xl font-extrabold text-gray-900 mb-4 tracking-tight">404</h1>
        <h2 className="text-2xl font-bold text-gray-700 mb-4">Page Not Found</h2>
        <p className="text-gray-500 mb-8">
          Oops! Looks like this page got lost in the kitchen. The dish you are looking for doesn't exist or has been removed.
        </p>
        <Link 
          href={user ? `/dashboard/${user.role.toLowerCase()}` : "/"}
          className="bg-orange-600 text-white hover:bg-orange-700 font-bold py-3 px-8 rounded-full shadow-lg transition-all"
        >
          {user ? 'Go to Dashboard' : 'Go Back Home'}
        </Link>
      </div>
    </div>
  );
}
