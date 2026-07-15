import { createClient } from '@supabase/supabase-js';

const normalizeEnvValue = (value: unknown) => String(value ?? '').trim().replace(/^['"]|['"]$/g, '');

const supabaseUrl = normalizeEnvValue(import.meta.env.VITE_SUPABASE_URL);
const supabaseAnonKey = normalizeEnvValue(import.meta.env.VITE_SUPABASE_ANON_KEY);

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables. Check .env for VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

export type Category = {
  id: number;
  user_id: string;
  name: string;
};

export type Todo = {
  id: string;
  created_at: string;
  title: string;
  is_done: boolean;
  user_id: string;
  category_id: number | null;
};

export type TodoWithCategory = Todo & {
  category: { name: string } | null;
};
