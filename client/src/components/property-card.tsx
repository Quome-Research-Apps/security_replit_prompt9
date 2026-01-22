import { Heart, Bed, Bath, Square, MapPin } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Property } from "@shared/schema";

interface PropertyCardProps {
  property: Property;
  isFavorite?: boolean;
  onToggleFavorite?: (propertyId: string) => void;
  onClick?: () => void;
}

export function PropertyCard({ property, isFavorite = false, onToggleFavorite, onClick }: PropertyCardProps) {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(price);
  };

  const formatSquareFeet = (sqft: number) => {
    return new Intl.NumberFormat("en-US").format(sqft);
  };

  const propertyTypeLabels: Record<string, string> = {
    house: "House",
    condo: "Condo",
    townhouse: "Townhouse",
    apartment: "Apartment",
    land: "Land",
  };

  return (
    <Card 
      className="group overflow-hidden hover-elevate cursor-pointer transition-all duration-200"
      onClick={onClick}
      data-testid={`card-property-${property.id}`}
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={property.imageUrl || "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800&auto=format&fit=crop&q=60"}
          alt={property.address}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute top-3 left-3">
          <Badge variant="secondary" className="bg-background/90 backdrop-blur-sm">
            {propertyTypeLabels[property.propertyType] || property.propertyType}
          </Badge>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="absolute top-3 right-3 bg-background/90 backdrop-blur-sm"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite?.(property.id);
          }}
          data-testid={`button-favorite-${property.id}`}
        >
          <Heart
            className={`h-5 w-5 transition-colors ${
              isFavorite ? "fill-destructive text-destructive" : "text-muted-foreground"
            }`}
          />
        </Button>
      </div>
      <CardContent className="p-4">
        <div className="space-y-3">
          <div>
            <p className="text-2xl font-bold text-primary" data-testid={`text-price-${property.id}`}>
              {formatPrice(property.price)}
            </p>
          </div>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <Bed className="h-4 w-4" />
              <span data-testid={`text-beds-${property.id}`}>{property.bedrooms} beds</span>
            </div>
            <div className="flex items-center gap-1">
              <Bath className="h-4 w-4" />
              <span data-testid={`text-baths-${property.id}`}>{property.bathrooms} baths</span>
            </div>
            <div className="flex items-center gap-1">
              <Square className="h-4 w-4" />
              <span data-testid={`text-sqft-${property.id}`}>{formatSquareFeet(property.squareFeet)} sqft</span>
            </div>
          </div>
          <div className="flex items-start gap-2 text-sm">
            <MapPin className="h-4 w-4 mt-0.5 text-muted-foreground flex-shrink-0" />
            <span className="text-foreground" data-testid={`text-address-${property.id}`}>
              {property.address}, {property.city}, {property.state} {property.zipCode}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
