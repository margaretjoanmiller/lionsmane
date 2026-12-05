import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import {
  feedsControllerFeedCountsOptions,
  feedsControllerGetFeedsOptions,
  foldersControllerGetFoldersOptions,
} from '#/client/@tanstack/react-query.gen.ts';
import { authClient } from '#/lib/auth-client';
import type { Feed as TreeFeed, TreeFeedFolder } from '#/types/tree';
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
import { AddFeed } from './add-feed';
import { SidebarIcon } from './sidebar-icon';

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const feedsQuery = useQuery({
    ...feedsControllerGetFeedsOptions({
      baseUrl: 'http://localhost:4000',
    }),
  });
  const foldersQuery = useQuery({
    ...foldersControllerGetFoldersOptions({
      baseUrl: 'http://localhost:4000',
    }),
  });
  const countsQuery = useQuery({
    ...feedsControllerFeedCountsOptions({
      baseUrl: 'http://localhost:4000',
    }),
  });

  const items = useMemo<Array<TreeFeedFolder>>(() => {
    const feeds = feedsQuery.data ?? [];
    const folders = foldersQuery.data ?? [];
    const unreads = countsQuery.data?.unreads ?? {};
    function toTreeFeed(feed: (typeof feeds)[number]): TreeFeed {
      return {
        id: `feed:${feed.id}`,
        feedId: feed.id,
        type: 'feed',
        title: feed.title || feed.url,
        url: `/dash/feed/${feed.id}`,
        icon: feed.icon ?? undefined,
        unreadCount: unreads[feed.id] ?? 0,
      };
    }
    const standaloneFeeds: Array<TreeFeed> = [];
    const feedsByFolder = new Map<string, Array<TreeFeed>>();
    for (const feed of feeds) {
      const treeFeed = toTreeFeed(feed);
      if (feed.folderId === null) {
        standaloneFeeds.push(treeFeed);
        continue;
      }
      const folderFeeds = feedsByFolder.get(feed.folderId) ?? [];
      folderFeeds.push(treeFeed);
      feedsByFolder.set(feed.folderId, folderFeeds);
    }
    const folderNodes: Array<TreeFeedFolder> = folders.map((folder) => ({
      id: `folder:${folder.id}`,
      folderId: folder.id,
      type: 'folder',
      title: folder.name,
      url: `/dash/folder/${folder.id}`,
      items: feedsByFolder.get(folder.id) ?? [],
    }));
    return [...standaloneFeeds, ...folderNodes];
  }, [feedsQuery.data, foldersQuery.data, countsQuery.data]);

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

  if (items) {
    return (
      <Sidebar collapsible="icon" {...props}>
        <SidebarIcon />
        <SidebarContent>
          <NavMain items={items} />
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
