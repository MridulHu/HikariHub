import { motion } from "framer-motion";
import { Heart } from "lucide-react";

export default function DonatePage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center max-w-lg"
      >
        <motion.div
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/20 mb-6"
        >
          <Heart className="h-10 w-10 text-primary" />
        </motion.div>

        <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-4">
          Support HikariHub ❤️
        </h1>
        <p className="text-muted-foreground mb-8 leading-relaxed">
          HikariHub is free and open for everyone. If you enjoy using it, consider supporting the project
          to help keep the servers running and new features coming!
        </p>

        <motion.a
          href="https://paypal.me/MridulHu"
          target="_blank"
          rel="noopener noreferrer"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-primary text-primary-foreground font-display font-bold text-lg animate-pulse-glow transition-colors hover:bg-primary/80"
        >
          <Heart className="h-5 w-5" />
          Donate via PayPal
        </motion.a>
      </motion.div>
    </div>
  );
}
