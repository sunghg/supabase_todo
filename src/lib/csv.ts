import type { TodoWithCategory } from '../lib/supabase';

export function exportCsv(todos: TodoWithCategory[], filename: string) {
  const header = ['제목', '완료여부', '카테고리', '생성일시'];
  const rows = todos.map((t) => [
    escapeCsv(t.title),
    t.is_done ? '완료' : '미완료',
    escapeCsv(t.category?.name ?? '카테고리 없음'),
    new Date(t.created_at).toLocaleString('ko-KR'),
  ]);
  const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const bom = '\uFEFF';
  const blob = new Blob([bom + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function escapeCsv(value: string): string {
  if (value.includes(',') || value.includes('"') || value.includes('\n')) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}
