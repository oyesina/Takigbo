import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, signOut } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { UtensilsCrossed, User as UserIcon, LogOut, Shield } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface NavbarProps {
  user: User | null;
  userData: any;
}

export default function Navbar({ user, userData }: NavbarProps) {
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = React.useState(false);

  React.useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/');
  };

  return (
    <header className={`h-20 border-b border-white/5 flex items-center justify-between px-6 lg:px-10 shrink-0 transition-all z-50 ${
      isScrolled ? 'bg-[#0A0A0A]/80 backdrop-blur-md' : 'bg-transparent'
    }`}>
      <div className="lg:hidden">
        <Link to="/" className="serif text-xl font-bold tracking-tight text-white block">
          Taki<span className="text-gold italic">gbo</span>
        </Link>
      </div>

      <div className="relative w-full max-w-md hidden md:block">
        <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
        <input 
          type="text" 
          placeholder="Search Yoruba staples, Efo Riro..." 
          className="w-full bg-white/5 border border-white/10 rounded-full py-2.5 px-12 text-sm text-white focus:outline-none focus:border-gold/50 transition-all placeholder:text-gray-600"
        />
      </div>
      
      <div className="flex items-center space-x-6">
        <div className="flex space-x-2 text-[10px] font-bold uppercase tracking-widest">
            {user ? (
               <span className="px-3 py-1 border border-gold/30 text-gold rounded-full bg-gold/5">
                {userData?.subscriptionStatus === 'premium' ? 'Pro Subscriber' : 'Free Member'}
               </span>
            ) : (
               <span className="px-3 py-1 bg-white/10 rounded-full text-gray-400">Guest Explorer</span>
            )}
        </div>
        
        {user ? (
          <div className="flex items-center gap-4">
             <div className="flex flex-col items-end hidden sm:block">
               <span className="text-xs font-bold text-white">{userData?.displayName}</span>
               <span className="text-[9px] text-gray-500 uppercase tracking-tighter">{userData?.role}</span>
             </div>
             <button onClick={() => navigate('/dashboard')} className="w-10 h-10 rounded-full bg-terracotta flex items-center justify-center font-bold text-white border-2 border-gold/20 hover:scale-105 transition-transform overflow-hidden">
                {user.photoURL ? (
                  <img src={user.photoURL} className="w-full h-full object-cover" alt="avatar" />
                ) : (
                  userData?.displayName?.substring(0, 2).toUpperCase() || 'T'
                )}
             </button>
             <button onClick={handleLogout} className="p-2 text-gray-500 hover:text-red-400 transition-colors">
                <LogOut className="w-5 h-5" />
             </button>
          </div>
        ) : (
          <Link 
            to="/auth" 
            className="px-6 py-2 bg-terracotta text-white rounded-full text-xs font-bold uppercase tracking-widest hover:bg-[#8A3426] transition-all shadow-lg"
          >
            Login
          </Link>
        )}
      </div>
    </header>
  );
}

import { Search } from 'lucide-react';
