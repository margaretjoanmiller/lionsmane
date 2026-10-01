import { Link } from '@tanstack/react-router';
import { useMemo } from 'react';
import { authClient } from '#/lib/auth-client';
import type { Feed, Folder, TreeFeedFolder } from '#/types/tree';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from '@/components/ui/sidebar';
import { $api } from '@/lib/api';
import RssIcon from '~icons/meteor-icons/rss';
import FolderBoldIcon from '~icons/solar/folder-bold';
import { ModeToggle } from './mode-toggle';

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
      icon: f.icon ? (
        <img src={f.icon} alt={`${f.title ?? 'Feed'} icon`} />
      ) : (
        <RssIcon />
      ),
    }));

    const folders = (folderQuery.data ?? []).map((f) => ({
      id: `folder:${f.id}`,
      folderId: f.id,
      type: 'folder' as const,
      title: f.name,
      url: `/dash/folder/${f.id}`,
      isActive: false,
      icon: <FolderBoldIcon />,
      items: f.feeds.map((feed) => ({
        id: `feed:${feed.id}`,
        feedId: feed.id,
        type: 'feed' as const,
        title: feed.title || feed.url,
        url: `/dash/feed/${feed.id}`,
        icon: feed.icon ? (
          <img src={feed.icon} alt={`${feed.title ?? 'Feed'} icon`} />
        ) : (
          <RssIcon />
        ),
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
        <SidebarHeader>
          <ModeToggle />
        </SidebarHeader>
        <SidebarContent>
          <NavMain items={ffData} />
          <SidebarMenuButton>
            <Link to="/dash/add-feed">Add feed</Link>
          </SidebarMenuButton>
        </SidebarContent>
        <SidebarFooter>
          <NavUser user={user} />
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>
    );
  } else {
    return (
      <Sidebar collapsible="icon" {...props}>
        <SidebarHeader>
          <ModeToggle />
        </SidebarHeader>
        <SidebarContent></SidebarContent>
        <SidebarFooter>
          <NavUser user={user} />
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>
    );
  }
}
