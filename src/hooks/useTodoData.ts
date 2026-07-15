import { useCallback, useEffect, useState } from 'react';
import { supabase, type Category, type Todo, type TodoWithCategory } from '../lib/supabase';

export function useTodoData(userId: string | undefined) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [todos, setTodos] = useState<TodoWithCategory[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCategories = useCallback(async () => {
    if (!userId) return [] as Category[];

    const { data, error } = await supabase
      .from('categories')
      .select('id, user_id, name')
      .order('name');

    if (error) {
      console.error('fetchCategories error:', error);
      return [] as Category[];
    }

    return (data ?? []) as Category[];
  }, [userId]);

  const fetchTodos = useCallback(async () => {
    if (!userId) return [] as Todo[];

    const { data, error } = await supabase
      .from('todos')
      .select('id, created_at, title, is_done, user_id, category_id')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('fetchTodos error:', error);
      return [] as Todo[];
    }

    return (data ?? []) as Todo[];
  }, [userId]);

  const refresh = useCallback(async () => {
    if (!userId) {
      setCategories([]);
      setTodos([]);
      setLoading(false);
      return;
    }

    const [nextCategories, nextTodos] = await Promise.all([fetchCategories(), fetchTodos()]);
    const categoryMap = new Map(nextCategories.map((category) => [category.id, category]));

    setCategories(nextCategories);
    setTodos(
      nextTodos.map((todo) => ({
        ...todo,
        category: todo.category_id !== null ? categoryMap.get(todo.category_id) ?? null : null,
      }))
    );
    setLoading(false);
  }, [fetchCategories, fetchTodos, userId]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  // Realtime subscriptions
  useEffect(() => {
    if (!userId) return;

    const channel = supabase
      .channel('todos-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'todos', filter: `user_id=eq.${userId}` }, () => {
        void refresh();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'categories', filter: `user_id=eq.${userId}` }, () => {
        void refresh();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, refresh]);

  return { categories, todos, setTodos, setCategories, loading, refresh };
}
