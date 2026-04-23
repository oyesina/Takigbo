import React from 'react';
import { collection, query, getDocs, where, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Recipe } from '../types';
import RecipeCard from '../components/RecipeCard';
import { Link } from 'react-router-dom';
import { Search, Filter, Utensils, Clock } from 'lucide-react';
import { motion } from 'motion/react';
import Chatbot from '../components/Chatbot';

const TRIBES = ['All', 'Yoruba', 'Igbo', 'Hausa', 'General'];
const OCCASIONS = ['All', 'Owambe', 'Casual', 'Traditional', 'Breakfast'];

const INITIAL_RECIPES: Partial<Recipe>[] = [
  {
    id: 'jollof-rice',
    title: 'Party Jollof Rice',
    description: 'The legendary smoky Nigerian Party Jollof. Perfect for any Owambe.',
    tribe: 'General',
    cookingTime: '1h 30m',
    occasion: 'Owambe',
    isPremium: false,
    image: 'https://images.unsplash.com/photo-1604329760661-e71dc83f8f26?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 'egusi-soup',
    title: 'Egusi Soup',
    description: 'Rich, melon seed soup with spinach and assorted meats.',
    tribe: 'Igbo',
    cookingTime: '1h',
    occasion: 'Traditional',
    isPremium: false,
    image: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 'efo-riro',
    title: 'Efo Riro',
    description: 'Yoruba-style rich vegetable soup packed with nutrients and soul.',
    tribe: 'Yoruba',
    cookingTime: '45m',
    occasion: 'Casual',
    isPremium: true,
    image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&q=80&w=800'
  }
];

export default function Home() {
  const [recipes, setRecipes] = React.useState<Recipe[]>([]);
  const [search, setSearch] = React.useState('');
  const [selectedTribe, setSelectedTribe] = React.useState('All');
  const [selectedOccasion, setSelectedOccasion] = React.useState('All');
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const q = query(collection(db, 'recipes'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      if (snapshot.empty) {
        setRecipes(INITIAL_RECIPES as Recipe[]);
      } else {
        const recipeData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Recipe[];
        setRecipes(recipeData);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const filteredRecipes = recipes.filter(r => {
    const matchesSearch = r.title.toLowerCase().includes(search.toLowerCase()) || 
                         r.description.toLowerCase().includes(search.toLowerCase());
    const matchesTribe = selectedTribe === 'All' || r.tribe === selectedTribe;
    const matchesOccasion = selectedOccasion === 'All' || r.occasion === selectedOccasion;
    return matchesSearch && matchesTribe && matchesOccasion;
  });

  return (
    <div className="p-6 lg:p-10 space-y-12">
      {/* Hero Section */}
      <section className="relative h-[500px] rounded-[2.5rem] overflow-hidden group border border-white/10 shadow-2xl">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1610440042657-612c34d95e9f?auto=format&fit=crop&w=1600&q=80')] bg-cover bg-center transition-transform duration-700 group-hover:scale-105"></div>
        <div className="absolute inset-0 card-gradient"></div>
        <div className="absolute bottom-0 p-8 lg:p-12 w-full">
          <div className="flex items-center space-x-2 mb-4">
            <span className="bg-terracotta px-3 py-1 rounded text-[10px] font-bold uppercase tracking-wider text-white">Recipe of the Day</span>
            <span className="px-3 py-1 rounded text-[10px] font-bold uppercase tracking-wider text-gold border border-gold/40 glass">Premium Unlock</span>
          </div>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="serif text-5xl md:text-6xl font-bold text-white mb-6 leading-tight tracking-tight"
          >
            The Ultimate Smokey<br/><span className="text-gold italic">Party Jollof Rice</span>
          </motion.h1>
          <div className="flex flex-wrap items-center gap-8 text-sm text-gray-400">
            <div className="flex items-center font-medium uppercase tracking-widest text-[11px]"><Clock className="w-4 h-4 mr-2 text-gold" /> 1h 45m</div>
            <div className="flex items-center font-medium uppercase tracking-widest text-[11px]"><Utensils className="w-4 h-4 mr-2 text-gold" /> Serves 8-10</div>
            <div className="flex items-center font-medium uppercase tracking-widest text-[11px]">🔥 Occasion: Owambe</div>
            <Link to="/recipe/jollof-rice" className="px-8 py-3 bg-white text-black font-bold rounded-xl hover:bg-gold transition-all">Start Cooking</Link>
          </div>
        </div>
      </section>

      {/* Tribe Filters */}
      <section>
        <h2 className="text-[10px] uppercase tracking-[0.3em] text-gray-500 font-bold mb-6">Explore by Tribe</h2>
        <div className="flex flex-wrap gap-4">
          {TRIBES.map(t => (
            <button
              key={t}
              onClick={() => setSelectedTribe(t)}
              className={`tribe-pill font-bold tracking-widest uppercase text-[10px] ${
                selectedTribe === t ? 'tribe-pill-active' : ''
              }`}
            >
              {t === 'All' ? 'All Origins' : t}
            </button>
          ))}
        </div>
      </section>

      {/* Results Grid */}
      <div className="space-y-6">
        <h2 className="text-[10px] uppercase tracking-[0.3em] text-gray-500 font-bold">Recommended for You</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
          {filteredRecipes.map((recipe, idx) => (
            <div key={recipe.id}>
              <RecipeCard recipe={recipe} index={idx} />
            </div>
          ))}
        </div>
      </div>

      {filteredRecipes.length === 0 && (
        <div className="text-center py-24 glass rounded-[3rem]">
          <p className="text-xl text-gray-500 serif">Our spice racks are empty for this search. Try another tribe.</p>
        </div>
      )}
      <Chatbot />
    </div>
  );
}
