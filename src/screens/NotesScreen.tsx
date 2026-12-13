import React, { useState } from 'react';
import { Check, CheckSquare, Plus, Trash2 } from 'lucide-react';
import { LiquidGlassBadge, LiquidGlassCard } from '../components/LiquidGlass';
import type { TodoItem } from '../types/budget';

interface NotesScreenProps {
  todos: TodoItem[];
  onAddTodo: (text: string) => void;
  onToggleTodo: (id: string) => void;
  onDeleteTodo: (id: string) => void;
}

export function NotesScreen({
  todos,
  onAddTodo,
  onToggleTodo,
  onDeleteTodo,
}: NotesScreenProps) {
  const [newTask, setNewTask] = useState('');
  const completedCount = todos.filter((t) => t.isDone).length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    onAddTodo(newTask);
    setNewTask('');
  };

  return (
    <div className="animate-tab-in">
      <LiquidGlassCard testId="todo_section" className="p-4 space-y-3.5">
        {/* Header */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <LiquidGlassBadge tintHex="#590907" className="w-7 h-7 rounded-full">
              <CheckSquare className="w-3.5 h-3.5" />
            </LiquidGlassBadge>
            <h2 className="text-xs font-bold tracking-wider text-[var(--text-secondary)] uppercase">
              SHOPPING / NOTES LIST
            </h2>
          </div>

          <LiquidGlassBadge tintHex="#590907" className="px-2.5 py-1 text-[11px] font-bold">
            {completedCount}/{todos.length} DONE
          </LiquidGlassBadge>
        </div>

        {/* Add Task Form */}
        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <input
            type="text"
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            placeholder="Buy groceries, pay electricity bill..."
            data-testid="new_todo_input"
            className="flex-1 px-3 py-2.5 rounded-xl text-sm bg-[var(--bg-surface-muted)] border border-[var(--border-glass)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/60 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
          />
          <button
            type="submit"
            aria-label="Add task"
            data-testid="add_todo_btn"
            className="press-scale h-[42px] px-3.5 rounded-xl bg-[var(--accent-primary)] text-white flex items-center justify-center shrink-0"
          >
            <Plus className="w-5 h-5" />
          </button>
        </form>

        {/* Checklist Items */}
        {todos.length === 0 ? (
          <div className="py-10 text-center">
            <p className="text-xs text-[var(--text-secondary)]">
              No notes or financial tasks yet. Add an item above!
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {todos.map((item) => (
              <div
                key={item.id}
                data-testid={`todo_item_${item.id}`}
                className="liquid-glass rounded-xl px-3 py-2.5 flex items-center justify-between gap-2"
              >
                <button
                  type="button"
                  onClick={() => onToggleTodo(item.id)}
                  className="flex items-center gap-2.5 flex-1 min-w-0 text-left"
                >
                  <span
                    className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                      item.isDone
                        ? 'bg-apple-green border-apple-green text-white'
                        : 'border-[var(--border-glass)] bg-transparent'
                    }`}
                  >
                    {item.isDone && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </span>
                  <span
                    className={`text-sm break-words ${
                      item.isDone
                        ? 'line-through text-[var(--text-secondary)] opacity-70'
                        : 'font-medium text-[var(--text-primary)]'
                    }`}
                  >
                    {item.text}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onDeleteTodo(item.id)}
                  aria-label={`Delete ${item.text}`}
                  data-testid={`delete_todo_${item.id}`}
                  className="press-scale p-2 rounded-lg hover:bg-red-500/15 text-apple-red shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </LiquidGlassCard>
    </div>
  );
}
