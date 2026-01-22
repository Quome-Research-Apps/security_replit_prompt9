import { Search, Bell, BellOff, Trash2, Play } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import type { SavedSearch, SearchFilters } from "@shared/schema";

interface SavedSearchCardProps {
  savedSearch: SavedSearch;
  onDelete: (id: string) => void;
  onToggleAlerts: (id: string, enabled: boolean) => void;
  onRun: (savedSearch: SavedSearch) => void;
}

export function SavedSearchCard({ savedSearch, onDelete, onToggleAlerts, onRun }: SavedSearchCardProps) {
  const filters = savedSearch.filters as SearchFilters;
  
  const formatPrice = (price: number) => {
    if (price >= 1000000) {
      return `$${(price / 1000000).toFixed(1)}M`;
    }
    return `$${(price / 1000).toFixed(0)}K`;
  };

  const filterBadges = [];
  
  if (filters.minPrice || filters.maxPrice) {
    const min = filters.minPrice ? formatPrice(filters.minPrice) : "$0";
    const max = filters.maxPrice ? formatPrice(filters.maxPrice) : "$5M+";
    filterBadges.push(`${min} - ${max}`);
  }
  
  if (filters.minBedrooms) {
    filterBadges.push(`${filters.minBedrooms}+ beds`);
  }
  
  if (filters.minBathrooms) {
    filterBadges.push(`${filters.minBathrooms}+ baths`);
  }
  
  if (filters.propertyTypes?.length) {
    filterBadges.push(filters.propertyTypes.join(", "));
  }
  
  if (filters.city) {
    filterBadges.push(filters.city);
  }

  const hasGeoArea = savedSearch.geoArea !== null;

  return (
    <Card className="hover-elevate" data-testid={`card-saved-search-${savedSearch.id}`}>
      <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <Search className="h-4 w-4 text-primary" />
          {savedSearch.name}
        </CardTitle>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2">
            {savedSearch.emailAlerts ? (
              <Bell className="h-4 w-4 text-primary" />
            ) : (
              <BellOff className="h-4 w-4 text-muted-foreground" />
            )}
            <Switch
              checked={savedSearch.emailAlerts || false}
              onCheckedChange={(checked) => onToggleAlerts(savedSearch.id, checked)}
              data-testid={`switch-alerts-${savedSearch.id}`}
            />
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {filterBadges.map((badge, index) => (
            <Badge key={index} variant="secondary">
              {badge}
            </Badge>
          ))}
          {hasGeoArea && (
            <Badge variant="outline" className="border-primary text-primary">
              Map Area
            </Badge>
          )}
          {filterBadges.length === 0 && !hasGeoArea && (
            <span className="text-sm text-muted-foreground">No filters applied</span>
          )}
        </div>
        
        <div className="flex items-center justify-between pt-2 border-t">
          <span className="text-sm text-muted-foreground">
            Created {new Date(savedSearch.createdAt!).toLocaleDateString()}
          </span>
          <div className="flex gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onDelete(savedSearch.id)}
              data-testid={`button-delete-search-${savedSearch.id}`}
            >
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
            <Button
              size="sm"
              onClick={() => onRun(savedSearch)}
              data-testid={`button-run-search-${savedSearch.id}`}
            >
              <Play className="h-4 w-4 mr-2" />
              Run Search
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
