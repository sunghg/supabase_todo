import { useState } from 'react';
import { Plus, Trash2, Tag } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Category, TodoWithCategory } from '../lib/supabase';

type Props = {
  categories: Category[];
  todos: TodoWithCategory[];
  onCategoriesChange: () => void;
};

export default function CategoryManager({ categories, todos, onCategoriesChange }: Props) {
  const [newName, setNewName] = useState('');
  const [error, setError] = useState<string | null>(null);

  const countFor = (id: number) => todos.filter((t) => t.category_id === id).length;

  const handleAdd = async () => {
    const name = newName.trim();
    if (!name) return;
    const exists = categories.some((c) => c.name.toLowerCase() === name.toLowerCase());
    if (exists) {
      setError('이미 존재하는 카테고리입니다.');
      return;
    }
    setError(null);
    const { error } = await supabase.from('categories').insert({ name });
    if (error) {
      setError(error.message);
      return;
    }
    setNewName('');
    onCategoriesChange();
  };

  const handleDelete = async (id: number) => {
    await supabase.from('categories').delete().eq('id', id);
    onCategoriesChange();
  };

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
          placeholder="새 카테고리 이름"
          className="flex-1 px-3 py-2 bg-slate-800/50 border border-white/10 rounded-lg text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400 transition-colors"
        />
        <button
          onClick={handleAdd}
          className="px-3 py-2 bg-emerald-500/20 text-emerald-400 rounded-lg hover:bg-emerald-500/30 transition-colors flex items-center gap-1 text-sm font-medium"
        >
          <Plus className="w-4 h-4" />
          추가
        </button>
      </div>
      {error && <p className="text-xs text-rose-400">{error}</p>}
      <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
        {categories.length === 0 && (
          <p className="text-xs text-slate-500 text-center py-2">카테고리가 없습니다</p>
        )}
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="flex items-center justify-between px-3 py-2 bg-slate-800/40 rounded-lg group hover:bg-slate-800/70 transition-colors"
          >
            <div className="flex items-center gap-2 min-w-0">
              <Tag className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              <span className="text-sm text-slate-200 truncate">{cat.name}</span>
              <span className="text-xs text-slate-500 bg-slate-700/50 px-1.5 py-0.5 rounded shrink-0">
                {countFor(cat.id)}
              </span>
            </div>
            <button
              onClick={() => handleDelete(cat.id)}
              className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-rose-400 transition-all"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
