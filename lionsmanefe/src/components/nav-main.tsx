'use client';

import { useRouterState } from '@tanstack/react-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Collection,
  type Key,
  Link,
  NavigationTreeItemContent,
  TooltipTrigger,
} from 'react-aria-components';
import EllipsisIcon from '~icons/lucide/ellipsis';
import RssIcon from '~icons/lucide/rss';

import type { TreeFeedFolder } from '#/types/tree.js';
import { SidebarGroup, SidebarGroupLabel, useSidebar } from '@/components/ui/sidebar';

import DeleteFeed from './delete-feed';
import EditFeed from './edit-feed';
import { Button } from './ui/button';
import { DropdownMenu, DropdownMenuItem, DropdownMenuTrigger } from './ui/dropdown-menu';
import { NavTree, NavTreeChevron, NavTreeItem } from './ui/nav-tree';
import { Tooltip } from './ui/tooltip';

function RowLeading({
  item,
  isExpanded,
  hasChildItems,
}: {
  item: TreeFeedFolder;
  isExpanded: boolean;
  hasChildItems: boolean;
}) {
  if (item.type === 'folder') {
    return hasChildItems ? (
      <NavTreeChevron
        isExpanded={isExpanded}
        label={`${isExpanded ? 'Collapse' : 'Expand'} ${item.title}`}
      />
    ) : (
      <span aria-hidden className="size-5 shrink-0" />
    );
  }

  if (item.icon) {
    return (
      <span className="flex size-5 shrink-0 items-center justify-center">
        <img src={item.icon} alt="" className="size-4 rounded-sm object-cover" />
      </span>
    );
  }

  return (
    <span className="flex size-5 shrink-0 items-center justify-center">
      <RssIcon aria-hidden className="size-4 opacity-70" />
    </span>
  );
}

function RowTrailing({ item }: { item: TreeFeedFolder }) {
  if (item.type === 'feed') {
    return <span className="group-data-[collapsible=icon]:hidden">{item.unreadCount}</span>;
  }
  return;
}

function CollapsedRowTooltip({ title, isActive }: { title: string; isActive: boolean }) {
  const { state, isMobile } = useSidebar();
  const anchorRef = useRef<HTMLSpanElement>(null);

  if (state !== 'collapsed' || isMobile) return null;

  return (
    <TooltipTrigger isOpen={isActive}>
      <span ref={anchorRef} aria-hidden className="pointer-events-none absolute inset-0" />
      <Tooltip triggerRef={anchorRef} placement="right">
        {title}
      </Tooltip>
    </TooltipTrigger>
  );
}

export function NavMain({ items }: { items: Array<TreeFeedFolder> }) {
  const [editing, setEditing] = useState<TreeFeedFolder | null>(null);
  const [deleting, setDeleting] = useState<TreeFeedFolder | null>(null);

  function renderItem(item: TreeFeedFolder) {
    return (
      <NavTreeItem
        id={item.id}
        href={item.url}
        textValue={item.title}
        // An empty folder has no icon or chevron, so it would be a blank row when collapsed.
        className={
          item.type === 'folder' && !item.items?.length
            ? 'group-data-[collapsible=icon]:hidden'
            : undefined
        }
      >
        <NavigationTreeItemContent>
          {({ isExpanded, hasChildItems, isHovered, isFocusVisible }) => (
            <>
              <RowLeading item={item} isExpanded={isExpanded} hasChildItems={hasChildItems} />
              <Link className="truncate group-data-[collapsible=icon]:sr-only">{item.title}</Link>
              <RowTrailing item={item} />
              <CollapsedRowTooltip title={item.title} isActive={isHovered || isFocusVisible} />
              {item.type === 'feed' ? (
                <DropdownMenuTrigger>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="group-data-[collapsible=icon]:hidden"
                    aria-label={`Actions for ${item.title}`}
                  >
                    <EllipsisIcon />
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuItem onAction={() => setEditing(item)}>Edit</DropdownMenuItem>
                    <DropdownMenuItem variant="destructive" onAction={() => setDeleting(item)}>
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenu>
                </DropdownMenuTrigger>
              ) : null}
            </>
          )}
        </NavigationTreeItemContent>
        {item.type === 'folder' ? (
          <Collection items={item.items ?? []}>{renderItem}</Collection>
        ) : null}
      </NavTreeItem>
    );
  }
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });

  const folderIds = useMemo(
    () => items.flatMap((item) => (item.type === 'folder' ? [item.id] : [])),
    [items],
  );

  const [expandedKeys, setExpandedKeys] = useState<ReadonlySet<Key>>(() => new Set());
  const hasSeededExpansion = useRef(false);

  useEffect(() => {
    if (hasSeededExpansion.current || folderIds.length === 0) {
      return;
    }
    hasSeededExpansion.current = true;
    setExpandedKeys(new Set(folderIds));
  }, [folderIds]);

  return (
    <SidebarGroup>
      <SidebarGroupLabel>Feeds</SidebarGroupLabel>
      {items.length === 0 ? (
        <p className="text-sidebar-foreground/60 px-2 py-1.5 text-sm">No feeds yet</p>
      ) : (
        <>
          <NavTree
            aria-label="Feeds and folders"
            items={items}
            selectedRoute={pathname}
            expandedKeys={expandedKeys}
            onExpandedChange={setExpandedKeys}
          >
            {renderItem}
          </NavTree>
          {editing?.type === 'feed' && (
            <EditFeed
              key={editing.feedId}
              feedId={editing.feedId}
              onClose={() => setEditing(null)}
            />
          )}
          {deleting?.type === 'feed' && (
            <DeleteFeed
              key={deleting.feedId}
              feedId={deleting.feedId}
              onClose={() => setDeleting(null)}
            />
          )}
        </>
      )}
    </SidebarGroup>
  );
}
