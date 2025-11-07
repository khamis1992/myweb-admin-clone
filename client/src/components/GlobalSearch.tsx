import { useState, useEffect, useRef } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { 
  Search, 
  Users, 
  Briefcase, 
  CheckSquare, 
  FileText, 
  Calculator,
  User,
  Headphones,
  Target,
  File,
  Book,
  DollarSign,
  Loader2,
} from "lucide-react";
import { useLocation } from "wouter";

const iconMap: Record<string, any> = {
  Users,
  Briefcase,
  CheckSquare,
  FileText,
  Calculator,
  User,
  Headphones,
  Target,
  File,
  Book,
  DollarSign,
};

interface GlobalSearchProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function GlobalSearch({ open, onOpenChange }: GlobalSearchProps) {
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const [, setLocation] = useLocation();

  // Search query with debounce
  const { data: results = [], isLoading } = trpc.globalSearch.search.useQuery(
    { query, limit: 50 },
    { enabled: query.length >= 2 }
  );

  // Group results by module
  const groupedResults = results.reduce((acc, result) => {
    if (!acc[result.module]) {
      acc[result.module] = [];
    }
    acc[result.module].push(result);
    return acc;
  }, {} as Record<string, typeof results>);

  // Reset selected index when results change
  useEffect(() => {
    setSelectedIndex(0);
  }, [results]);

  // Focus input when dialog opens
  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 100);
    } else {
      setQuery("");
      setSelectedIndex(0);
    }
  }, [open]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!open) return;

      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) => Math.min(prev + 1, results.length - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) => Math.max(prev - 1, 0));
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (results[selectedIndex]) {
          handleSelectResult(results[selectedIndex]);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, selectedIndex, results]);

  const handleSelectResult = (result: typeof results[0]) => {
    setLocation(result.url);
    onOpenChange(false);
  };

  const getModuleLabel = (module: string) => {
    const labels: Record<string, string> = {
      customers: "Customers",
      projects: "Projects",
      tasks: "Tasks",
      invoices: "Invoices",
      estimates: "Estimates",
      proposals: "Proposals",
      staff: "Staff",
      tickets: "Support Tickets",
      leads: "Leads",
      documents: "Documents",
      contracts: "Contracts",
      "knowledge-base": "Knowledge Base",
      expenses: "Expenses",
    };
    return labels[module] || module;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl p-0 gap-0">
        <div className="flex items-center border-b px-4 py-3">
          <Search className="h-5 w-5 text-muted-foreground mr-3" />
          <Input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search across all modules... (customers, projects, invoices, etc.)"
            className="border-0 focus-visible:ring-0 focus-visible:ring-offset-0 text-base"
          />
          {isLoading && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground ml-2" />}
        </div>

        <div className="max-h-[500px] overflow-y-auto">
          {query.length < 2 && (
            <div className="p-8 text-center text-muted-foreground">
              <Search className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p className="text-sm">Type at least 2 characters to search</p>
              <p className="text-xs mt-2">Search across customers, projects, tasks, invoices, and more...</p>
            </div>
          )}

          {query.length >= 2 && results.length === 0 && !isLoading && (
            <div className="p-8 text-center text-muted-foreground">
              <Search className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p className="text-sm">No results found for "{query}"</p>
              <p className="text-xs mt-2">Try different keywords or check spelling</p>
            </div>
          )}

          {Object.entries(groupedResults).map(([module, moduleResults]) => (
            <div key={module} className="py-2">
              <div className="px-4 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                {getModuleLabel(module)} ({moduleResults.length})
              </div>
              {moduleResults.map((result, index) => {
                const globalIndex = results.indexOf(result);
                const Icon = result.icon ? iconMap[result.icon] : Search;
                
                return (
                  <button
                    key={`${result.module}-${result.id}`}
                    onClick={() => handleSelectResult(result)}
                    className={`w-full px-4 py-3 flex items-start gap-3 hover:bg-accent transition-colors ${
                      globalIndex === selectedIndex ? "bg-accent" : ""
                    }`}
                  >
                    <div className="mt-0.5">
                      {Icon && <Icon className="h-5 w-5 text-muted-foreground" />}
                    </div>
                    <div className="flex-1 text-left min-w-0">
                      <div className="font-medium truncate">{result.title}</div>
                      {result.subtitle && (
                        <div className="text-sm text-muted-foreground truncate">{result.subtitle}</div>
                      )}
                      {result.description && (
                        <div className="text-xs text-muted-foreground truncate mt-0.5">{result.description}</div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        <div className="border-t px-4 py-2 flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 bg-muted rounded text-xs">↑</kbd>
              <kbd className="px-1.5 py-0.5 bg-muted rounded text-xs">↓</kbd>
              <span>Navigate</span>
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 bg-muted rounded text-xs">Enter</kbd>
              <span>Select</span>
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 bg-muted rounded text-xs">Esc</kbd>
              <span>Close</span>
            </span>
          </div>
          <div>{results.length} results</div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
