import React from 'react';
import { Link } from 'react-router-dom';
import { Recipe } from '../types';
import { Clock, Users, Flame, Lock, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';

interface RecipeCardProps {
  recipe: Recipe;
  index: number;
}

export default function RecipeCard({ recipe, index }: RecipeCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
    >
      <Link 
        to={`/recipe/${recipe.id}`}
        className="group block relative glass rounded-[2.5rem] overflow-hidden border-white/5 hover:border-gold/30 transition-all duration-500 h-full"
      >
        <div className="absolute inset-0 bg-cover bg-center opacity-20 grayscale group-hover:grayscale-0 group-hover:opacity-40 transition-all duration-700" 
             style={{ backgroundImage: `url(${recipe.image})` }}></div>
        
        <div className="relative z-10 p-8 flex flex-col h-full min-h-[280px]">
          <div className="flex justify-between items-start mb-4">
            <span className="text-[10px] uppercase font-bold text-gray-500 tracking-[0.2em]">
              {recipe.tribe} Origin
            </span>
            {recipe.isPremium && (
               <Lock className="w-4 h-4 text-gold" />
            )}
          </div>
          
          <h3 className="serif text-3xl font-bold mb-3 text-white group-hover:text-gold transition-colors">
            {recipe.title}
          </h3>
          
          <p className="text-xs text-gray-400 mb-6 leading-relaxed line-clamp-3">
            {recipe.description}
          </p>
          
          <div className="mt-auto flex justify-between items-center pt-6 border-t border-white/5">
            <div className="flex items-center space-x-4">
               <span className="text-[10px] font-mono text-gold font-bold tracking-widest">{recipe.cookingTime.toUpperCase()}</span>
               <span className="text-[10px] text-gray-600 font-bold uppercase tracking-widest">🔥 {recipe.occasion}</span>
            </div>
            <div className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center hover:bg-gold hover:text-black hover:border-gold transition-all">
               <ArrowRight className="w-5 h-5" />
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
