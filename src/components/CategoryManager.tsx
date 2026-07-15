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
    <div className="space-y-4">
      <div className="flex gap-2">
        <input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
          placeholder="새 카테고리 이름"
          className="flex-1 rounded-lg border border-[#d9d4cc] bg-white px-3 py-2 text-sm text-[#191919] placeholder-[#756f67] shadow-sm focus:border-[#2f6754] focus:outline-none"
        />
        <button
          onClick={handleAdd}
          className="inline-flex items-center gap-1 rounded-lg border border-[#191919] bg-[#191919] px-3 py-2 text-sm font-semibold text-white transition-colors hover:opacity-90"
        >
          <Plus className="w-4 h-4" />
          추가
        </button>
      </div>
      {error && <p className="text-xs text-[#a54b43]">{error}</p>}
      <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
        {categories.length === 0 && (
          <p className="rounded-[16px] border border-[#d9d4cc] bg-[#f7f5f1] p-3 text-center text-xs text-[#756f67]">카테고리가 없습니다</p>
        )}
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="flex items-center justify-between rounded-[16px] border border-[#d9d4cc] bg-white/90 px-3 py-2 shadow-[0_12px_24px_rgba(31,29,25,0.06)] transition-colors hover:border-[#aaa39a]"
          >
            <div className="flex items-center gap-2 min-w-0">
              <Tag className="w-3.5 h-3.5 text-[#756f67] shrink-0" />
              <span className="truncate text-sm text-[#191919]">{cat.name}</span>
              <span className="rounded-full bg-[#f0ede7] px-2 py-0.5 text-xs font-semibold text-[#5f574f]">
                {countFor(cat.id)}
              </span>
            </div>
            <button
              onClick={() => handleDelete(cat.id)}
              className="text-[#756f67] transition-colors hover:text-[#a54b43]"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
