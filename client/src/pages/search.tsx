import { useState, useEffect, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Map, List, Pentagon, Circle, X, Save } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { PropertyCard } from "@/components/property-card";
import { PropertyFilters } from "@/components/property-filters";
import { PropertyMap } from "@/components/property-map";
import { PropertyDetailModal } from "@/components/property-detail-modal";
import type { Property, Favorite, SearchFilters, GeoArea } from "@shared/schema";

export default function SearchPage() {
  const { toast } = useToast();
  const [viewMode, setViewMode] = useState<"map" | "list">("map");
  const [filters, setFilters] = useState<SearchFilters>({});
  const [geoArea, setGeoArea] = useState<GeoArea | null>(null);
  const [drawingMode, setDrawingMode] = useState<"polygon" | "circle" | null>(null);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [searchName, setSearchName] = useState("");
  const [emailAlerts, setEmailAlerts] = useState(false);

  const buildQueryString = (filters: SearchFilters) => {
    const params = new URLSearchParams();
    if (filters.minPrice) params.set("minPrice", String(filters.minPrice));
    if (filters.maxPrice) params.set("maxPrice", String(filters.maxPrice));
    if (filters.minBedrooms) params.set("minBedrooms", String(filters.minBedrooms));
    if (filters.maxBedrooms) params.set("maxBedrooms", String(filters.maxBedrooms));
    if (filters.minBathrooms) params.set("minBathrooms", String(filters.minBathrooms));
    if (filters.maxBathrooms) params.set("maxBathrooms", String(filters.maxBathrooms));
    if (filters.minSquareFeet) params.set("minSquareFeet", String(filters.minSquareFeet));
    if (filters.maxSquareFeet) params.set("maxSquareFeet", String(filters.maxSquareFeet));
    if (filters.propertyTypes?.length) params.set("propertyTypes", filters.propertyTypes.join(","));
    if (filters.city) params.set("city", filters.city);
    if (filters.state) params.set("state", filters.state);
    return params.toString();
  };

  const queryString = buildQueryString(filters);
  const apiUrl = queryString ? `/api/properties?${queryString}` : "/api/properties";

  const { data: properties, isLoading: propertiesLoading } = useQuery<Property[]>({
    queryKey: ["/api/properties", queryString],
    queryFn: async () => {
      const res = await fetch(apiUrl, { credentials: "include" });
      if (!res.ok) throw new Error(`${res.status}: ${res.statusText}`);
      return res.json();
    },
  });

  const { data: favorites } = useQuery<Favorite[]>({
    queryKey: ["/api/favorites"],
  });

  const favoriteIds = useMemo(() => new Set(favorites?.map((f) => f.propertyId) || []), [favorites]);

  const toggleFavoriteMutation = useMutation({
    mutationFn: async (propertyId: string) => {
      const isFavorite = favoriteIds.has(propertyId);
      if (isFavorite) {
        await apiRequest("DELETE", `/api/favorites/${propertyId}`);
      } else {
        await apiRequest("POST", "/api/favorites", { propertyId });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/favorites"] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update favorites",
        variant: "destructive",
      });
    },
  });

  const saveSearchMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/saved-searches", {
        name: searchName,
        filters,
        geoArea,
        emailAlerts,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/saved-searches"] });
      setShowSaveDialog(false);
      setSearchName("");
      setEmailAlerts(false);
      toast({
        title: "Search Saved",
        description: "Your search has been saved successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save search",
        variant: "destructive",
      });
    },
  });

  const filteredProperties = useMemo(() => {
    if (!properties) return [];
    
    return properties.filter((property) => {
      if (geoArea) {
        if (geoArea.type === "polygon" && geoArea.coordinates) {
          const isInPolygon = pointInPolygon(
            [property.latitude, property.longitude],
            geoArea.coordinates
          );
          if (!isInPolygon) return false;
        } else if (geoArea.type === "circle" && geoArea.center && geoArea.radius) {
          const distance = haversineDistance(
            geoArea.center[0],
            geoArea.center[1],
            property.latitude,
            property.longitude
          );
          if (distance > geoArea.radius) return false;
        }
      }
      return true;
    });
  }, [properties, geoArea]);

  const mapCenter: [number, number] = useMemo(() => {
    if (filteredProperties.length > 0) {
      const avgLat = filteredProperties.reduce((sum, p) => sum + p.latitude, 0) / filteredProperties.length;
      const avgLng = filteredProperties.reduce((sum, p) => sum + p.longitude, 0) / filteredProperties.length;
      return [avgLat, avgLng];
    }
    return [39.8283, -98.5795];
  }, [filteredProperties]);

  const handleDrawComplete = (area: GeoArea) => {
    setGeoArea(area);
    setDrawingMode(null);
    toast({
      title: "Area Selected",
      description: "Properties will be filtered to this area.",
    });
  };

  const handleClearArea = () => {
    setGeoArea(null);
    toast({
      title: "Area Cleared",
      description: "Showing all properties matching your filters.",
    });
  };

  return (
    <div className="h-full flex flex-col">
      <div className="p-4 border-b bg-background space-y-4">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <h1 className="text-2xl font-bold">Search Properties</h1>
          <div className="flex items-center gap-2">
            <Button
              variant={viewMode === "map" ? "default" : "outline"}
              size="sm"
              onClick={() => setViewMode("map")}
              data-testid="button-map-view"
            >
              <Map className="h-4 w-4 mr-2" />
              Map
            </Button>
            <Button
              variant={viewMode === "list" ? "default" : "outline"}
              size="sm"
              onClick={() => setViewMode("list")}
              data-testid="button-list-view"
            >
              <List className="h-4 w-4 mr-2" />
              List
            </Button>
          </div>
        </div>
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <PropertyFilters
            filters={filters}
            onFiltersChange={setFilters}
            onSaveSearch={() => setShowSaveDialog(true)}
          />
          <div className="flex items-center gap-2">
            {viewMode === "map" && (
              <>
                <Button
                  variant={drawingMode === "polygon" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setDrawingMode(drawingMode === "polygon" ? null : "polygon")}
                  data-testid="button-draw-polygon"
                >
                  <Pentagon className="h-4 w-4 mr-2" />
                  Draw Area
                </Button>
                <Button
                  variant={drawingMode === "circle" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setDrawingMode(drawingMode === "circle" ? null : "circle")}
                  data-testid="button-draw-circle"
                >
                  <Circle className="h-4 w-4 mr-2" />
                  Draw Circle
                </Button>
                {geoArea && (
                  <Button variant="ghost" size="sm" onClick={handleClearArea} data-testid="button-clear-area">
                    <X className="h-4 w-4 mr-2" />
                    Clear Area
                  </Button>
                )}
              </>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowSaveDialog(true)}
              data-testid="button-save-current-search"
            >
              <Save className="h-4 w-4 mr-2" />
              Save Search
            </Button>
          </div>
        </div>
        <p className="text-sm text-muted-foreground">
          {propertiesLoading ? (
            <Skeleton className="h-4 w-32 inline-block" />
          ) : (
            `${filteredProperties.length} properties found`
          )}
        </p>
      </div>

      <div className="flex-1 overflow-hidden">
        {viewMode === "map" ? (
          <PropertyMap
            properties={filteredProperties}
            selectedProperty={selectedProperty}
            onPropertySelect={setSelectedProperty}
            onDrawComplete={handleDrawComplete}
            center={mapCenter}
            zoom={filteredProperties.length > 0 ? 10 : 4}
            className="h-full"
            drawingMode={drawingMode}
          />
        ) : (
          <div className="h-full overflow-y-auto p-4">
            {propertiesLoading ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                  <Skeleton key={i} className="h-80 w-full" />
                ))}
              </div>
            ) : filteredProperties.length > 0 ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {filteredProperties.map((property) => (
                  <PropertyCard
                    key={property.id}
                    property={property}
                    isFavorite={favoriteIds.has(property.id)}
                    onToggleFavorite={(id) => toggleFavoriteMutation.mutate(id)}
                    onClick={() => setSelectedProperty(property)}
                  />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center">
                <Map className="h-16 w-16 text-muted-foreground/20 mb-4" />
                <h3 className="text-lg font-semibold">No Properties Found</h3>
                <p className="text-muted-foreground max-w-md">
                  Try adjusting your filters or search area to find more properties.
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      <PropertyDetailModal
        property={selectedProperty}
        isOpen={!!selectedProperty}
        onClose={() => setSelectedProperty(null)}
        isFavorite={selectedProperty ? favoriteIds.has(selectedProperty.id) : false}
        onToggleFavorite={(id) => toggleFavoriteMutation.mutate(id)}
      />

      <Dialog open={showSaveDialog} onOpenChange={setShowSaveDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Save Search</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="search-name">Search Name</Label>
              <Input
                id="search-name"
                placeholder="e.g., Downtown condos under $500K"
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
                data-testid="input-search-name"
              />
            </div>
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="email-alerts"
                checked={emailAlerts}
                onChange={(e) => setEmailAlerts(e.target.checked)}
                className="rounded border-input"
                data-testid="checkbox-email-alerts"
              />
              <Label htmlFor="email-alerts" className="text-sm cursor-pointer">
                Email me when new properties match this search
              </Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowSaveDialog(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => saveSearchMutation.mutate()}
              disabled={!searchName.trim() || saveSearchMutation.isPending}
              data-testid="button-confirm-save-search"
            >
              Save Search
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function pointInPolygon(point: [number, number], polygon: number[][]): boolean {
  const [x, y] = point;
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i];
    const [xj, yj] = polygon[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) {
      inside = !inside;
    }
  }
  return inside;
}

function haversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}
