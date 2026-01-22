import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { BookmarkCheck, Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { SavedSearchCard } from "@/components/saved-search-card";
import type { SavedSearch } from "@shared/schema";

export default function SavedSearchesPage() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const { data: savedSearches, isLoading } = useQuery<SavedSearch[]>({
    queryKey: ["/api/saved-searches"],
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/saved-searches/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/saved-searches"] });
      toast({
        title: "Search Deleted",
        description: "Your saved search has been removed.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete search",
        variant: "destructive",
      });
    },
  });

  const toggleAlertsMutation = useMutation({
    mutationFn: async ({ id, enabled }: { id: string; enabled: boolean }) => {
      await apiRequest("PATCH", `/api/saved-searches/${id}`, { emailAlerts: enabled });
    },
    onSuccess: (_, { enabled }) => {
      queryClient.invalidateQueries({ queryKey: ["/api/saved-searches"] });
      toast({
        title: enabled ? "Alerts Enabled" : "Alerts Disabled",
        description: enabled
          ? "You'll receive emails for new matching properties."
          : "You won't receive email alerts for this search.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update alert settings",
        variant: "destructive",
      });
    },
  });

  const handleRunSearch = (savedSearch: SavedSearch) => {
    const params = new URLSearchParams();
    const filters = savedSearch.filters as Record<string, any>;
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        params.set(key, Array.isArray(value) ? value.join(",") : String(value));
      }
    });
    
    setLocation(`/search?${params.toString()}`);
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <BookmarkCheck className="h-6 w-6 text-primary" />
            Saved Searches
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage your saved search criteria and email alerts.
          </p>
        </div>
        <Button onClick={() => setLocation("/search")} data-testid="button-new-search">
          <Plus className="h-4 w-4 mr-2" />
          New Search
        </Button>
      </div>

      {isLoading ? (
        <div className="grid gap-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-40 w-full" />
          ))}
        </div>
      ) : savedSearches && savedSearches.length > 0 ? (
        <div className="grid gap-4">
          {savedSearches.map((search) => (
            <SavedSearchCard
              key={search.id}
              savedSearch={search}
              onDelete={(id) => deleteMutation.mutate(id)}
              onToggleAlerts={(id, enabled) => toggleAlertsMutation.mutate({ id, enabled })}
              onRun={handleRunSearch}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <BookmarkCheck className="h-16 w-16 text-muted-foreground/20 mb-4" />
          <h3 className="text-lg font-semibold">No Saved Searches</h3>
          <p className="text-muted-foreground max-w-md mb-6">
            Save your search criteria to quickly access them later and receive email alerts for new matches.
          </p>
          <Button onClick={() => setLocation("/search")} data-testid="button-start-searching">
            Start Searching
          </Button>
        </div>
      )}
    </div>
  );
}
