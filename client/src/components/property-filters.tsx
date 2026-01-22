import { useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import type { SearchFilters } from "@shared/schema";

interface PropertyFiltersProps {
  filters: SearchFilters;
  onFiltersChange: (filters: SearchFilters) => void;
  onSaveSearch?: () => void;
}

const propertyTypes = [
  { id: "house", label: "House" },
  { id: "condo", label: "Condo" },
  { id: "townhouse", label: "Townhouse" },
  { id: "apartment", label: "Apartment" },
  { id: "land", label: "Land" },
];

export function PropertyFilters({ filters, onFiltersChange, onSaveSearch }: PropertyFiltersProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [localFilters, setLocalFilters] = useState<SearchFilters>(filters);

  const formatPrice = (price: number) => {
    if (price >= 1000000) {
      return `$${(price / 1000000).toFixed(1)}M`;
    }
    return `$${(price / 1000).toFixed(0)}K`;
  };

  const handleApply = () => {
    onFiltersChange(localFilters);
    setIsOpen(false);
  };

  const handleClear = () => {
    const clearedFilters: SearchFilters = {};
    setLocalFilters(clearedFilters);
    onFiltersChange(clearedFilters);
    setIsOpen(false);
  };

  const handlePropertyTypeToggle = (typeId: string) => {
    const currentTypes = localFilters.propertyTypes || [];
    const newTypes = currentTypes.includes(typeId)
      ? currentTypes.filter((t) => t !== typeId)
      : [...currentTypes, typeId];
    setLocalFilters({ ...localFilters, propertyTypes: newTypes.length > 0 ? newTypes : undefined });
  };

  const activeFiltersCount = [
    filters.minPrice || filters.maxPrice,
    filters.minBedrooms || filters.maxBedrooms,
    filters.minBathrooms || filters.maxBathrooms,
    filters.minSquareFeet || filters.maxSquareFeet,
    filters.propertyTypes?.length,
    filters.city,
  ].filter(Boolean).length;

  return (
    <div className="flex items-center gap-3 flex-wrap">
      <div className="relative flex-1 min-w-[200px] max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Search by city..."
          value={filters.city || ""}
          onChange={(e) => onFiltersChange({ ...filters, city: e.target.value || undefined })}
          className="pl-10"
          data-testid="input-search-city"
        />
      </div>
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetTrigger asChild>
          <Button variant="outline" className="gap-2" data-testid="button-filters">
            <SlidersHorizontal className="h-4 w-4" />
            Filters
            {activeFiltersCount > 0 && (
              <span className="ml-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
                {activeFiltersCount}
              </span>
            )}
          </Button>
        </SheetTrigger>
        <SheetContent className="overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Filters</SheetTitle>
          </SheetHeader>
          <div className="mt-6 space-y-8">
            <div className="space-y-4">
              <Label className="text-base font-medium">Price Range</Label>
              <div className="space-y-2">
                <Slider
                  value={[localFilters.minPrice || 0, localFilters.maxPrice || 5000000]}
                  onValueChange={([min, max]) =>
                    setLocalFilters({
                      ...localFilters,
                      minPrice: min > 0 ? min : undefined,
                      maxPrice: max < 5000000 ? max : undefined,
                    })
                  }
                  min={0}
                  max={5000000}
                  step={50000}
                  data-testid="slider-price"
                />
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>{formatPrice(localFilters.minPrice || 0)}</span>
                  <span>{formatPrice(localFilters.maxPrice || 5000000)}</span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <Label className="text-base font-medium">Bedrooms</Label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((num) => (
                  <Button
                    key={num}
                    variant={localFilters.minBedrooms === num ? "default" : "outline"}
                    size="sm"
                    onClick={() =>
                      setLocalFilters({
                        ...localFilters,
                        minBedrooms: localFilters.minBedrooms === num ? undefined : num,
                      })
                    }
                    data-testid={`button-beds-${num}`}
                  >
                    {num}+
                  </Button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <Label className="text-base font-medium">Bathrooms</Label>
              <div className="flex gap-2">
                {[1, 2, 3, 4].map((num) => (
                  <Button
                    key={num}
                    variant={localFilters.minBathrooms === num ? "default" : "outline"}
                    size="sm"
                    onClick={() =>
                      setLocalFilters({
                        ...localFilters,
                        minBathrooms: localFilters.minBathrooms === num ? undefined : num,
                      })
                    }
                    data-testid={`button-baths-${num}`}
                  >
                    {num}+
                  </Button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <Label className="text-base font-medium">Square Feet</Label>
              <div className="space-y-2">
                <Slider
                  value={[localFilters.minSquareFeet || 0, localFilters.maxSquareFeet || 10000]}
                  onValueChange={([min, max]) =>
                    setLocalFilters({
                      ...localFilters,
                      minSquareFeet: min > 0 ? min : undefined,
                      maxSquareFeet: max < 10000 ? max : undefined,
                    })
                  }
                  min={0}
                  max={10000}
                  step={100}
                  data-testid="slider-sqft"
                />
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>{(localFilters.minSquareFeet || 0).toLocaleString()} sqft</span>
                  <span>{(localFilters.maxSquareFeet || 10000).toLocaleString()} sqft</span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <Label className="text-base font-medium">Property Type</Label>
              <div className="space-y-3">
                {propertyTypes.map((type) => (
                  <div key={type.id} className="flex items-center space-x-2">
                    <Checkbox
                      id={type.id}
                      checked={localFilters.propertyTypes?.includes(type.id) || false}
                      onCheckedChange={() => handlePropertyTypeToggle(type.id)}
                      data-testid={`checkbox-type-${type.id}`}
                    />
                    <label htmlFor={type.id} className="text-sm cursor-pointer">
                      {type.label}
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-3 pt-4 border-t">
              <Button variant="outline" onClick={handleClear} className="flex-1" data-testid="button-clear-filters">
                <X className="h-4 w-4 mr-2" />
                Clear
              </Button>
              <Button onClick={handleApply} className="flex-1" data-testid="button-apply-filters">
                Apply Filters
              </Button>
            </div>

            {onSaveSearch && (
              <Button
                variant="secondary"
                onClick={() => {
                  handleApply();
                  onSaveSearch();
                }}
                className="w-full"
                data-testid="button-save-search"
              >
                Save This Search
              </Button>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
