export interface Feed {
  id: string; // `feed:${feed.id}`
  feedId: string;
  type: 'feed';
  title: string;
  url: string;
  icon?: React.JSX.Element;
  isActive?: boolean;
}

export interface Folder {
  id: string; // `folder:${feed.id}`
  folderId: string;
  type: 'folder';
  title: string;
  url: string;
  icon?: React.JSX.Element;
  isActive?: boolean;
  items: Array<Feed> | undefined;
}

export type TreeFeedFolder = Feed | Folder;
