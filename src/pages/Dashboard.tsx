import React from 'react';
import { User } from 'firebase/auth';
import { UserData } from '../types';
import { Heart, CreditCard, ChevronRight, Bookmark, Settings, LogOut, Crown, Shield } from 'lucide-react';
import { motion } from 'motion/react';
import { auth } from '../lib/firebase';
import { signOut } from 'firebase/auth';

interface DashboardProps {
  user: User;
  userData: UserData | null;
}

export default function Dashboard({ user, userData }: DashboardProps) {
  const handleLogout = () => signOut(auth);

  return (
    <div className="p-6 lg:p-10 space-y-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Profile Section */}
        <div className="lg:col-span-12">
           <div className="glass rounded-[3rem] p-12 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-12 opacity-5 hidden lg:block">
                 <Shield className="w-64 h-64 text-gold" />
              </div>
              <div className="flex flex-col md:flex-row items-center gap-10 relative z-10">
                <div className="w-40 h-40 rounded-full border-4 border-gold/30 p-2 shrink-0">
                   <img 
                      src={user.photoURL || `https://ui-avatars.com/api/?name=${userData?.displayName || 'User'}&background=C5A059&color=fff`} 
                      className="w-full h-full object-cover rounded-full"
                      alt="Profile"
                    />
                </div>
                <div className="text-center md:text-left flex-1">
                   <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 mb-4">
                      <h1 className="serif text-5xl font-bold text-white">{userData?.displayName}</h1>
                      <span className={`px-4 py-1 rounded-full text-[10px] font-bold uppercase tracking-[0.2em] ${
                        userData?.subscriptionStatus === 'premium' ? 'bg-gold text-black' : 'bg-white/10 text-gray-400'
                      }`}>
                        {userData?.subscriptionStatus === 'premium' ? 'Pro Member' : 'Free Explorer'}
                      </span>
                   </div>
                   <p className="text-gray-400 font-medium mb-8 text-lg">{user.email}</p>
                   <div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
                      <button className="px-8 py-3 bg-terracotta text-white font-bold rounded-xl hover:bg-[#8A3426] transition-all">Edit Profile</button>
                      <button onClick={handleLogout} className="px-8 py-3 glass text-red-400 font-bold rounded-xl hover:bg-red-500/10 transition-all">Logout</button>
                   </div>
                </div>
              </div>
           </div>
        </div>

        {/* Stats & Actions */}
        <div className="lg:col-span-4 space-y-6">
           <div className="glass rounded-[2.5rem] p-8">
              <h3 className="serif text-xl font-bold mb-6 text-gold uppercase tracking-[0.2em]">Navigational Rail</h3>
              <div className="space-y-2">
                 {[
                  { icon: Bookmark, label: 'Saved Spices', active: true },
                  { icon: CreditCard, label: 'Billing History', active: false },
                  { icon: Settings, label: 'Preferences', active: false },
                ].map((item, idx) => (
                  <button 
                    key={idx}
                    className={`w-full flex items-center justify-between p-5 rounded-2xl transition-all ${
                      item.active ? 'bg-white/10 text-gold border border-gold/20' : 'text-gray-500 hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center gap-4 font-bold text-xs uppercase tracking-widest">
                      <item.icon className="w-5 h-5" />
                      {item.label}
                    </div>
                    <ChevronRight className="w-4 h-4 opacity-30" />
                  </button>
                ))}
              </div>
           </div>
        </div>

        {/* Saved Recipes Placeholder */}
        <div className="lg:col-span-8">
           <div className="glass rounded-[3rem] p-12 text-center min-h-[450px] flex flex-col items-center justify-center border-dashed border-white/5">
              <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mb-8 border border-white/10">
                <Heart className="w-10 h-10 text-gray-700" />
              </div>
              <h3 className="serif text-4xl font-bold mb-4 text-white">Your Flavor Book is Blank</h3>
              <p className="text-gray-500 max-w-sm mb-10 text-lg leading-relaxed italic serif">
                "A home without a scent of cooking is a home without a soul."
              </p>
              <button className="px-10 py-4 bg-terracotta text-white font-bold rounded-2xl hover:scale-[1.02] transition-all shadow-2xl">
                Begin Your Exploration
              </button>
           </div>
        </div>
      </div>
    </div>
  );
}
