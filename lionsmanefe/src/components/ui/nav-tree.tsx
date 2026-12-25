import { useId } from 'react';
import {
  Button,
  NavigationTree,
  NavigationTreeItem,
  type NavigationTreeItemProps,
  type NavigationTreeProps,
} from 'react-aria-components';
import { tv } from 'tailwind-variants';
import ChevronRight from '~icons/lucide/chevron-right';

import { cn } from '#/lib/utils.ts';

const navTreeItemStyles = tv({
  base: [
    'group/nav-item relative flex h-8 w-full cursor-default gap-2 rounded-md pr-2 text-sm',
    'items-center overflow-hidden text-left text-sidebar-foreground/90',
    'ring-sidebar-ring outline-hidden select-none transition-colors',
    'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
    'data-[focus-visible]:ring-2',
    'data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
    // `!` is needed to beat the inline indentation set in NavTreeItem.
    'group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0!',
  ].join(' '),
  variants: {
    isCurrent: {
      true: 'bg-sidebar-accent font-medium text-sidebar-accent-foreground',
    },
    isCurrentAncestor: {
      true: 'font-medium text-sidebar-foreground',
    },
  },
});

type NavTreeProps<T> = Omit<NavigationTreeProps<T>, 'className'> & {
  className?: string;
};

export function NavTree<T>({ className, ...props }: NavTreeProps<T>) {
  return <NavigationTree {...props} className={cn('flex w-full flex-col gap-0.5', className)} />;
}

type NavTreeItemProps<T> = Omit<NavigationTreeItemProps<T>, 'className' | 'style'> & {
  className?: string;
};

export function NavTreeItem<T>({ className, ...props }: NavTreeItemProps<T>) {
  return (
    <NavigationTreeItem
      {...props}
      className={({ isCurrent, isCurrentAncestor }) =>
        navTreeItemStyles({ isCurrent, isCurrentAncestor, className })
      }
      style={({ level }) => ({
        paddingInlineStart: `${(level - 1) * 0.75 + 0.5}rem`,
      })}
    />
  );
}

export function NavTreeChevron({ isExpanded, label }: { isExpanded: boolean; label: string }) {
  const labelId = useId();
  return (
    <Button
      slot="chevron"
      aria-labelledby={labelId}
      className={cn(
        'flex size-5 shrink-0 cursor-default items-center justify-center rounded-sm',
        'text-sidebar-foreground/60 outline-hidden transition-colors',
        'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
        'data-[focus-visible]:ring-2 data-[focus-visible]:ring-sidebar-ring',
      )}
    >
      <span id={labelId} className="sr-only">
        {label}
      </span>
      <ChevronRight
        aria-hidden
        className={cn('size-4 transition-transform duration-200', isExpanded && 'rotate-90')}
      />
    </Button>
  );
}
