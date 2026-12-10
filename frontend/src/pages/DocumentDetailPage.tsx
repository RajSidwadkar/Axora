import { Link, useParams } from "react-router";
import { EmptyState, ErrorState, LoadingState } from "@/components/states";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import AddToCollection from "@/features/documents/AddToCollection";
import DocumentHeader from "@/features/documents/DocumentHeader";
import MetadataPanel from "@/features/documents/MetadataPanel";
import PreviewPanel from "@/features/documents/PreviewPanel";
import TagEditor from "@/features/documents/TagEditor";
import VersionsPanel from "@/features/documents/VersionsPanel";
import { useDocument } from "@/features/documents/hooks";

export default function DocumentDetailPage() {
  const { id } = useParams();
  const documentId = Number(id);
  const isValidId = Number.isInteger(documentId) && documentId > 0;
  const { data, isLoading, isError, refetch } = useDocument(documentId);

  if (isLoading) {
    return <LoadingState label="Loading document..." />;
  }

  if (isError) {
    return (
      <div className="space-y-4">
        <ErrorState
          message="Document not found"
          onRetry={() => refetch()}
        />
        <Button variant="outline" render={<Link to="/documents" />}>
          Back to documents
        </Button>
      </div>
    );
  }

  if (!isValidId || !data) {
    return (
      <EmptyState
        title="Document not found"
        action={
          <Button variant="outline" render={<Link to="/documents" />}>
            Back to documents
          </Button>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <DocumentHeader document={data} />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <PreviewPanel documentId={data.id} />
        </div>
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Tags</CardTitle>
            </CardHeader>
            <CardContent>
              <TagEditor documentId={data.id} tags={data.tags} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Collections</CardTitle>
            </CardHeader>
            <CardContent>
              <AddToCollection documentId={data.id} />
            </CardContent>
          </Card>

          <MetadataPanel metadata={data.metadata} />
          <VersionsPanel documentId={data.id} versions={data.versions} />
        </div>
      </div>
    </div>
  );
}
