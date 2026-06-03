/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Message } from "@/lib/types";
import { Bot, User } from "lucide-react";
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from "recharts";

function parseChartBlock(content: string) {
  const match = content.match(/```chart\n([\s\S]*?)\n```/);
  if (!match) return null;
  try {
    return JSON.parse(match[1]);
  } catch {
    return null;
  }
}

function ChartRenderer({ config }: { config: any }) {
  const { type, title, labels, datasets } = config;
  const data = labels.map((label: string, i: number) => {
    const point: any = { name: label };
    datasets.forEach((ds: any) => {
      point[ds.label] = ds.data[i];
    });
    return point;
  });

  const colors = datasets.map((ds: any) => ds.color || "#6366f1");

  return (
    <div className="my-4 bg-zinc-900 rounded-xl p-4 border border-zinc-700">
      {title && <p className="text-xs font-semibold text-zinc-400 mb-3 uppercase tracking-wider">{title}</p>}
      <ResponsiveContainer width="100%" height={220}>
        {type === "bar" ? (
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#3f3f46" />
            <XAxis dataKey="name" tick={{ fill: "#a1a1aa", fontSize: 11 }} />
            <YAxis tick={{ fill: "#a1a1aa", fontSize: 11 }} />
            <Tooltip contentStyle={{ background: "#18181b", border: "1px solid #3f3f46", borderRadius: 8 }} />
            <Legend />
            {datasets.map((ds: any, i: number) => (
              <Bar key={i} dataKey={ds.label} fill={colors[i]} radius={[4, 4, 0, 0]} />
            ))}
          </BarChart>
        ) : type === "line" ? (
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#3f3f46" />
            <XAxis dataKey="name" tick={{ fill: "#a1a1aa", fontSize: 11 }} />
            <YAxis tick={{ fill: "#a1a1aa", fontSize: 11 }} />
            <Tooltip contentStyle={{ background: "#18181b", border: "1px solid #3f3f46", borderRadius: 8 }} />
            <Legend />
            {datasets.map((ds: any, i: number) => (
              <Line key={i} type="monotone" dataKey={ds.label} stroke={colors[i]} strokeWidth={2} dot={{ r: 4 }} />
            ))}
          </LineChart>
        ) : (
          <PieChart>
            <Pie data={data} dataKey={datasets[0]?.label} nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
              {data.map((_: any, i: number) => (
                <Cell key={i} fill={["#6366f1","#22d3ee","#f59e0b","#10b981","#f43f5e"][i % 5]} />
              ))}
            </Pie>
            <Tooltip contentStyle={{ background: "#18181b", border: "1px solid #3f3f46", borderRadius: 8 }} />
            <Legend />
          </PieChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}

export default function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === "user";
  const chartConfig = !isUser ? parseChartBlock(message.content) : null;
  const cleanContent = message.content.replace(/```chart\n[\s\S]*?\n```/g, "").trim();

  return (
    <div className={`flex gap-3 ${isUser ? "flex-row-reverse" : "flex-row"} mb-6`}>
      <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-white
        ${isUser ? "bg-indigo-500" : "bg-zinc-700"}`}>
        {isUser ? <User size={14} /> : <Bot size={14} />}
      </div>

      <div className={`max-w-[80%] ${isUser ? "items-end" : "items-start"} flex flex-col`}>
        <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed
          ${isUser
            ? "bg-indigo-500 text-white rounded-tr-sm"
            : "bg-zinc-800 text-zinc-100 rounded-tl-sm w-full"
          }`}>
          {isUser ? (
            <p>{cleanContent}</p>
          ) : (
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                table: ({ children }) => (
                  <div className="overflow-x-auto my-3">
                    <table className="min-w-full text-xs border-collapse">{children}</table>
                  </div>
                ),
                thead: ({ children }) => <thead className="bg-zinc-700">{children}</thead>,
                th: ({ children }) => (
                  <th className="px-3 py-2 text-left text-zinc-200 font-semibold border border-zinc-600">{children}</th>
                ),
                td: ({ children }) => (
                  <td className="px-3 py-2 text-zinc-300 border border-zinc-600">{children}</td>
                ),
                tr: ({ children }) => <tr className="even:bg-zinc-750 hover:bg-zinc-700 transition-colors">{children}</tr>,
                code: ({ inline, children }: any) =>
                  inline ? (
                    <code className="bg-zinc-700 px-1.5 py-0.5 rounded text-indigo-300 text-xs font-mono">{children}</code>
                  ) : (
                    <pre className="bg-zinc-900 border border-zinc-700 rounded-lg p-3 overflow-x-auto my-2">
                      <code className="text-xs font-mono text-zinc-300">{children}</code>
                    </pre>
                  ),
                h1: ({ children }) => <h1 className="text-base font-bold text-white mt-3 mb-1">{children}</h1>,
                h2: ({ children }) => <h2 className="text-sm font-bold text-zinc-200 mt-3 mb-1">{children}</h2>,
                h3: ({ children }) => <h3 className="text-sm font-semibold text-zinc-300 mt-2 mb-1">{children}</h3>,
                ul: ({ children }) => <ul className="list-disc list-inside space-y-1 my-2 text-zinc-300">{children}</ul>,
                ol: ({ children }) => <ol className="list-decimal list-inside space-y-1 my-2 text-zinc-300">{children}</ol>,
                li: ({ children }) => <li className="text-zinc-300">{children}</li>,
                p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
                strong: ({ children }) => <strong className="font-semibold text-white">{children}</strong>,
                blockquote: ({ children }) => (
                  <blockquote className="border-l-2 border-indigo-500 pl-3 my-2 text-zinc-400 italic">{children}</blockquote>
                ),
              }}
            >
              {cleanContent}
            </ReactMarkdown>
          )}
        </div>

        {chartConfig && <ChartRenderer config={chartConfig} />}

        <span className="text-[10px] text-zinc-600 mt-1 px-1">
          {message.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
        </span>
      </div>
    </div>
  );
}