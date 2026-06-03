/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable react-hooks/purity */
"use client";
import { useState, useRef, useEffect } from "react";
import { Message, Conversation } from "@/lib/types";
import { loadConversations, saveConversations } from "@/lib/storage";
import MessageBubble from "./MessageBubble";
import ChatInput from "./ChatInput";
import Sidebar from "./Sidebar";
import { Bot, Loader2, Menu, Sparkles } from "lucide-react";

function generateTitle(firstMessage: string) {
  return firstMessage.length > 40 ? firstMessage.slice(0, 40) + "…" : firstMessage;
}

export default function ChatWindow() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const convos = loadConversations();
    setConversations(convos);
    if (convos.length > 0) setActiveId(convos[0].id);
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [conversations, loading, activeId]);

  const activeConvo = conversations.find((c) => c.id === activeId);
  const messages = activeConvo?.messages ?? [];

  const updateConvo = (id: string, msgs: Message[]) => {
    setConversations((prev) => {
      const updated = prev.map((c) =>
        c.id === id ? { ...c, messages: msgs, updatedAt: new Date() } : c
      );
      saveConversations(updated);
      return updated;
    });
  };

  const handleNew = () => {
    const newConvo: Conversation = {
      id: Date.now().toString(),
      title: "New Chat",
      messages: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    setConversations((prev) => {
      const updated = [newConvo, ...prev];
      saveConversations(updated);
      return updated;
    });
    setActiveId(newConvo.id);
  };

  const handleDelete = (id: string) => {
    setConversations((prev) => {
      const updated = prev.filter((c) => c.id !== id);
      saveConversations(updated);
      return updated;
    });
    if (activeId === id) setActiveId(conversations.find((c) => c.id !== id)?.id ?? null);
  };

  const handleSend = async (text: string) => {
    let currentId = activeId;

    if (!currentId) {
      const newConvo: Conversation = {
        id: Date.now().toString(),
        title: generateTitle(text),
        messages: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      setConversations((prev) => {
        const updated = [newConvo, ...prev];
        saveConversations(updated);
        return updated;
      });
      setActiveId(newConvo.id);
      currentId = newConvo.id;
    }

    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      content: text,
      timestamp: new Date(),
    };

    const currentMsgs = conversations.find((c) => c.id === currentId)?.messages ?? [];
    const newMsgs = [...currentMsgs, userMsg];

    // Update title on first message
    setConversations((prev) => {
      const updated = prev.map((c) =>
        c.id === currentId
          ? { ...c, messages: newMsgs, updatedAt: new Date(), title: c.messages.length === 0 ? generateTitle(text) : c.title }
          : c
      );
      saveConversations(updated);
      return updated;
    });

    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: newMsgs }),
      });
      const data = await res.json();
      const assistantMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: data.reply || "No response.",
        timestamp: new Date(),
      };
      updateConvo(currentId!, [...newMsgs, assistantMsg]);
    } catch {
      updateConvo(currentId!, [
        ...newMsgs,
        { id: "err", role: "assistant", content: "Error reaching server.", timestamp: new Date() },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const suggestions = [
    "Show a bar chart of monthly revenue Jan–Jun",
    "Compare React vs Vue vs Angular in a table",
    "Explain how neural networks work with examples",
    "Create a markdown report on climate change",
  ];

  return (
    <div className="flex h-screen bg-zinc-900 text-zinc-100 overflow-hidden">
      {/* Sidebar */}
      {sidebarOpen && (
        <Sidebar
          conversations={conversations}
          activeId={activeId}
          onSelect={(id) => setActiveId(id)}
          onNew={handleNew}
          onDelete={handleDelete}
          onClose={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Chat */}
      <div className="flex flex-col flex-1 min-w-0">
        {/* Topbar */}
        <div className="flex items-center gap-3 px-5 py-4 border-b border-zinc-800">
          <button
            onClick={() => setSidebarOpen((o) => !o)}
            className="text-zinc-400 hover:text-zinc-200 transition-colors"
          >
            <Menu size={18} />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-indigo-500 flex items-center justify-center">
              <Bot size={14} />
            </div>
            <span className="font-semibold text-sm">AI Assistant</span>
          </div>
          <span className="ml-auto flex items-center gap-1.5 text-xs text-emerald-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Online
          </span>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full gap-6 text-center max-w-xl mx-auto">
              <div className="w-14 h-14 rounded-2xl bg-zinc-800 flex items-center justify-center">
                <Sparkles size={24} className="text-indigo-400" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-zinc-200 mb-1">What can I help with?</h2>
                <p className="text-zinc-500 text-sm">Ask anything — I can respond with rich text, tables, and charts.</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full">
                {suggestions.map((s) => (
                  <button
                    key={s}
                    onClick={() => handleSend(s)}
                    className="text-left px-4 py-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs text-zinc-300
                      border border-zinc-700 hover:border-zinc-600 transition-all"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg) => (
            <MessageBubble key={msg.id} message={msg} />
          ))}

          {loading && (
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-8 rounded-full bg-zinc-700 flex items-center justify-center">
                <Bot size={14} />
              </div>
              <div className="bg-zinc-800 px-4 py-3 rounded-2xl rounded-tl-sm">
                <Loader2 size={14} className="animate-spin text-zinc-400" />
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="px-6 pb-6 pt-2">
          <ChatInput onSend={handleSend} disabled={loading} />
          <p className="text-center text-xs text-zinc-600 mt-2">Enter to send · Shift+Enter for new line</p>
        </div>
      </div>
    </div>
  );
}