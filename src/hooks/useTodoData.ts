import { useCallback, useEffect, useState } from 'react';
import { supabase, type Category, type TodoWithCategory } from '../lib/supabase';

export function useTodoData(userId: string | undefined) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [todos, setTodos] = useState<TodoWithCategory[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCategories = useCallback(async () => {
    if (!userId) return;
    const { data } = await supabase
      .from('categories')
      .select('id, user_id, name')
      .order('name');
    if (data) setCategories(data as Category[]);
  }, [userId]);

  const fetchTodos = useCallback(async () => {
    if (!userId) return;
    const { data } = await supabase
      .from('todos')
      .select('id, created_at, title, is_done, user_id, category_id, category(name)')
      .order('created_at', { ascending: false });
    if (data) setTodos(data.map((t: { category?: { name: string }[] | null }) => ({ ...t, category: Array.isArray(t.category) ? t.category[0] ?? null : t.category ?? null })) as TodoWithCategory[]);
  }, [userId]);

  const refresh = useCallback(async () => {
    await Promise.all([fetchCategories(), fetchTodos()]);
    setLoading(false);
  }, [fetchCategories, fetchTodos]);

  useEffect(() => {
    if (!userId) {
      setCategories([]);
      setTodos([]);
      setLoading(false);
      return;
    }
    refresh();
  }, [userId, refresh]);

  // Realtime subscriptions
  useEffect(() => {
    if (!userId) return;

    const channel = supabase
      .channel('todos-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'todos', filter: `user_id=eq.${userId}` }, () => {
        fetchTodos();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'categories', filter: `user_id=eq.${userId}` }, () => {
        fetchCategories();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, fetchTodos, fetchCategories]);

  return { categories, todos, setTodos, setCategories, loading, refresh };
}
