import { forwardRef } from 'react';

const Input = forwardRef(({ label, error, icon, className = '', ...props }, ref) => {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-gray-300 mb-1.5 font-inter">
          {label}
        </label>
      )}
      <div className="relative">
        {icon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
            {icon}
          </div>
        )}
        <input
          ref={ref}
          className={`
            w-full bg-game-surface border text-white placeholder-gray-600 rounded-xl py-3 outline-none
            transition-all duration-200 font-inter text-sm
            ${icon ? 'pl-10 pr-4' : 'px-4'}
            ${error
              ? 'border-red-500 focus:border-red-400 focus:ring-2 focus:ring-red-500/20'
              : 'border-game-border focus:border-primary-600 focus:ring-2 focus:ring-primary-600/20'
            }
            ${className}
          `}
          {...props}
        />
      </div>
      {error && (
        <p className="mt-1.5 text-xs text-red-400 font-inter">{error}</p>
      )}
    </div>
  );
});

Input.displayName = 'Input';
export default Input;
