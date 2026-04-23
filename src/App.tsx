import React from 'react';
import { UtensilsCrossed, User as UserIcon, Shield, Settings } from 'lucide-react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth, db } from './lib/firebase';
import { doc, getDoc } from 'firebase/firestore';

// Pages
import Home from './pages/Home';
import RecipeDetail from './pages/RecipeDetail';
import Dashboard from './pages/Dashboard';
import AdminDashboard from './pages/AdminDashboard';
import Auth from './pages/Auth';

// Components
import Navbar from './components/Navbar';

export default function App() {
  const [user, setUser] = React.useState<User | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [userData, setUserData] = React.useState<any>(null);

  React.useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      if (user) {
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        setUserData(userDoc.data());
      } else {
        setUserData(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gold"></div>
      </div>
    );
  }

  return (
    <Router>
      <div className="flex h-screen bg-[#0A0A0A] overflow-hidden">
        {/* Navigation Rail */}
        <aside className="hidden lg:flex w-24 border-r border-white/5 bg-[#0D0D0D] flex-col h-full shrink-0 py-8 items-center">
          <div className="mb-12">
            <Link to="/" className="w-12 h-12 bg-terracotta rounded-2xl flex items-center justify-center shadow-2xl hover:scale-105 transition-transform">
              <span className="serif text-2xl font-bold text-white">T</span>
            </Link>
          </div>
          
          <nav className="flex-1 space-y-10 w-full flex flex-col items-center">
            <Link to="/" className="flex flex-col items-center group space-y-1">
               <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center group-hover:bg-gold group-hover:text-black transition-all border border-white/5">
                 <UtensilsCrossed className="w-5 h-5 text-gray-500 transition-colors group-hover:text-inherit" />
               </div>
               <span className="text-[10px] uppercase tracking-[0.1em] font-bold text-gray-500 group-hover:text-gold transition-colors text-center w-full">Discover</span>
            </Link>

            <Link to="/dashboard" className="flex flex-col items-center group space-y-1">
               <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center group-hover:bg-gold group-hover:text-black transition-all border border-white/5">
                 <UserIcon className="w-5 h-5 text-gray-500 transition-colors group-hover:text-inherit" />
               </div>
               <span className="text-[10px] uppercase tracking-[0.1em] font-bold text-gray-500 group-hover:text-gold transition-colors text-center w-full">Kitchen</span>
            </Link>

            {userData?.role === 'admin' && (
              <Link to="/admin" className="flex flex-col items-center group space-y-1">
               <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center group-hover:bg-gold group-hover:text-black transition-all border border-white/5">
                 <Shield className="w-5 h-5 text-gray-500 transition-colors group-hover:text-inherit" />
               </div>
               <span className="text-[10px] uppercase tracking-[0.1em] font-bold text-gray-500 group-hover:text-gold transition-colors text-center w-full">Admin</span>
            </Link>
            )}
          </nav>

          <div className="mt-auto flex flex-col gap-6 items-center">
            <button className="w-10 h-10 rounded-full glass flex items-center justify-center text-gray-500 hover:text-gold transition-colors">
              <Settings className="w-5 h-5" />
            </button>
            <div className="w-10 h-10 rounded-full border border-white/10 overflow-hidden hover:border-gold transition-colors cursor-pointer">
              <img 
                src={user?.photoURL || `https://ui-avatars.com/api/?name=${userData?.displayName || 'U'}&background=C5A059&color=fff`} 
                className="w-full h-full object-cover"
                alt="Account"
              />
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <Navbar user={user} userData={userData} />
          <main className="flex-1 overflow-y-auto">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/recipe/:id" element={<RecipeDetail userData={userData} />} />
              <Route path="/auth" element={!user ? <Auth /> : <Navigate to="/dashboard" />} />
              <Route path="/dashboard" element={user ? <Dashboard user={user} userData={userData} /> : <Navigate to="/auth" />} />
              <Route 
                path="/admin" 
                element={userData?.role === 'admin' ? <AdminDashboard /> : <Navigate to="/" />} 
              />
            </Routes>
          </main>
        </div>
      </div>
    </Router>
  );
}
