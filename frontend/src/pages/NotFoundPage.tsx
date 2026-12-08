import { Link } from "react-router";
import { Button } from "@/components/ui/button";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
      <p className="text-5xl font-semibold tracking-tight">404</p>
      <p className="text-sm text-muted-foreground">Page not found</p>
      <Button variant="outline" render={<Link to="/documents" />}>
        Back to documents
      </Button>
    </div>
  );
}
