import type { ButtonHTMLAttributes } from 'react';
import { BASE_BG } from '../../data/bases';
import type { Nucleotide } from '../../types';

export type TileState = 'filled' | 'empty' | 'selected' | 'match' | 'diff' | 'dim';
export type TileSize = 'xs' | 'sm' | 'md' | 'touch' | 'lg';

const sizes: Record<TileSize, string> = {
  xs: 'h-7 w-6 text-sm sm:h-9 sm:w-8 sm:text-base',
  sm: 'h-9 w-8 text-base sm:h-11 sm:w-10 sm:text-lg',
  md: 'h-11 w-10 text-lg sm:h-14 sm:w-12 sm:text-xl',
  touch: 'h-14 w-12 text-2xl sm:w-14',
  lg: 'h-14 w-14 text-2xl',
};

function tileClass(base: Nucleotide | null, state: TileState, size: TileSize) {
  const shape = `${sizes[size]} grid shrink-0 place-items-center rounded-lg font-bold transition`;
  if (!base || state === 'empty' || state === 'selected') {
    const ring = state === 'selected' ? 'border-gold bg-gold/15 animate-pulse' : 'border-ink-muted/40 bg-surface-base/60';
    return `${shape} border-2 border-dashed ${ring} text-ink-muted`;
  }
  const fill = `${BASE_BG[base]} text-ink-onLight`;
  if (state === 'match') return `${shape} ${fill} ring-2 ring-feedback-ok ring-offset-2 ring-offset-surface-raised`;
  if (state === 'diff') return `${shape} ${fill} ring-2 ring-feedback-error ring-offset-2 ring-offset-surface-raised`;
  if (state === 'dim') return `${shape} ${fill} opacity-40`;
  return `${shape} ${fill}`;
}

interface TileProps {
  base: Nucleotide | null;
  state?: TileState;
  size?: TileSize;
  className?: string;
}

export function BaseTile({ base, state = 'filled', size = 'md', className = '' }: TileProps) {
  return <span className={`${tileClass(base, state, size)} ${className}`}>{base ?? ''}</span>;
}

interface TileButtonProps extends TileProps, Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className'> {}

export function BaseTileButton({ base, state = 'filled', size = 'md', className = '', type = 'button', ...rest }: TileButtonProps) {
  return (
    <button type={type} className={`${tileClass(base, state, size)} ${className}`} {...rest}>
      {base ?? ''}
    </button>
  );
}
