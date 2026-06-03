"use client";
import { useState, useRef } from "react";
import { Send } from "lucide-react";

interface Props {
  onSend: (text: string) => void;
  disabled?: boolean;
}

export default function ChatInput({ onSend, disabled }: Props) {
  const [text, setText] = useState("");
  const ref = useRef<HTMLTextAreaElement>(null);

  const handleSend = () => {
    if (!text.trim() || disabled) return;
    onSend(text.trim());
    setText("");
    if (ref.current) ref.current.style.height = "auto";
  };

  return (
    <div className="flex items-end gap-3 bg-zinc-800 border border-zinc-700 rounded-2xl px-4 py-3">
      <textarea
        ref={ref}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
        onInput={() => {
          if (ref.current) {
            ref.current.style.height = "auto";
            ref.current.style.height = Math.min(ref.current.scrollHeight, 160) + "px";
          }
        }}
        placeholder="Ask anything... try 'show a bar chart of monthly sales'"
        rows={1}
        disabled={disabled}
        className="flex-1 bg-transparent text-zinc-100 placeholder-zinc-500 resize-none outline-none text-sm leading-relaxed"
      />
      <button
        onClick={handleSend}
        disabled={!text.trim() || disabled}
        className="flex-shrink-0 w-8 h-8 rounded-xl bg-indigo-500 hover:bg-indigo-400
          disabled:bg-zinc-700 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
      >
        <Send size={14} className="text-white" />
      </button>
    </div>
  );
}