'use client';

import { Link } from '@tanstack/react-router';
import { Collection, TreeItem, TreeItemContent } from 'react-aria-components';
import type { TreeFeedFolder } from '#/types/tree.js';
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
} from '@/components/ui/sidebar';
import ChevronDownIcon from '~icons/lucide/chevron-down';
import RssIcon from '~icons/lucide/rss';
import { Button } from './ui/button';
import { Tree } from './ui/tree';

export function NavMain({ items }: { items: Array<TreeFeedFolder> }) {
  return (
    <SidebarGroup>
      <SidebarGroupLabel>Feeds</SidebarGroupLabel>
      <SidebarMenu>
        <Tree
          aria-label="Feeds and folders"
          defaultExpandedKeys={[1, 4]}
          items={items}
        >
          {function renderItem(item) {
            return (
              <TreeItem
                id={item.id}
                textValue={item.title}
                className="relative font-sans flex group gap-3 cursor-default select-none py-1 px-3 text-sm text-neutral-900 dark:text-neutral-200 bg-white dark:bg-neutral-900 border-t dark:border-t-neutral-700 border-transparent first:border-t-0 -outline-offset-2 first:rounded-t-lg last:rounded-b-lg"
              >
                <TreeItemContent>
                  {item.type === 'folder' && (
                    <>
                      <Link
                        to="/dash/folder/$id"
                        params={{ id: item.folderId }}
                      >
                        {item.title}
                      </Link>
                      <Button slot="chevron">
                        <ChevronDownIcon />
                      </Button>
                    </>
                  )}
                  {item.type === 'feed' && (
                    <>
                      {item.icon && item.icon?.length > 0 ? (
                        <img
                          src={item.icon}
                          className="max-w-xs max-h-xs"
                          alt={`${item.title}`}
                        ></img>
                      ) : (
                        <RssIcon />
                      )}
                      <Link to="/dash/feed/$id" params={{ id: item.feedId }}>
                        {item.title}
                      </Link>
                    </>
                  )}
                </TreeItemContent>
                {item.type === 'folder' && (
                  <Collection items={item.items ?? []}>{renderItem}</Collection>
                )}
              </TreeItem>
            );
          }}
        </Tree>
      </SidebarMenu>
    </SidebarGroup>
  );
}
