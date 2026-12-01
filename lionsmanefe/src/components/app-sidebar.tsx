import { useMemo } from 'react';
import { authClient } from '#/lib/auth-client';
import type { TreeFeedFolder } from '#/types/tree';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from '@/components/ui/sidebar';
import { $api } from '@/lib/api';
import { AddFeed } from './add-feed';
import { SidebarIcon } from './sidebar-icon';

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const feedQuery = $api.useQuery('get', '/feeds', {
    params: {
      query: {
        foldered: false,
      },
    },
  });

  const folderQuery = $api.useQuery('get', '/folders');

  const ffData = useMemo<Array<TreeFeedFolder>>(() => {
    const standaloneFeeds = (feedQuery.data ?? []).map((f) => ({
      id: `feed:${f.id}`,
      feedId: f.id,
      type: 'feed' as const,
      title: f.title || f.url,
      url: `/dash/feed/${f.id}`,
      isActive: false,
      icon: f.icon ?? undefined,
      unreadCount: f.unreadCount ?? 0,
    }));

    const folders = (folderQuery.data ?? []).map((f) => ({
      id: `folder:${f.id}`,
      folderId: f.id,
      type: 'folder' as const,
      title: f.name,
      url: `/dash/folder/${f.id}`,
      isActive: false,
      items: f.feeds.map((feed) => ({
        id: `feed:${feed.id}`,
        feedId: feed.id,
        type: 'feed' as const,
        title: feed.title || feed.url,
        url: `/dash/feed/${feed.id}`,
        icon: feed.icon ?? undefined,
        unreadCount: feed.unreadCount ?? 0,
      })),
    }));

    return [...standaloneFeeds, ...folders];
  }, [feedQuery.data, folderQuery.data]);

  const session = authClient.useSession();
  if (!session.data) {
    return <p>Error loading user</p>;
  }

  const user = {
    name: session.data.user.name,
    email: session.data.user.email,
    avatar:
      session.data.user.image ??
      'https://upload.wikimedia.org/wikipedia/en/9/97/Doc_Brown.JPG',
  };

  if (ffData) {
    return (
      <Sidebar collapsible="icon" {...props}>
        <SidebarIcon />
        <SidebarContent>
          <NavMain items={ffData} />
          <SidebarMenu>
            <SidebarMenuItem>
              <AddFeed />
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter>
          <NavUser user={user} />
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>
    );
  }
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarIcon />
      <SidebarContent>
        <SidebarMenuButton></SidebarMenuButton>
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
