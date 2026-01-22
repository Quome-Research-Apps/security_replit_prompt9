import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Heart, Search } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PropertyCard } from "@/components/property-card";
import { PropertyDetailModal } from "@/components/property-detail-modal";
import type { Property, Favorite } from "@shared/schema";

export default function FavoritesPage() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);

  const { data: favorites, isLoading: favoritesLoading } = useQuery<Favorite[]>({
    queryKey: ["/api/favorites"],
  });

  const { data: properties, isLoading: propertiesLoading } = useQuery<Property[]>({
    queryKey: ["/api/properties"],
  });

  const favoriteProperties = useMemo(() => {
    if (!favorites || !properties) return [];
    const favoriteIds = new Set(favorites.map((f) => f.propertyId));
    return properties.filter((p) => favoriteIds.has(p.id));
  }, [favorites, properties]);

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

  const isLoading = favoritesLoading || propertiesLoading;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Heart className="h-6 w-6 text-destructive" />
            My Favorites
          </h1>
          <p className="text-muted-foreground mt-1">
            Properties you've saved for later.
          </p>
        </div>
        <Button variant="outline" onClick={() => setLocation("/search")} data-testid="button-browse-properties">
          <Search className="h-4 w-4 mr-2" />
          Browse Properties
        </Button>
      </div>

      {isLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-80 w-full" />
          ))}
        </div>
      ) : favoriteProperties.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {favoriteProperties.map((property) => (
            <PropertyCard
              key={property.id}
              property={property}
              isFavorite={true}
              onToggleFavorite={(id) => toggleFavoriteMutation.mutate(id)}
              onClick={() => setSelectedProperty(property)}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <Heart className="h-16 w-16 text-muted-foreground/20 mb-4" />
          <h3 className="text-lg font-semibold">No Favorites Yet</h3>
          <p className="text-muted-foreground max-w-md mb-6">
            Start browsing properties and save the ones you love by clicking the heart icon.
          </p>
          <Button onClick={() => setLocation("/search")} data-testid="button-explore-homes">
            Explore Homes
          </Button>
        </div>
      )}

      <PropertyDetailModal
        property={selectedProperty}
        isOpen={!!selectedProperty}
        onClose={() => setSelectedProperty(null)}
        isFavorite={selectedProperty ? favoriteIds.has(selectedProperty.id) : false}
        onToggleFavorite={(id) => toggleFavoriteMutation.mutate(id)}
      />
    </div>
  );
}
