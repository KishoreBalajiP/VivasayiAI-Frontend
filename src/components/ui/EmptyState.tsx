import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from './cn';

interface EmptyStateProps {
  icon?: LucideIcon;
  title: ReactNode;
  body?: ReactNode;
  /** Usually one primary Button. */
  action?: ReactNode;
  /** Optional secondary content under the action (e.g. tips or a "what you can do" list). */
  footer?: ReactNode;
  /** `compact` fits narrow places such as the chat sidebar. */
  size?: 'default' | 'compact';
  className?: string;
}

// The icon sits in a soft halo (two decorative rings) so an empty area reads as a deliberate
// starting point rather than a blank page.
export const EmptyState = ({ icon: Icon, title, body, action, footer, size = 'default', className }: EmptyStateProps) => {
  const compact = size === 'compact';
  return (
    <div className={cn('flex flex-col items-center justify-center px-4 text-center', compact ? 'py-6' : 'py-12', className)}>
      {Icon && (
        <span aria-hidden="true" className={cn('relative flex items-center justify-center', compact ? 'mb-3 h-16 w-16' : 'mb-5 h-24 w-24')}>
          <span className="absolute inset-0 rounded-full bg-brand-50" />
          <span className={cn('absolute rounded-full bg-brand-100/70', compact ? 'inset-2' : 'inset-3')} />
          <span
            className={cn(
              'relative flex items-center justify-center rounded-card bg-white text-brand-700 shadow-sm ring-1 ring-brand-100',
              compact ? 'h-9 w-9' : 'h-12 w-12'
            )}
          >
            <Icon className={compact ? 'h-5 w-5' : 'h-6 w-6'} />
          </span>
        </span>
      )}
      <p className={cn('font-semibold text-ink', compact ? 'text-sm' : 'text-lg')}>{title}</p>
      {body && <div className={cn('mt-1.5 max-w-md text-ink-muted', compact ? 'text-xs' : 'text-sm leading-relaxed')}>{body}</div>}
      {action && <div className={compact ? 'mt-3' : 'mt-6'}>{action}</div>}
      {footer && <div className="mt-6 w-full max-w-md">{footer}</div>}
    </div>
  );
};
