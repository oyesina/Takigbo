import React from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Recipe, UserData } from '../types';
import { Clock, Utensils, Info, CheckCircle2, Lock, ArrowLeft, Heart, Share2 } from 'lucide-react';
import { motion } from 'motion/react';
import { usePaystackPayment } from 'react-paystack';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';

const SAMPLE_RECIPES: Record<string, Recipe> = {
  'jollof-rice': {
    id: 'jollof-rice',
    title: 'Party Jollof Rice',
    description: 'The legendary smoky Nigerian Party Jollof. Perfect for any Owambe.',
    tribe: 'General',
    cookingTime: '1h 30m',
    occasion: 'Owambe',
    isPremium: false,
    image: 'https://images.unsplash.com/photo-1604329760661-e71dc83f8f26?auto=format&fit=crop&q=80&w=1200',
    ingredients: [
      '4 cups Long grain parboiled rice',
      '2 cans Tomato paste',
      '5 large Red Bell peppers (Tatashe)',
      '3 Scotch bonnet peppers (Atarodo)',
      '2 large Onions',
      '1 cup Vegetable oil',
      'Beef or Chicken stock',
      'Bay leaves, Thyme, Curry powder',
      'Salt and Knorr cubes to taste'
    ],
    instructions: [
      'Blend the peppers and onions until smooth, then boil down to a thick paste.',
      'Heat oil in a large pot, fry sliced onions, then add tomato paste and fried pepper mix.',
      'Season the base with thyme, curry, bay leaves, and bouillon cubes. Fry until oil separates.',
      'Wash rice thoroughly and add to the pot. Stir to coat every grain with the base.',
      'Add stock/water until it just covers the rice. Cover tightly with foil and a lid.',
      'Cook on low heat for 30-40 minutes. The steam cooks the rice, not the water!',
      'Once cooked, turn up heat for 2-3 mins to get that signature smoky burnt bottom.'
    ]
  },
  'egusi-soup': {
    id: 'egusi-soup',
    title: 'Egusi Soup',
    description: 'Rich, melon seed soup with spinach and assorted meats.',
    tribe: 'Igbo',
    cookingTime: '1h',
    occasion: 'Traditional',
    isPremium: false,
    image: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&q=80&w=1200',
    ingredients: [
      '3 cups Ground Melon seeds (Egusi)',
      '2 cups Palm oil',
      'Assorted Meat & Dry Fish',
      'Ground Crayfish',
      'Spinach or Pumpkin leaves (Ugu)',
      'Onions, Peppers, Salt'
    ],
    instructions: [
      'Boil meat and stockfish until tender.',
      'Make a paste with egusi and a bit of water.',
      'Heat palm oil, fry onions, then add the egusi clusters. Let fry until firm but golden.',
      'Add stock and cooked meats. Simmer for 15 mins.',
      'Add crayfish and peppers. Stir well.',
      'Add chopped vegetables and cook for 3 more minutes. Serve with Pounded Yam.'
    ]
  },
  'efo-riro': {
    id: 'efo-riro',
    title: 'Efo Riro',
    description: 'Yoruba-style rich vegetable soup packed with nutrients and soul.',
    tribe: 'Yoruba',
    cookingTime: '45m',
    occasion: 'Casual',
    isPremium: true,
    image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&q=80&w=1200',
    ingredients: [],
    instructions: []
  }
};

export default function RecipeDetail({ userData }: { userData: UserData | null }) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const recipe = id ? SAMPLE_RECIPES[id] : null;
  const isLocked = recipe?.isPremium && userData?.subscriptionStatus !== 'premium';
  
  const config = {
    reference: (new Date()).getTime().toString(),
    email: userData?.email || "guest@naijaflavors.com",
    amount: 500000, // 5000 NGN in kobo
    publicKey: (import.meta as any).env.VITE_PAYSTACK_PUBLIC_KEY || 'pk_test_306ac0b15c613049b109e2363578d0590623d5ab', 
  };

  const initializePayment = usePaystackPayment(config);

  const onSuccess = async (reference: any) => {
    // Verify on server
    try {
      const res = await fetch('/api/verify-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reference: reference.reference })
      });
      const data = await res.json();
      if (data.status) {
        // Upgrade user in Firebase
        if (userData) {
          await updateDoc(doc(db, 'users', userData.uid), {
            subscriptionStatus: 'premium'
          });
          window.location.reload(); // Refresh to unlock
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const onClose = () => console.log('Payment closed');

  if (!recipe) return (
    <div className="max-w-7xl mx-auto px-4 py-24 text-center">
      <h2 className="text-2xl font-serif">Recipe not found</h2>
      <Link to="/" className="text-[#F27D26] hover:underline mt-4 inline-block">Back to recipes</Link>
    </div>
  );

  return (
    <div className="p-6 lg:p-10 space-y-12">
      <Link to="/" className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-gray-500 hover:text-gold mb-4 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Explorations
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Left Column: Image & Info */}
        <div className="lg:col-span-12">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative h-[600px] rounded-[3rem] overflow-hidden border border-white/10 shadow-2xl"
          >
            <img src={recipe.image} className="w-full h-full object-cover" alt={recipe.title} />
            <div className="absolute inset-0 card-gradient flex flex-col justify-end p-12">
              <div className="flex gap-4 mb-6">
                 <span className="px-4 py-1.5 bg-terracotta text-white text-[10px] font-bold uppercase tracking-widest rounded-full">
                  {recipe.tribe} Origin
                </span>
                <span className="px-4 py-1.5 glass text-gold text-[10px] font-bold uppercase tracking-widest rounded-full">
                  {recipe.occasion}
                </span>
              </div>
              <h1 className="serif text-6xl md:text-7xl font-bold text-white mb-6 tracking-tight leading-none">
                {recipe.title}
              </h1>
              <div className="flex items-center gap-12">
                <div className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-widest text-gold bg-black/40 backdrop-blur-md px-6 py-3 rounded-2xl border border-white/10">
                  <Clock className="w-5 h-5" /> 
                  <span>{recipe.cookingTime}</span>
                </div>
                <div className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-widest text-gray-300 bg-black/40 backdrop-blur-md px-6 py-3 rounded-2xl border border-white/10">
                  <Utensils className="w-5 h-5" /> 
                  <span>Serves 8-10</span>
                </div>
              </div>
            </div>

            <div className="absolute top-8 right-8 flex flex-col gap-4">
              <button className="p-4 glass rounded-full hover:bg-gold hover:text-black transition-all group">
                <Heart className="w-6 h-6 group-hover:fill-current" />
              </button>
              <button className="p-4 glass rounded-full hover:bg-gold hover:text-black transition-all">
                <Share2 className="w-6 h-6" />
              </button>
            </div>
          </motion.div>
        </div>

        {/* Content Section */}
        <div className="lg:col-span-8">
          {isLocked ? (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="glass rounded-[3rem] p-16 text-center relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-12 opacity-5">
                <Lock className="w-48 h-48" />
              </div>
              <Lock className="w-20 h-20 mx-auto mb-8 text-gold" />
              <h2 className="serif text-4xl font-bold mb-6">Master the Craft</h2>
              <p className="text-gray-400 max-w-md mx-auto mb-10 text-lg leading-relaxed">
                Unlock detailed measurements, centuries-old tribal secrets, and executive chef techniques for this authentic masterpiece.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-12 max-w-2xl mx-auto">
                {[
                  { label: 'Video Guide', desc: 'Step-by-step 4K' },
                  { label: 'Spice Meter', desc: 'Exact milligram' },
                  { label: 'Pairing', desc: 'Drink suggestions' }
                ].map((perk, i) => (
                  <div key={i} className="p-4 rounded-2xl bg-white/5 border border-white/5">
                    <p className="text-gold text-[10px] font-bold uppercase tracking-widest mb-1">{perk.label}</p>
                    <p className="text-xs text-gray-500">{perk.desc}</p>
                  </div>
                ))}
              </div>
              <div className="flex flex-col gap-4 max-w-sm mx-auto">
                <button 
                  onClick={() => {
                    if (!userData) navigate('/auth');
                    else if (config.publicKey.includes('xxxx')) {
                      // Simulate success directly for demo
                      onSuccess({ reference: 'demo_' + Date.now() });
                    } else {
                      initializePayment({ onSuccess, onClose });
                    }
                  }}
                  className="w-full py-5 bg-terracotta text-white font-bold rounded-2xl shadow-2xl hover:bg-[#8A3426] transition-transform hover:scale-[1.02] active:scale-95 text-lg"
                >
                  {config.publicKey.includes('xxxx') ? 'Simulate Unlock (Demo)' : 'Access Premium Insights ₦5,000'}
                </button>
              </div>
              <p className="mt-6 text-[10px] text-gray-600 uppercase tracking-widest font-bold">
                {config.publicKey.includes('xxxx') ? 'DEVELOPMENT MODE: Simulated Transaction' : 'Encrypted via Paystack Security'}
              </p>
            </motion.div>
          ) : (
            <div className="space-y-16">
              <section>
                <div className="flex items-center gap-4 mb-10">
                  <span className="text-[10px] font-bold text-gold uppercase tracking-[0.4em]">Procedure</span>
                  <div className="h-[1px] flex-1 bg-white/5"></div>
                </div>
                <div className="space-y-10">
                  {recipe.instructions.map((step, idx) => (
                    <div key={idx} className="flex gap-10 group">
                      <div className="shrink-0 w-14 h-14 rounded-2xl glass flex items-center justify-center serif font-bold text-gold text-2xl group-hover:bg-gold group-hover:text-black transition-all">
                        {idx + 1}
                      </div>
                      <p className="text-gray-400 leading-relaxed pt-2 text-xl serif italic">
                        {step}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}
        </div>

        {/* Sidebar: Ingredients */}
        <div className="lg:col-span-4">
          <div className="glass rounded-[3rem] p-10 sticky top-24">
            <h3 className="serif text-2xl font-bold mb-8 text-white flex items-center gap-3">
              <Utensils className="w-6 h-6 text-gold" /> Provisions
            </h3>
            <div className={`space-y-6 ${isLocked ? 'blur-md select-none pointer-events-none' : ''}`}>
              {recipe.ingredients.length > 0 ? (
                recipe.ingredients.map((ing, idx) => (
                  <label key={idx} className="flex items-start gap-4 cursor-pointer group">
                    <div className="mt-1.5 w-5 h-5 rounded border border-white/20 flex items-center justify-center transition-colors group-hover:border-gold">
                      <CheckCircle2 className="w-3 h-3 text-gold opacity-0 group-hover:opacity-100" />
                    </div>
                    <span className="text-gray-400 font-medium text-lg leading-snug group-hover:text-gold transition-colors">{ing}</span>
                  </label>
                ))
              ) : (
                 <p className="text-gray-500 italic">Ingredient list requires Premium clearance.</p>
              )}
            </div>
            
            <button className="w-full mt-12 py-4 px-6 glass rounded-2xl text-gold font-bold uppercase tracking-widest text-[11px] hover:bg-gold hover:text-black transition-all">
              Save to Recipe Book
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
