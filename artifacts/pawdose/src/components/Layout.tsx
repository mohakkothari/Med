import { Link, useLocation } from "wouter";
import { Home, Pill, Plus, Camera } from "lucide-react";
import { cn } from "@/lib/utils";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  return (
    <div className="min-h-screen bg-gray-100 flex justify-center w-full">
      <div className="w-full max-w-[430px] bg-background relative shadow-2xl flex flex-col h-[100dvh] overflow-hidden">
        
        <main className="flex-1 overflow-y-auto no-scrollbar pb-24 relative">
          {children}
        </main>

        <div className="absolute bottom-0 left-0 right-0 bg-card border-t border-border/50 pb-safe shadow-[0_-8px_30px_rgba(0,0,0,0.04)] px-6 py-3 rounded-t-3xl z-50">
          <div className="flex justify-between items-center relative">
            <Link 
              href="/" 
              className={cn(
                "flex flex-col items-center p-2 rounded-xl transition-colors duration-200",
                location === "/" ? "text-primary" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Home className={cn("w-6 h-6 mb-1", location === "/" && "fill-primary/20")} />
              <span className="text-[10px] font-medium">Home</span>
            </Link>

            {/* Central Floating Action Button Area */}
            <div className="relative -top-8 flex justify-center">
              <Link 
                href="/medications/new"
                className="flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-tr from-primary to-teal-400 text-white shadow-xl shadow-primary/30 hover:scale-105 hover:shadow-primary/40 active:scale-95 transition-all duration-300"
              >
                <Camera className="w-7 h-7" />
              </Link>
            </div>

            <Link 
              href="/medications" 
              className={cn(
                "flex flex-col items-center p-2 rounded-xl transition-colors duration-200",
                location.startsWith("/medications") && location !== "/medications/new" ? "text-primary" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Pill className={cn("w-6 h-6 mb-1", location.startsWith("/medications") && location !== "/medications/new" && "fill-primary/20")} />
              <span className="text-[10px] font-medium">Meds</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
