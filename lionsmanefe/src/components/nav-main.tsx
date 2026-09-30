'use client';

import { Link } from '@tanstack/react-router';
import { ChevronRightIcon } from 'lucide-react';
import { useDragAndDrop } from 'react-aria-components';
import { Collapsible, CollapsibleContent } from '@/components/ui/collapsible';
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from '@/components/ui/sidebar';
import DragHandleDots2Icon from '~icons/radix-icons/drag-handle-dots-2';

export function NavMain({
  items,
}: {
  items: {
    id: string;
    title: string;
    url: string;
    icon?: React.ReactNode;
    isActive?: boolean;
    items?:
      | {
          id: string;
          title: string;
          url: string;
          icon?: React.ReactNode;
          isActive?: boolean;
        }[]
      | undefined;
  }[];
}) {
  const { dragAndDropHooks } = useDragAndDrop({
    onItemDrop(e) {
      alert(`Dropped on ${e.target.key}`);
    },
  });

  return (
    <SidebarGroup>
      <SidebarGroupLabel>Feeds</SidebarGroupLabel>
      <SidebarMenu>
        {items.map((item) => (
          <Collapsible
            key={item.title}
            defaultExpanded={item.isActive}
            className="group/collapsible"
            render={(props) => <SidebarMenuItem {...props} />}
          >
            {item.items ? (
              <>
                <SidebarMenuButton slot="trigger" tooltip={item.title}>
                  {item.icon}
                  <span>{item.title}</span>
                  <ChevronRightIcon className="ml-auto transition-transform duration-200 group-data-expanded/collapsible:rotate-90" />
                </SidebarMenuButton>
                <CollapsibleContent>
                  <SidebarMenuSub>
                    {item.items?.map((subItem) => (
                      <SidebarMenuSubItem key={subItem.title}>
                        <SidebarMenuSubButton>
                          <DragHandleDots2Icon />
                          <Link
                            to="/dash/feed/$id"
                            params={{
                              id: subItem.id,
                            }}
                          >
                            {subItem.title}
                          </Link>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                    ))}
                  </SidebarMenuSub>
                </CollapsibleContent>
              </>
            ) : (
              <>
                <SidebarMenuButton slot="trigger" tooltip={item.title}>
                  <DragHandleDots2Icon />
                  {item.icon}
                  <Link
                    to="/dash/feed/$id"
                    params={{
                      id: item.id,
                    }}
                  >
                    {item.title}
                  </Link>
                </SidebarMenuButton>
              </>
            )}
          </Collapsible>
        ))}
      </SidebarMenu>
    </SidebarGroup>
  );
}
