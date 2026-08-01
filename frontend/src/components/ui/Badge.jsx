const variants = {
  default: 'bg-game-surface text-gray-300 border border-game-border',
  primary: 'bg-primary-600/20 text-primary-400 border border-primary-600/40',
  green: 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40',
  yellow: 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/40',
  blue: 'bg-blue-500/20 text-blue-400 border border-blue-500/40',
};

export default function Badge({ children, variant = 'default', className = '' }) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium font-inter ${variants[variant]} ${className}`}>
      {children}
    </span>
  );
}
