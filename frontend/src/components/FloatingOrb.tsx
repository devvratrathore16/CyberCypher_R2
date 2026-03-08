import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

export default function FloatingOrb() {
  const [mousePos, setMousePos] = useState({ x: 0.5, y: 0.5 });

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      setMousePos({
        x: e.clientX / window.innerWidth,
        y: e.clientY / window.innerHeight,
      });
    };
    window.addEventListener('mousemove', handler);
    return () => window.removeEventListener('mousemove', handler);
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Primary orb follows cursor */}
      <motion.div
        className="absolute w-64 h-64 rounded-full"
        animate={{
          x: mousePos.x * 300 - 130,
          y: mousePos.y * 200 - 100,
        }}
        transition={{ type: 'spring', damping: 30, stiffness: 100 }}
        style={{
          background: 'radial-gradient(circle, hsl(187 92% 53% / 0.08) 0%, transparent 70%)',
          filter: 'blur(40px)',
        }}
      />

      {/* Secondary orb - delayed follow */}
      <motion.div
        className="absolute w-48 h-48 rounded-full"
        animate={{
          x: mousePos.x * 200 + 50,
          y: mousePos.y * 150 + 30,
        }}
        transition={{ type: 'spring', damping: 40, stiffness: 60 }}
        style={{
          background: 'radial-gradient(circle, hsl(187 92% 53% / 0.05) 0%, transparent 70%)',
          filter: 'blur(50px)',
        }}
      />

      {/* Pulsing ring */}
      <motion.div
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] rounded-full border border-primary/10"
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.3, 0.1, 0.3],
        }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Data flow lines */}
      {[0, 1, 2].map(i => (
        <motion.div
          key={i}
          className="absolute h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent"
          style={{
            top: `${30 + i * 20}%`,
            left: 0,
            right: 0,
          }}
          animate={{
            opacity: [0, 0.5, 0],
            x: [-100, 100, -100],
          }}
          transition={{
            duration: 6 + i * 2,
            repeat: Infinity,
            delay: i * 1.5,
            ease: 'easeInOut',
          }}
        />
      ))}

      {/* Corner decorations */}
      <svg className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] opacity-10" viewBox="0 0 400 400">
        <motion.circle
          cx="200" cy="200" r="150"
          fill="none"
          stroke="hsl(187 92% 53%)"
          strokeWidth="0.5"
          strokeDasharray="10 5"
          animate={{ rotate: 360 }}
          transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
          style={{ transformOrigin: '200px 200px' }}
        />
        <motion.circle
          cx="200" cy="200" r="120"
          fill="none"
          stroke="hsl(187 92% 53%)"
          strokeWidth="0.3"
          strokeDasharray="5 10"
          animate={{ rotate: -360 }}
          transition={{ duration: 25, repeat: Infinity, ease: 'linear' }}
          style={{ transformOrigin: '200px 200px' }}
        />
      </svg>
    </div>
  );
}
