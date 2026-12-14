import { motion } from 'framer-motion';

export default function Card({ className = '', children, delay = 0, ...props }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
      className={`glass rounded-3xl p-5 sm:p-7 ${className}`}
      {...props}
    >
      {children}
    </motion.section>
  );
}
