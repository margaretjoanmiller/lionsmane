'use client';

import { useRouterState } from '@tanstack/react-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Collection,
  type Key,
  Link,
  NavigationTreeItemContent,
} from 'react-aria-components';
import type { TreeFeedFolder } from '#/types/tree.js';
import { SidebarGroup, SidebarGroupLabel } from '@/components/ui/sidebar';
import RssIcon from '~icons/lucide/rss';
import { NavTree, NavTreeChevron, NavTreeItem } from './ui/nav-tree';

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
        <img
          src={item.icon}
          alt=""
          className="size-4 rounded-sm object-cover"
        />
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
  if (item.type === 'feed') return <span>{item.unreadCount}</span>;
  return;
}

function renderItem(item: TreeFeedFolder) {
  return (
    <NavTreeItem id={item.id} href={item.url} textValue={item.title}>
      <NavigationTreeItemContent>
        {({ isExpanded, hasChildItems }) => (
          <>
            <RowLeading
              item={item}
              isExpanded={isExpanded}
              hasChildItems={hasChildItems}
            />
            <Link className="truncate">{item.title}</Link>
            <RowTrailing item={item} />
          </>
        )}
      </NavigationTreeItemContent>
      {item.type === 'folder' ? (
        <Collection items={item.items ?? []}>{renderItem}</Collection>
      ) : null}
    </NavTreeItem>
  );
}

export function NavMain({ items }: { items: Array<TreeFeedFolder> }) {
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });

  const folderIds = useMemo(
    () => items.flatMap((item) => (item.type === 'folder' ? [item.id] : [])),
    [items],
  );

  const [expandedKeys, setExpandedKeys] = useState<ReadonlySet<Key>>(
    () => new Set(),
  );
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
        <p className="px-2 py-1.5 text-sm text-sidebar-foreground/60">
          No feeds yet
        </p>
      ) : (
        <NavTree
          aria-label="Feeds and folders"
          items={items}
          selectedRoute={pathname}
          expandedKeys={expandedKeys}
          onExpandedChange={setExpandedKeys}
        >
          {renderItem}
        </NavTree>
      )}
    </SidebarGroup>
  );
}
