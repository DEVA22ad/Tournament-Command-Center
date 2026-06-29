import { useState, useEffect, useRef } from 'react';
import { Send, Bot, User, Cpu, Sparkles, Trophy, Target, Coins, Medal } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '../../utils/api';

const quickQuestions = [
  { text: 'Who won Week 5?', icon: Trophy, color: 'text-primary' },
  { text: 'Show leaderboard.', icon: Medal, color: 'text-secondary' },
  { text: 'Which team has most kills?', icon: Target, color: 'text-success' },
  { text: 'What is the prize pool?', icon: Coins, color: 'text-primary' },
];

export default function TournamentAssistant() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const processQuery = async (query) => {
    setMessages(prev => [...prev, { from: 'user', text: query }]);
    setInput('');
    setLoading(true);

    try {
      const seasons = await api.getSeasons();
      const season = seasons[0];
      const q = query.toLowerCase();
      let response = "I couldn't process that query. Try asking about specific match results, leaderboards, or sponsors.";

      const weekMatch = q.match(/week\s*(\d+)/);
      if (weekMatch && (q.includes('won') || q.includes('winner') || q.includes('who'))) {
        const wn = parseInt(weekMatch[1]);
        const week = season?.weeks?.find(w => w.weekNumber === wn);
        if (week?.winnerTeamId) {
          response = `🏆 Week ${wn} (${week.trophyName}) was won by **${week.winnerTeamId.name}**! Sponsored by ${week.sponsorName} with a prize of ₹${week.prizeAmount?.toLocaleString()}.`;
        } else {
          response = `Week ${wn} hasn't been completed yet or no winner declared.`;
        }
      }
      else if (weekMatch && q.includes('sponsor')) {
        const wn = parseInt(weekMatch[1]);
        const week = season?.weeks?.find(w => w.weekNumber === wn);
        if (week) response = `💎 Week ${wn} is sponsored by **${week.sponsorName}** with a prize of ₹${week.prizeAmount?.toLocaleString()}.`;
      }
      else if (q.includes('leaderboard') || q.includes('ranking') || q.includes('standings')) {
        const completed = season?.weeks?.filter(w => w.status === 'completed' || w.status === 'ongoing');
        if (completed?.length > 0) {
          const lb = await api.getLeaderboard(completed[completed.length - 1]._id);
          const top5 = lb.slice(0, 5).map((e, i) => `${i + 1}. **${e.team.name}** — ${e.points}pts (${e.wins}W, ${e.kills}K)`).join('\n');
          response = `📊 Latest Leaderboard (Week ${completed[completed.length - 1].weekNumber}):\n\n${top5}`;
        }
      }
      else if (q.includes('prize') || q.includes('pool') || q.includes('money')) {
        const total = season?.weeks?.reduce((s, w) => s + (w.prizeAmount || 0), 0) || 0;
        response = `💰 Total prize pool for ${season?.name}: **₹${total.toLocaleString()}** across ${season?.weeks?.length || 0} weeks!`;
      }
      else if (q.includes('most wins') || q.includes('best team')) {
        const completed = season?.weeks?.filter(w => w.status === 'completed');
        if (completed?.length > 0) {
          const winCounts = {};
          completed.forEach(w => {
            if (w.winnerTeamId) {
              const name = w.winnerTeamId.name;
              winCounts[name] = (winCounts[name] || 0) + 1;
            }
          });
          const sorted = Object.entries(winCounts).sort((a, b) => b[1] - a[1]);
          if (sorted.length > 0) response = `🔥 **${sorted[0][0]}** leads with ${sorted[0][1]} weekly trophy wins!`;
        }
      }
      else if (q.includes('most kills')) {
        const completed = season?.weeks?.filter(w => w.status === 'completed');
        if (completed?.length > 0) {
          const killCounts = {};
          completed.forEach(w => {
            if (w.winnerTeamId) {
              const name = w.winnerTeamId.name;
              killCounts[name] = (killCounts[name] || 0) + (w.winnerKills || 0);
            }
          });
          const sorted = Object.entries(killCounts).sort((a, b) => b[1] - a[1]);
          if (sorted.length > 0) response = `💥 **${sorted[0][0]}** leads the tournament with ${sorted[0][1]} total kills!`;
        }
      }

      setTimeout(() => {
        setMessages(prev => [...prev, { from: 'bot', text: response }]);
        setLoading(false);
      }, 800);
    } catch {
      setMessages(prev => [...prev, { from: 'bot', text: "Connection error. Database access restricted." }]);
      setLoading(false);
    }
  };

  return (
    <section className="relative bg-bg-primary overflow-hidden" style={{ paddingTop: '150px', paddingBottom: '150px' }} id="assistant">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1200px] h-[1200px] bg-secondary/5 rounded-full blur-[200px] pointer-events-none mix-blend-screen" />

      <div className="max-w-[1600px] mx-auto px-6 md:px-12 relative z-10">
        <div className="flex flex-col items-center justify-center mb-16">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-secondary/30 bg-secondary/10 text-secondary text-[10px] font-black uppercase tracking-[0.3em] mb-6 shadow-[0_0_25px_rgba(123,97,255,0.15)]"
          >
            <Cpu size={16} className="drop-shadow-md" /> BOTSQUAD Oracle
          </motion.div>
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="font-heading text-5xl md:text-7xl font-black text-center text-white tracking-tighter uppercase drop-shadow-2xl"
          >
            Tournament <span className="text-transparent bg-clip-text bg-linear-to-r from-secondary to-primary">Intelligence</span>
          </motion.h2>
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="bg-bg-secondary/40 backdrop-blur-3xl rounded-[32px] border border-glass-border shadow-[0_0_80px_rgba(123,97,255,0.07)] flex flex-col h-[750px] relative overflow-hidden max-w-5xl mx-auto"
        >
          
          {/* Header Bar */}
          <div className="border-b border-glass-border bg-bg-tertiary/50 px-8 py-5 flex items-center justify-between z-10 relative">
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="w-10 h-10 rounded-xl bg-linear-to-br from-secondary to-primary p-[2px]">
                  <div className="w-full h-full bg-bg-primary rounded-[10px] flex items-center justify-center">
                    <Bot size={20} className="text-white" />
                  </div>
                </div>
                <div className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-success rounded-full border-[3px] border-bg-tertiary" />
              </div>
              <span className="font-heading text-base font-bold tracking-widest uppercase text-white">Oracle OS v2.0</span>
            </div>
            <span className="text-[11px] text-text-secondary font-mono uppercase tracking-[0.2em] flex items-center gap-2 font-bold">
              <span className="w-2 h-2 rounded-full bg-success animate-pulse" /> Live Access
            </span>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto scrollbar-hide relative bg-bg-primary/20">
            {messages.length === 0 ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-8 animate-fadeIn">
                <div className="w-24 h-24 rounded-3xl bg-linear-to-br from-secondary/20 to-primary/20 border border-glass-border flex items-center justify-center mb-10 shadow-[0_0_50px_rgba(123,97,255,0.2)]">
                  <Sparkles size={48} className="text-secondary" />
                </div>
                <h3 className="font-heading text-3xl md:text-4xl font-black text-white mb-4 tracking-tight">How can I help you today?</h3>
                <p className="text-text-muted text-base mb-12 text-center max-w-lg leading-relaxed">Query the BOTSQUAD database for instant insights on standings, match results, and team statistics.</p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 w-full max-w-3xl">
                  {quickQuestions.map((q, idx) => {
                    const Icon = q.icon;
                    return (
                      <button 
                        key={idx} 
                        onClick={() => processQuery(q.text)}
                        className="group bg-bg-secondary/50 hover:bg-bg-tertiary border border-glass-border hover:border-secondary/30 rounded-[20px] p-6 text-left transition-all duration-300 flex flex-col gap-4 shadow-sm hover:shadow-[0_0_30px_rgba(123,97,255,0.1)]"
                      >
                        <Icon size={24} className={`${q.color} group-hover:scale-110 transition-transform`} />
                        <span className="text-base font-medium text-text-secondary group-hover:text-white transition-colors">{q.text}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="flex flex-col">
                {messages.map((msg, i) => (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    key={i} 
                    className={`w-full py-10 px-8 md:px-16 border-b border-glass-border/50 ${msg.from === 'user' ? 'bg-transparent' : 'bg-bg-tertiary/30'}`}
                  >
                    <div className="max-w-4xl mx-auto flex gap-6 md:gap-8">
                      <div className="shrink-0 mt-1">
                        {msg.from === 'user' ? (
                          <div className="w-12 h-12 rounded-2xl bg-bg-secondary border border-glass-border flex items-center justify-center backdrop-blur-md shadow-sm">
                            <User size={20} className="text-text-secondary" />
                          </div>
                        ) : (
                          <div className="w-12 h-12 rounded-2xl bg-linear-to-br from-secondary to-primary p-[2px] shadow-[0_0_20px_rgba(123,97,255,0.4)]">
                            <div className="w-full h-full bg-bg-primary rounded-[14px] flex items-center justify-center">
                              <Bot size={20} className="text-secondary" />
                            </div>
                          </div>
                        )}
                      </div>
                      
                      <div className={`flex-1 text-base md:text-lg leading-relaxed pt-2 ${msg.from === 'user' ? 'text-white font-medium' : 'text-text-secondary'}`}>
                        {msg.text.split('\n').map((line, lineIdx) => (
                           <div key={lineIdx} className={lineIdx > 0 ? "mt-4" : ""}>
                             {line.split('**').map((part, index) => 
                                index % 2 === 1 ? <strong key={index} className="text-white font-bold">{part}</strong> : part
                             )}
                           </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                ))}
                
                {loading && (
                  <div className="w-full py-10 px-8 md:px-16 bg-bg-tertiary/30">
                    <div className="max-w-4xl mx-auto flex gap-6 md:gap-8">
                      <div className="shrink-0 mt-1">
                        <div className="w-12 h-12 rounded-2xl bg-linear-to-br from-secondary to-primary p-[2px] shadow-[0_0_20px_rgba(123,97,255,0.4)]">
                          <div className="w-full h-full bg-bg-primary rounded-[14px] flex items-center justify-center">
                            <Bot size={20} className="text-secondary" />
                          </div>
                        </div>
                      </div>
                      <div className="flex-1 pt-5 flex gap-3">
                        <span className="w-2.5 h-2.5 rounded-full bg-secondary animate-pulse" />
                        <span className="w-2.5 h-2.5 rounded-full bg-secondary animate-pulse delay-75" />
                        <span className="w-2.5 h-2.5 rounded-full bg-secondary animate-pulse delay-150" />
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} className="h-8" />
              </div>
            )}
          </div>

          {/* Floating Command Bar */}
          <div className="p-8 md:p-10 bg-linear-to-t from-bg-primary via-bg-primary/90 to-transparent w-full z-10 shrink-0 border-t border-glass-border">
            <div className="max-w-4xl mx-auto relative group">
              <div className="absolute -inset-1.5 bg-linear-to-r from-secondary to-primary rounded-[24px] blur opacity-20 group-focus-within:opacity-40 transition duration-500" />
              
              <div className="relative flex items-center bg-bg-tertiary border border-glass-border rounded-[24px] overflow-hidden shadow-2xl">
                <div className="pl-8 pr-4">
                  <Sparkles size={24} className="text-text-muted" />
                </div>
                <input 
                  value={input} 
                  onChange={e => setInput(e.target.value)} 
                  onKeyDown={e => e.key === 'Enter' && input.trim() && !loading && processQuery(input.trim())}
                  placeholder="Ask Oracle anything..." 
                  className="w-full bg-transparent border-none text-white text-lg font-medium px-2 py-6 focus:outline-none focus:ring-0 placeholder-text-muted" 
                  disabled={loading}
                />
                <div className="pr-4 py-4">
                  <button 
                    onClick={() => input.trim() && !loading && processQuery(input.trim())}
                    disabled={loading || !input.trim()}
                    className="w-14 h-14 rounded-2xl bg-white text-bg-primary flex items-center justify-center shrink-0 disabled:opacity-20 disabled:bg-white/10 disabled:text-white hover:scale-[1.02] hover:bg-secondary hover:text-white transition-all duration-300 shadow-lg cursor-pointer"
                  >
                    <Send size={24} className={input.trim() && !loading ? 'translate-x-0.5 -translate-y-0.5' : ''} />
                  </button>
                </div>
              </div>
              <div className="text-center mt-5">
                 <span className="text-[11px] font-bold text-text-muted font-mono uppercase tracking-widest">BOTSQUAD Oracle OS v2.0 • AI can make mistakes. Verify important data.</span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
