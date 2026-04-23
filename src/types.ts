export interface Recipe {
  id: string;
  title: string;
  description: string;
  ingredients: string[];
  instructions: string[];
  tribe: 'Yoruba' | 'Igbo' | 'Hausa' | 'General';
  cookingTime: string;
  occasion: 'Owambe' | 'Casual' | 'Traditional' | 'Breakfast';
  isPremium: boolean;
  image: string;
  createdAt?: string;
}

export interface UserData {
  uid: string;
  email: string;
  displayName: string;
  role: 'user' | 'admin';
  subscriptionStatus: 'free' | 'premium';
  savedRecipes: string[];
}

export interface Transaction {
  id: string;
  userId: string;
  amount: number;
  status: string;
  reference: string;
  createdAt: string;
}
