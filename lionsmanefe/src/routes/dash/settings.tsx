import { createFileRoute } from '@tanstack/react-router';

import { OpmlUpload } from '#/components/opml-upload.tsx';
import { Label } from '#/components/ui/label.tsx';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '#/components/ui/tabs.tsx';

export const Route = createFileRoute('/dash/settings')({
  component: UserSettings,
});

function UserSettings() {
  const downloadUrl =
    import.meta.env.VITE_HOST_URL + '/feeds/opml' || 'http://localhost:4000/feeds/opml';
  return (
    <div className="container mx-auto flex flex-col py-10">
      <h1 className="mb-4 text-2xl font-bold">Settings</h1>
      <Tabs defaultSelectedKey="account" className="w-100">
        <TabsList>
          <TabsTrigger id="account">Account</TabsTrigger>
          <TabsTrigger id="opml">Import/Export Feeds</TabsTrigger>
        </TabsList>
        <TabsContent id="account">todo</TabsContent>
        <TabsContent id="opml">
          <OpmlUpload />
          <a className="my-2 no-underline hover:underline" download="feeds.opml" href={downloadUrl}>
            <Label>Export OPML File</Label>
          </a>
        </TabsContent>
      </Tabs>
    </div>
  );
}
