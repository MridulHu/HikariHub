import { motion } from "framer-motion";
import { Search } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function HeroSection() {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) navigate(`/search?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <section className="relative min-h-[70vh] flex items-center justify-center overflow-hidden">
      {/* Animated background */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/10 via-background to-background" />
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
          className="absolute -top-1/2 -right-1/2 w-full h-full rounded-full opacity-10"
          style={{
            background: "radial-gradient(circle, hsl(var(--neon-purple)) 0%, transparent 70%)",
          }}
        />
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 80, repeat: Infinity, ease: "linear" }}
          className="absolute -bottom-1/2 -left-1/2 w-full h-full rounded-full opacity-10"
          style={{
            background: "radial-gradient(circle, hsl(var(--neon-cyan)) 0%, transparent 70%)",
          }}
        />
      </div>

      <div className="relative z-10 text-center px-4 max-w-3xl mx-auto">
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-5xl md:text-7xl font-display font-bold mb-4"
        >
          <span className="gradient-text">HikariHub</span>
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="text-lg md:text-xl text-muted-foreground mb-8"
        >
          Discover anime, manga & movies in one universe
        </motion.p>

        <motion.form
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          onSubmit={handleSearch}
          className="relative max-w-lg mx-auto"
        >
          <div className="glass-card flex items-center px-4 py-3 focus-within:border-primary/50 transition-colors">
            <Search className="h-5 w-5 text-muted-foreground mr-3 flex-shrink-0" />
            <input
              type="text"
              placeholder="Search anime, manga, movies..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="bg-transparent text-foreground placeholder:text-muted-foreground outline-none w-full text-sm"
            />
          </div>
        </motion.form>
      </div>
    </section>
  );
}
