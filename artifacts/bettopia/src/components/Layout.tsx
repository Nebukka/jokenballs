import React, { useState, useEffect } from "react";
import { Sidebar } from "./Sidebar";
import { Navbar } from "./Navbar";
import { MessageSquare } from "lucide-react";

export function Layout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(() => window.innerWidth >= 768);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setSidebarOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <div className="min-h-[100dvh] bg-background text-foreground dark">
      <Sidebar isOpen={sidebarOpen} onToggle={() => setSidebarOpen((v) => !v)} />

      {/* Reopen button when sidebar is closed */}
      {!sidebarOpen && (
        <button
          onClick={() => setSidebarOpen(true)}
          className="fixed left-0 top-1/2 -translate-y-1/2 z-50 bg-card border border-border border-l-0 rounded-r-lg px-1.5 py-3 flex flex-col items-center gap-1 hover:bg-primary/20 hover:border-primary/50 transition-all group"
          title="Open chat"
        >
          <MessageSquare className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
        </button>
      )}

      <Navbar sidebarOpen={sidebarOpen} />
      <main className={`pt-16 min-h-[100dvh] transition-all duration-300 ${sidebarOpen ? "pl-72" : "pl-0"}`}>
        <div className="p-6">
          {children}
        </div>
      </main>
    </div>
  );
}
