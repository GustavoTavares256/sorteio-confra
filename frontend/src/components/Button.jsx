import { motion } from 'framer-motion';
import Spinner from './Spinner.jsx';

const variants = {
  gold: 'text-wine-950 font-semibold bg-[linear-gradient(135deg,#f6e2ad,#dcb262_45%,#a77a30)] shadow-[0_10px_40px_-10px_rgb(220_178_98/0.6),inset_0_1px_0_rgb(255_255_255/0.5)] hover:brightness-110',
  ghost: 'text-gold-200 border border-gold-400/25 bg-wine-900/40 hover:bg-wine-800/60 hover:border-gold-400/45',
  subtle: 'text-gold-200/80 hover:text-gold-100 hover:bg-white/5',
  danger: 'text-red-200 border border-red-400/25 bg-red-950/30 hover:bg-red-900/40',
};
const sizes = {
  sm: 'h-9 px-3 text-sm gap-1.5 rounded-xl',
  md: 'h-11 px-5 text-sm gap-2 rounded-2xl',
  lg: 'h-14 px-8 text-base gap-2.5 rounded-2xl',
};

export default function Button({ variant = 'gold', size = 'md', loading = false, className = '', children, disabled, ...props }) {
  return (
    <motion.button
      whileHover={disabled || loading ? undefined : { y: -1 }}
      whileTap={disabled || loading ? undefined : { scale: 0.97 }}
      disabled={disabled || loading}
      className={`relative inline-flex select-none items-center justify-center whitespace-nowrap transition
        disabled:cursor-not-allowed disabled:opacity-45 ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {loading && <Spinner className="size-4" />}
      {children}
    </motion.button>
  );
}
