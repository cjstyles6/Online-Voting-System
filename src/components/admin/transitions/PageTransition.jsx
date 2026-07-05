import { motion } from 'framer-motion';

const pageVariants = {
  initial: {
    opacity: 0,
    y: 8,
  },
  enter: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.24,
      ease: [0.25, 1, 0.5, 1],
      staggerChildren: 0.04,
    },
  },
  exit: {
    opacity: 0,
    y: -6,
    transition: {
      duration: 0.16,
      ease: [0.25, 1, 0.5, 1],
    },
  },
};

export const adminCardEntrance = {
  initial: { opacity: 0, y: 18 },
  enter: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: [0.25, 1, 0.5, 1] },
  },
};

export function PageTransition({ children, className = '' }) {
  return (
    <motion.div
      initial="initial"
      animate="enter"
      exit="exit"
      variants={pageVariants}
      className={className || 'min-w-0'}
    >
      {children}
    </motion.div>
  );
}

export function CardTransition({ children, className = '', delay = 0 }) {
  return (
    <motion.div
      initial="initial"
      animate="enter"
      variants={{
        ...adminCardEntrance,
        enter: {
          ...adminCardEntrance.enter,
          transition: { ...adminCardEntrance.enter.transition, delay },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
