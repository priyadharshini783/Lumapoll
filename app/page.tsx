"use client";
import { useEffect, useState } from "react";
import { io, Socket } from "socket.io-client";
import { BarChart, Bar, Cell, ResponsiveContainer, YAxis, XAxis } from "recharts";
import { motion, AnimatePresence } from "framer-motion";
import { Zap, BarChart3, Heart, Flame, ThumbsUp, PartyPopper } from "lucide-react";

// Initialize socket outside the component
let socket: Socket; 

export default function LumaPoll() {
  const [poll, setPoll] = useState<any>(null);
  const [reactions, setReactions] = useState<any[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    socket = io(); 

    socket.on("sync_poll", (data: any) => setPoll(data));

    socket.on("new_reaction", (reaction: any) => {
      setReactions((prev) => [...prev, reaction]);
      setTimeout(() => {
        setReactions((prev) => prev.filter(r => r.id !== reaction.id));
      }, 3000);
    });

    return () => { if (socket) socket.disconnect(); };
  }, []);

  const sendVote = (id: number) => { if (socket) socket.emit("cast_vote", id); };
  const sendReaction = (emoji: string) => { if (socket) socket.emit("send_reaction", emoji); };

  // 1. Loading State (Prevents the 500 Error)
  if (!mounted || !poll) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#0F172A] text-cyan-400 font-mono">
        <Zap className="animate-pulse mr-2" /> INITIALIZING LUMA ENGINE...
      </div>
    );
  }

  // 2. The UI Return (This was likely missing or broken)
  return (
    <div className="relative min-h-screen bg-[#0F172A] text-slate-200 p-8 overflow-hidden">
      
      {/* FLOATING REACTIONS */}
      <div className="absolute inset-0 pointer-events-none z-50">
        <AnimatePresence>
          {reactions.map((r) => (
            <motion.div
              key={r.id}
              initial={{ y: "100vh", opacity: 1, scale: 0.5 }}
              animate={{ y: "-10vh", opacity: 0, scale: 1.5 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 3 }}
              style={{ left: `${r.x}%` }}
              className="absolute text-4xl"
            >
              {r.emoji}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <nav className="max-w-4xl mx-auto flex justify-between mb-12">
        <div className="flex items-center gap-2 font-bold text-2xl text-white">
          <div className="w-8 h-8 bg-cyan-400 rounded-lg shadow-[0_0_10px_#22d3ee]" />
          LumaPoll
        </div>
        <div className="text-cyan-400 text-xs border border-cyan-800 px-3 py-1 rounded-full flex items-center gap-1">
          <Zap size={12} fill="currentColor" /> LIVE
        </div>
      </nav>

      <main className="max-w-4xl mx-auto grid md:grid-cols-2 gap-12">
        <section>
          <h1 className="text-4xl font-black text-white mb-8">{poll.question}</h1>
          <div className="space-y-4">
            {poll.options.map((opt: any) => (
              <button
                key={opt.id}
                onClick={() => sendVote(opt.id)}
                className="w-full p-6 bg-slate-800/50 border border-slate-700 rounded-2xl hover:border-cyan-500 transition-all flex justify-between text-xl font-bold"
              >
                {opt.text} <span className="text-cyan-400">{opt.votes}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="bg-slate-900/50 p-6 rounded-[2rem] border border-slate-800 h-80">
           <div className="flex items-center gap-2 mb-6 text-slate-500 text-xs font-bold uppercase tracking-widest">
            <BarChart3 size={16} /> Live Results
          </div>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={poll.options}>
              <XAxis dataKey="text" hide />
              <Bar dataKey="votes" radius={[10, 10, 0, 0]}>
                {poll.options.map((entry: any, index: number) => (
                  <Cell key={index} fill={index === 0 ? "#22d3ee" : "#334155"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </section>
      </main>

      {/* REACTION DOCK */}
      <div className="fixed bottom-10 left-1/2 -translate-x-1/2 bg-slate-900/90 border border-slate-700 p-2 rounded-full flex gap-2 shadow-2xl">
        {[
          { icon: <Heart className="text-pink-500" />, label: "❤️" },
          { icon: <Flame className="text-orange-500" />, label: "🔥" },
          { icon: <ThumbsUp className="text-blue-400" />, label: "👍" },
          { icon: <PartyPopper className="text-yellow-400" />, label: "🎉" }
        ].map((item, i) => (
          <button
            key={i}
            onClick={() => sendReaction(item.label)}
            className="p-4 hover:bg-slate-800 rounded-full transition-transform active:scale-90"
          >
            {item.icon}
          </button>
        ))}
      </div>
    </div>
  );
}