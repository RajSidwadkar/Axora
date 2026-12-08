import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import CollectionsPanel from "@/features/collections/CollectionsPanel";
import TagsPanel from "@/features/collections/TagsPanel";

export default function CollectionsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">
        Collections and Tags
      </h1>

      <Tabs defaultValue="collections" className="space-y-4">
        <TabsList>
          <TabsTrigger value="collections">Collections</TabsTrigger>
          <TabsTrigger value="tags">Tags</TabsTrigger>
        </TabsList>

        <TabsContent value="collections">
          <CollectionsPanel />
        </TabsContent>

        <TabsContent value="tags">
          <TagsPanel />
        </TabsContent>
      </Tabs>
    </div>
  );
}
