import type { ButtonHTMLAttributes, ReactNode } from 'react';

type Variant = 'primary' | 'secondary' | 'ghost';

const variants: Record<Variant, string> = {
  primary: 'bg-gold text-ink-onLight hover:bg-gold-soft active:scale-[0.97] font-bold shadow-lg shadow-black/20',
  secondary: 'bg-surface-raised text-ink-primary border border-gold/40 hover:border-gold active:scale-[0.97] font-medium',
  ghost: 'text-ink-primary hover:bg-white/5 active:bg-white/10 font-medium',
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  icon?: ReactNode;
}

export function Button({ variant = 'primary', icon, className = '', children, type = 'button', ...rest }: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex min-h-touch min-w-touch items-center justify-center gap-2 rounded-full px-5 transition duration-150 disabled:opacity-40 ${variants[variant]} ${className}`}
      {...rest}
    >
      {icon}
      {children}
    </button>
  );
}
