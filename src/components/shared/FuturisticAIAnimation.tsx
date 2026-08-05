import { motion } from 'framer-motion';
import { useFuturisticAIAnimation } from '../../hooks/useFuturisticAIAnimation';
import { Sparkles, Zap, Bot } from 'lucide-react';

export function FuturisticAIAnimation() {
  const {
    spinClockwise,
    spinCounterClockwise,
    spinFast,
    corePulse,
    radarSweep,
    particles,
  } = useFuturisticAIAnimation();

  return (
    <div className="relative w-56 h-56 mx-auto my-4 flex items-center justify-center select-none">
      {/* Background Holographic Radial Glow */}
      <div className="absolute inset-0 bg-gradient-to-tr from-indigo-600/20 via-cyan-500/20 to-purple-600/20 rounded-full blur-2xl animate-pulse" />
      
      {/* Radar Scan Grid Line */}
      <motion.div
        animate={radarSweep}
        className="absolute inset-2 rounded-full border border-indigo-500/20 opacity-40 pointer-events-none overflow-hidden"
      >
        <div className="w-1/2 h-full bg-gradient-to-l from-cyan-400/20 to-transparent transform -skew-x-12 origin-right" />
      </motion.div>

      {/* Outer Cybernetic Ring */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={spinClockwise}
        className="absolute w-52 h-52 rounded-full border-2 border-dashed border-indigo-500/40 shadow-[0_0_15px_rgba(99,102,241,0.3)] flex items-center justify-center"
      >
        <div className="absolute top-0 w-3 h-3 bg-cyan-400 rounded-full shadow-[0_0_10px_rgba(34,211,238,0.8)]" />
      </motion.div>

      {/* Middle Orbiting Arc Ring */}
      <motion.div
        animate={{ rotate: -360 }}
        transition={spinCounterClockwise}
        className="absolute w-40 h-40 rounded-full border border-t-2 border-r-2 border-b-transparent border-l-transparent border-t-cyan-400 border-r-purple-500 shadow-[0_0_20px_rgba(168,85,247,0.4)] flex items-center justify-center"
      >
        <div className="absolute bottom-0 right-2 w-2.5 h-2.5 bg-purple-400 rounded-full shadow-[0_0_8px_rgba(192,132,252,0.8)]" />
      </motion.div>

      {/* Inner Fast Spinning Ring */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={spinFast}
        className="absolute w-28 h-28 rounded-full border border-indigo-400/50 border-dotted shadow-inner flex items-center justify-center"
      />

      {/* Floating Holographic Particles */}
      {particles.map((node) => (
        <motion.div
          key={node.id}
          initial={{ scale: 0.8, opacity: 0.4 }}
          animate={{
            y: [0, -8, 0],
            opacity: [0.3, 0.9, 0.3],
            scale: [0.8, 1.2, 0.8],
          }}
          transition={{
            repeat: Infinity,
            duration: node.duration,
            delay: node.delay,
            ease: "easeInOut",
          }}
          style={{
            transform: `translate(${node.x}px, ${node.y}px)`,
            width: `${node.size}px`,
            height: `${node.size}px`,
          }}
          className="absolute bg-cyan-400 rounded-full shadow-[0_0_10px_rgba(34,211,238,0.9)]"
        />
      ))}

      {/* Pulsing AI Energy Core */}
      <motion.div
        animate={corePulse}
        className="relative w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-600 to-cyan-500 p-[2px] shadow-[0_0_35px_rgba(99,102,241,0.5)] flex items-center justify-center z-10"
      >
        <div className="w-full h-full bg-[var(--panel-bg)] rounded-[14px] flex items-center justify-center gap-1 overflow-hidden">
          <motion.div
            animate={{ rotate: [0, 360] }}
            transition={{ repeat: Infinity, duration: 20, ease: "linear" }}
            className="absolute inset-0 bg-gradient-to-r from-indigo-500/10 via-transparent to-cyan-500/10"
          />
          <Bot size={32} className="text-cyan-400 z-10 drop-shadow-[0_0_8px_rgba(34,211,238,0.8)]" />
          <motion.div
            animate={{ scale: [0.9, 1.2, 0.9], opacity: [0.6, 1, 0.6] }}
            transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
            className="absolute top-2 right-2 text-purple-400"
          >
            <Sparkles size={12} />
          </motion.div>
          <motion.div
            animate={{ opacity: [0.4, 0.9, 0.4] }}
            transition={{ repeat: Infinity, duration: 2.2, delay: 0.5 }}
            className="absolute bottom-2 left-2 text-indigo-400"
          >
            <Zap size={10} />
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}
