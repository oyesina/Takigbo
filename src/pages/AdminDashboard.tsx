import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area 
} from 'recharts';
import { Users, CreditCard, TrendingUp, DollarSign, Plus, Trash2, Edit2, X, Image as ImageIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { collection, query, getDocs, addDoc, deleteDoc, doc, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Recipe } from '../types';

const MOCK_ANALYTICS = [
  { name: 'Jan', revenue: 120000, users: 45 },
  { name: 'Feb', revenue: 210000, users: 82 },
  { name: 'Mar', revenue: 180000, users: 60 },
  { name: 'Apr', revenue: 250000, users: 110 },
  { name: 'May', revenue: 320000, users: 140 },
  { name: 'Jun', revenue: 450000, users: 200 },
];

export default function AdminDashboard() {
  const [recipes, setRecipes] = React.useState<Recipe[]>([]);
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(true);
  
  // New Recipe State
  const [newRecipe, setNewRecipe] = React.useState({
    title: '',
    description: '',
    tribe: 'General',
    cookingTime: '',
    occasion: 'Casual',
    isPremium: false,
    image: '',
    ingredients: '',
    instructions: ''
  });

  React.useEffect(() => {
    const q = query(collection(db, 'recipes'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const recipeData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Recipe[];
      setRecipes(recipeData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleAddRecipe = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, 'recipes'), {
        ...newRecipe,
        ingredients: newRecipe.ingredients.split('\n').filter(i => i.trim()),
        instructions: newRecipe.instructions.split('\n').filter(i => i.trim()),
        createdAt: new Date().toISOString()
      });
      setIsModalOpen(false);
      setNewRecipe({
        title: '',
        description: '',
        tribe: 'General',
        cookingTime: '',
        occasion: 'Casual',
        isPremium: false,
        image: '',
        ingredients: '',
        instructions: ''
      });
    } catch (error) {
      console.error('Error adding recipe:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this recipe from the registry?')) {
      await deleteDoc(doc(db, 'recipes', id));
    }
  };

  return (
    <div className="p-6 lg:p-10 space-y-12">
      <div className="flex flex-col md:flex-row items-center justify-between gap-8 mb-4">
        <div>
          <h1 className="serif text-5xl font-bold text-white mb-3">Kitchen Registry</h1>
          <p className="text-gray-500 font-medium tracking-wide">Monitoring tribal culinary engagements and platform growth.</p>
        </div>
        <div className="flex gap-4">
          <button className="px-8 py-3 glass rounded-xl font-bold text-[10px] uppercase tracking-[0.2em] text-gray-400 hover:text-white transition-all">
            Audit Export
          </button>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="px-8 py-3 bg-terracotta text-white rounded-xl flex items-center gap-3 font-bold text-[10px] uppercase tracking-[0.2em] hover:bg-[#8A3426] transition-all shadow-2xl"
          >
            <Plus className="w-4 h-4" />
            Scribe New Recipe
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {[
          { icon: Users, label: 'Tribal Explorers', value: '1,284', delta: '+12%', color: 'text-gold' },
          { icon: DollarSign, label: 'Royal Treasury', value: '₦1.4M', delta: '+24%', color: 'text-terracotta' },
          { icon: CreditCard, label: 'Pro Bloodline', value: '342', delta: '+8%', color: 'text-forest' },
          { icon: TrendingUp, label: 'Soul Engagement', value: '68%', delta: '+5%', color: 'text-white' },
        ].map((stat, idx) => (
          <motion.div 
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="glass p-8 rounded-[2.5rem] relative group overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-16 h-16 opacity-5">
               <stat.icon className="w-full h-full" />
            </div>
            <p className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.3em] mb-4">{stat.label}</p>
            <div className="flex items-end justify-between relative z-10">
              <h4 className="serif text-4xl font-bold text-white mb-0">{stat.value}</h4>
              <span className={`text-[10px] font-bold uppercase tracking-widest ${stat.color}`}>{stat.delta}</span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Recipe Management Table */}
      <section className="glass rounded-[3rem] overflow-hidden">
        <div className="p-8 border-b border-white/5 flex items-center justify-between">
          <h3 className="serif text-2xl font-bold text-white">Culinary Registry</h3>
          <span className="text-[10px] font-bold uppercase tracking-widest text-gray-500">{recipes.length} Active Dishes</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-white/5">
                <th className="px-8 py-4 text-[10px] font-bold uppercase tracking-widest text-gray-400">Dish</th>
                <th className="px-8 py-4 text-[10px] font-bold uppercase tracking-widest text-gray-400">Tribe</th>
                <th className="px-8 py-4 text-[10px] font-bold uppercase tracking-widest text-gray-400">Status</th>
                <th className="px-8 py-4 text-[10px] font-bold uppercase tracking-widest text-gray-400 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {recipes.map((recipe) => (
                <tr key={recipe.id} className="hover:bg-white/5 transition-colors group">
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl overflow-hidden border border-white/10 shrink-0">
                        <img src={recipe.image} className="w-full h-full object-cover" alt="" />
                      </div>
                      <div>
                        <p className="font-bold text-white">{recipe.title}</p>
                        <p className="text-xs text-gray-500">{recipe.cookingTime}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <span className="text-xs font-medium text-gray-400 uppercase tracking-widest">{recipe.tribe}</span>
                  </td>
                  <td className="px-8 py-6">
                    {recipe.isPremium ? (
                      <span className="px-3 py-1 bg-gold/10 text-gold text-[9px] font-bold uppercase rounded-full border border-gold/20">Royal Content</span>
                    ) : (
                      <span className="px-3 py-1 bg-white/5 text-gray-500 text-[9px] font-bold uppercase rounded-full border border-white/10">Free Access</span>
                    )}
                  </td>
                  <td className="px-8 py-6 text-right">
                    <div className="flex items-center justify-end gap-2">
                       <button className="p-2 text-gray-500 hover:text-white transition-colors">
                        <Edit2 className="w-4 h-4" />
                       </button>
                       <button 
                         onClick={() => handleDelete(recipe.id)}
                         className="p-2 text-gray-500 hover:text-red-400 transition-colors"
                       >
                        <Trash2 className="w-4 h-4" />
                       </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {loading && (
            <div className="py-20 text-center text-gray-500 italic">Reading the scrolls...</div>
          )}
          {!loading && recipes.length === 0 && (
             <div className="py-20 text-center text-gray-500 serif italic underline decoration-gold/30">No recipes registered. Scribe the first one.</div>
          )}
        </div>
      </section>

      {/* Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 glass p-10 rounded-[3rem]">
          <div className="flex items-center justify-between mb-12">
            <h3 className="serif text-2xl font-bold text-white">Harvest Trends</h3>
            <select className="bg-white/5 border border-white/10 text-[10px] font-bold uppercase tracking-widest rounded-lg px-6 py-3 outline-none text-gray-400">
              <option>Full Moon Phase</option>
              <option>Annual Harvest</option>
            </select>
          </div>
          <div className="h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={MOCK_ANALYTICS}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#C5A059" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#C5A059" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.03)" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#6B7280', fontWeight: 600 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#6B7280', fontWeight: 600 }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#141414', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.5)' }}
                  itemStyle={{ color: '#C5A059', fontSize: '12px', fontWeight: 700 }}
                  labelStyle={{ display: 'none' }}
                  cursor={{ stroke: '#C5A059', strokeWidth: 2, strokeDasharray: '5 5' }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#C5A059" strokeWidth={5} fillOpacity={1} fill="url(#colorRevenue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 glass p-10 rounded-[3rem] flex flex-col">
          <h3 className="serif text-2xl font-bold text-white mb-10">Tribal Presence</h3>
          <div className="space-y-8 flex-1">
            {[
              { label: 'Yoruba Heartland', value: 45, color: 'bg-terracotta' },
              { label: 'Igbo Brotherhood', value: 32, color: 'bg-forest' },
              { label: 'Hausa Kingdom', value: 18, color: 'bg-gold' },
              { label: 'Minor Dialects', value: 5, color: 'bg-white/10' },
            ].map((tribe, idx) => (
              <div key={idx}>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-gray-500">{tribe.label}</span>
                  <span className="serif text-xl font-bold text-white">{tribe.value}%</span>
                </div>
                <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${tribe.value}%` }}
                    transition={{ delay: 0.5 + idx * 0.1, duration: 1.5, ease: 'easeOut' }}
                    className={`h-full ${tribe.color} rounded-full`}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Add Recipe Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-4xl max-h-[90vh] glass rounded-[3rem] shadow-4xl flex flex-col overflow-hidden"
            >
              <div className="p-8 border-b border-white/5 flex items-center justify-between bg-white/5">
                <h2 className="serif text-3xl font-bold text-white">Scribe New Secret</h2>
                <button onClick={() => setIsModalOpen(false)} className="p-3 bg-white/10 rounded-full hover:bg-white/20 transition-all">
                  <X className="w-6 h-6 text-white" />
                </button>
              </div>

              <form onSubmit={handleAddRecipe} className="flex-1 overflow-y-auto p-10 space-y-8 scrollbar-hide">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-6">
                    <div>
                      <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-3 block">Dish Title</label>
                      <input 
                        required
                        value={newRecipe.title}
                        onChange={e => setNewRecipe({...newRecipe, title: e.target.value})}
                        className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-white placeholder:text-gray-700 outline-none focus:border-gold/30 transition-all"
                        placeholder="e.g. Traditional Akara"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-3 block">Tribal Origin</label>
                      <select 
                        value={newRecipe.tribe}
                        onChange={e => setNewRecipe({...newRecipe, tribe: e.target.value})}
                        className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-white outline-none focus:border-gold/30 transition-all"
                      >
                        <option value="Yoruba">Yoruba</option>
                        <option value="Igbo">Igbo</option>
                        <option value="Hausa">Hausa</option>
                        <option value="General">General</option>
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-3 block">Cooking Time</label>
                        <input 
                          value={newRecipe.cookingTime}
                          onChange={e => setNewRecipe({...newRecipe, cookingTime: e.target.value})}
                          className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-white outline-none focus:border-gold/30"
                          placeholder="e.g. 45m"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-3 block">Occasion</label>
                        <select 
                          value={newRecipe.occasion}
                          onChange={e => setNewRecipe({...newRecipe, occasion: e.target.value})}
                          className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-white outline-none focus:border-gold/30"
                        >
                          <option value="Casual">Casual</option>
                          <option value="Owambe">Owambe</option>
                          <option value="Traditional">Traditional</option>
                          <option value="Breakfast">Breakfast</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div>
                      <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-3 block">Image Mural (URL)</label>
                      <div className="relative">
                        <ImageIcon className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                        <input 
                          required
                          value={newRecipe.image}
                          onChange={e => setNewRecipe({...newRecipe, image: e.target.value})}
                          className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 pl-12 text-white outline-none focus:border-gold/30"
                          placeholder="https://images.unsplash..."
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-3 block">Brief History</label>
                      <textarea 
                        value={newRecipe.description}
                        onChange={e => setNewRecipe({...newRecipe, description: e.target.value})}
                        className="w-full h-32 bg-white/5 border border-white/10 rounded-2xl p-4 text-white outline-none focus:border-gold/30 resize-none"
                        placeholder="The soul and story of the dish..."
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-3 block">Sacred Ingredients (one per line)</label>
                    <textarea 
                      required
                      value={newRecipe.ingredients}
                      onChange={e => setNewRecipe({...newRecipe, ingredients: e.target.value})}
                      className="w-full h-48 bg-white/5 border border-white/10 rounded-2xl p-4 text-white outline-none focus:border-gold/30 resize-none font-mono text-xs"
                      placeholder="e.g. 500g Yam Flour&#10;Palm Oil&#10;Smoked Fish"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-3 block">The Ritual (one step per line)</label>
                    <textarea 
                      required
                      value={newRecipe.instructions}
                      onChange={e => setNewRecipe({...newRecipe, instructions: e.target.value})}
                      className="w-full h-48 bg-white/5 border border-white/10 rounded-2xl p-4 text-white outline-none focus:border-gold/30 resize-none font-mono text-xs"
                      placeholder="Step 1: Boil water in a large pot&#10;Step 2: Gently whisk in the flour"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-4 bg-white/5 p-6 rounded-[2rem] border border-white/10">
                   <div className="flex-1">
                      <p className="text-sm font-bold text-white mb-1">Mark as Royal Selection (Premium)</p>
                      <p className="text-[10px] text-gray-500 uppercase tracking-wide">Locked for pro bloodline explorers</p>
                   </div>
                   <button 
                     type="button"
                     onClick={() => setNewRecipe({...newRecipe, isPremium: !newRecipe.isPremium})}
                     className={`w-14 h-8 rounded-full relative transition-all ${newRecipe.isPremium ? 'bg-gold' : 'bg-white/10'}`}
                   >
                     <motion.div 
                       animate={{ x: newRecipe.isPremium ? 24 : 4 }}
                       className="absolute top-1 left-0 w-6 h-6 rounded-full bg-white shadow-lg"
                     />
                   </button>
                </div>

                <button 
                  type="submit"
                  className="w-full bg-terracotta text-white py-5 rounded-[2rem] font-bold text-sm uppercase tracking-[0.4em] hover:bg-[#8A3426] transition-all shadow-3xl mb-8"
                >
                  Registry Update Complete
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
