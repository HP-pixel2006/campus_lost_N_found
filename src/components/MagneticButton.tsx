import { useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import type { ButtonProps } from '@mui/material/Button';
import Button from '@mui/material/Button';

interface MagneticButtonProps extends ButtonProps {
  children: ReactNode;
  strength?: number;
}

/** Button that leans toward the cursor, springing back on exit. */
export default function MagneticButton({ children, strength = 0.35, ...props }: MagneticButtonProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const [hovered, setHovered] = useState(false);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 16 });
  const sy = useSpring(y, { stiffness: 220, damping: 16 });

  const handleMove = (e: React.MouseEvent) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    x.set((e.clientX - rect.left - rect.width / 2) * strength);
    y.set((e.clientY - rect.top - rect.height / 2) * strength);
  };

  const reset = () => {
    setHovered(false);
    x.set(0);
    y.set(0);
  };

  return (
    <motion.span
      style={{ display: 'inline-flex', x: sx, y: sy }}
      onMouseMove={handleMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={reset}
    >
      <Button
        ref={ref}
        {...props}
        sx={{
          boxShadow: hovered ? '0 0 28px rgba(99,102,241,0.45)' : 'none',
          transition: 'box-shadow 0.25s ease',
          ...props.sx,
        }}
      >
        {children}
      </Button>
    </motion.span>
  );
}
