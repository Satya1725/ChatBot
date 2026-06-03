"use client";
import { Conversation } from "@/lib/types";
import { MessageSquare, Plus, Trash2, X, Clock } from "lucide-react";

interface Props {
  conversations: Conversation[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onNew: () => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}

export default function Sidebar({ conversations, activeId, onSelect, onNew, onDelete, onClose }: Props) {
  const sorted = [...conversations].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );

  const formatDate = (date: Date) => {
    const d = new Date(date);
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - d.getTime()) / 86400000);
    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays}d ago`;
    return d.toLocaleDateString();
  };

  return (
    <div className="flex flex-col h-full bg-zinc-950 border-r border-zinc-800 w-72">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-4 border-b border-zinc-800">
        <div className="flex items-center gap-2">
          <Clock size={14} className="text-indigo-400" />
          <span className="text-sm font-semibold text-zinc-200">History</span>
        </div>
        <button onClick={onClose} className="text-zinc-500 hover:text-zinc-300 transition-colors lg:hidden">
          <X size={16} />
        </button>
      </div>

      {/* New Chat */}
      <div className="px-3 py-3">
        <button
          onClick={onNew}
          className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-400
            text-white text-sm font-medium transition-colors"
        >
          <Plus size={15} />
          New Chat
        </button>
      </div>

      {/* Conversations */}
      <div className="flex-1 overflow-y-auto px-3 pb-4 space-y-1">
        {sorted.length === 0 && (
          <div className="text-center py-8 text-zinc-600 text-xs">No conversations yet</div>
        )}
        {sorted.map((convo) => (
          <div
            key={convo.id}
            onClick={() => onSelect(convo.id)}
            className={`group flex items-start gap-2 px-3 py-2.5 rounded-xl cursor-pointer transition-colors
              ${activeId === convo.id ? "bg-zinc-800" : "hover:bg-zinc-900"}`}
          >
            <MessageSquare size={13} className="text-zinc-500 mt-0.5 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-zinc-300 truncate">{convo.title}</p>
              <p className="text-[10px] text-zinc-600 mt-0.5">{formatDate(convo.updatedAt)}</p>
            </div>
            <button
              onClick={(e) => { e.stopPropagation(); onDelete(convo.id); }}
              className="opacity-0 group-hover:opacity-100 text-zinc-600 hover:text-red-400 transition-all flex-shrink-0"
            >
              <Trash2 size={12} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}