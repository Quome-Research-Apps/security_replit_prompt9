import { Heart, Bed, Bath, Square, MapPin, Calendar, Home, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { Property } from "@shared/schema";

interface PropertyDetailModalProps {
  property: Property | null;
  isOpen: boolean;
  onClose: () => void;
  isFavorite?: boolean;
  onToggleFavorite?: (propertyId: string) => void;
}

export function PropertyDetailModal({
  property,
  isOpen,
  onClose,
  isFavorite = false,
  onToggleFavorite,
}: PropertyDetailModalProps) {
  if (!property) return null;

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(price);
  };

  const formatDate = (date: Date | string | null) => {
    if (!date) return "N/A";
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const propertyTypeLabels: Record<string, string> = {
    house: "House",
    condo: "Condo",
    townhouse: "Townhouse",
    apartment: "Apartment",
    land: "Land",
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] p-0 overflow-hidden">
        <ScrollArea className="max-h-[90vh]">
          <div className="relative">
            <img
              src={property.imageUrl || "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=1200&auto=format&fit=crop&q=60"}
              alt={property.address}
              className="w-full h-64 object-cover"
            />
            <div className="absolute top-4 left-4">
              <Badge variant="secondary" className="bg-background/90 backdrop-blur-sm">
                {propertyTypeLabels[property.propertyType] || property.propertyType}
              </Badge>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-4 right-4 bg-background/90 backdrop-blur-sm"
              onClick={() => onToggleFavorite?.(property.id)}
              data-testid="button-modal-favorite"
            >
              <Heart
                className={`h-5 w-5 transition-colors ${
                  isFavorite ? "fill-destructive text-destructive" : "text-muted-foreground"
                }`}
              />
            </Button>
          </div>

          <div className="p-6 space-y-6">
            <div>
              <p className="text-3xl font-bold text-primary" data-testid="text-modal-price">
                {formatPrice(property.price)}
              </p>
              <div className="flex items-center gap-2 mt-2 text-muted-foreground">
                <MapPin className="h-4 w-4" />
                <span data-testid="text-modal-address">
                  {property.address}, {property.city}, {property.state} {property.zipCode}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="flex flex-col items-center p-4 bg-muted rounded-lg">
                <Bed className="h-6 w-6 mb-2 text-primary" />
                <span className="text-2xl font-bold">{property.bedrooms}</span>
                <span className="text-sm text-muted-foreground">Bedrooms</span>
              </div>
              <div className="flex flex-col items-center p-4 bg-muted rounded-lg">
                <Bath className="h-6 w-6 mb-2 text-primary" />
                <span className="text-2xl font-bold">{property.bathrooms}</span>
                <span className="text-sm text-muted-foreground">Bathrooms</span>
              </div>
              <div className="flex flex-col items-center p-4 bg-muted rounded-lg">
                <Square className="h-6 w-6 mb-2 text-primary" />
                <span className="text-2xl font-bold">{property.squareFeet.toLocaleString()}</span>
                <span className="text-sm text-muted-foreground">Sq Ft</span>
              </div>
              <div className="flex flex-col items-center p-4 bg-muted rounded-lg">
                <Home className="h-6 w-6 mb-2 text-primary" />
                <span className="text-2xl font-bold">{property.yearBuilt || "N/A"}</span>
                <span className="text-sm text-muted-foreground">Year Built</span>
              </div>
            </div>

            {property.description && (
              <div>
                <h3 className="text-lg font-semibold mb-2">Description</h3>
                <p className="text-muted-foreground leading-relaxed" data-testid="text-modal-description">
                  {property.description}
                </p>
              </div>
            )}

            <div className="flex items-center gap-2 text-sm text-muted-foreground border-t pt-4">
              <Calendar className="h-4 w-4" />
              <span>Listed on {formatDate(property.listingDate)}</span>
            </div>

            <div className="flex gap-3">
              <Button className="flex-1" data-testid="button-contact-agent">
                Contact Agent
              </Button>
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => onToggleFavorite?.(property.id)}
                data-testid="button-save-property"
              >
                <Heart className={`h-4 w-4 mr-2 ${isFavorite ? "fill-destructive text-destructive" : ""}`} />
                {isFavorite ? "Saved" : "Save Property"}
              </Button>
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
