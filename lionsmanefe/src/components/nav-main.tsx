'use client';

import { Collection, TreeItem, TreeItemContent } from 'react-aria-components';
import type { TreeFeedFolder } from '#/types/tree.js';
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
} from '@/components/ui/sidebar';
import ChevronDownIcon from '~icons/lucide/chevron-down';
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
                  {item.title}
                  {item.type === 'folder' && (
                    <Button slot="chevron">
                      <ChevronDownIcon />
                    </Button>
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
