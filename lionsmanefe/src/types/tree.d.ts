export interface Feed {
  id: string; // `feed:${feed.id}`
  feedId: string;
  type: 'feed';
  title: string;
  url: string;
  icon?: string;
  isActive?: boolean;
  unreadCount: number;
}

export interface Folder {
  id: string; // `folder:${feed.id}`
  folderId: string;
  type: 'folder';
  title: string;
  url: string;
  icon?: string;
  isActive?: boolean;
  items: Array<Feed> | undefined;
}

export type TreeFeedFolder = Feed | Folder;
