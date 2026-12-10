import { Outlet } from "react-router";
import Sidebar from "@/components/layout/Sidebar";
import Topbar from "@/components/layout/Topbar";

export default function AppLayout() {
  return (
    <div className="flex h-screen overflow-hidden bg-background text-foreground">
      <div className="hidden w-[240px] shrink-0 md:block">
        <Sidebar />
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />
        <main className="flex-1 overflow-y-auto bg-zinc-50/70 p-6 dark:bg-zinc-950/40">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
