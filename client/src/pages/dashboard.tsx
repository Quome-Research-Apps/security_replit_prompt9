import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Search, Heart, BookmarkCheck, TrendingUp, Home, ArrowRight } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PropertyCard } from "@/components/property-card";
import type { Property, SavedSearch, Favorite } from "@shared/schema";

export default function DashboardPage() {
  const { user } = useAuth();

  const { data: properties, isLoading: propertiesLoading } = useQuery<Property[]>({
    queryKey: ["/api/properties", { limit: 4 }],
  });

  const { data: favorites, isLoading: favoritesLoading } = useQuery<Favorite[]>({
    queryKey: ["/api/favorites"],
  });

  const { data: savedSearches, isLoading: searchesLoading } = useQuery<SavedSearch[]>({
    queryKey: ["/api/saved-searches"],
  });

  const favoriteIds = new Set(favorites?.map((f) => f.propertyId) || []);

  const stats = [
    {
      title: "Properties Available",
      value: properties?.length || 0,
      icon: Home,
      color: "text-blue-500",
      bgColor: "bg-blue-500/10",
    },
    {
      title: "Saved Favorites",
      value: favorites?.length || 0,
      icon: Heart,
      color: "text-red-500",
      bgColor: "bg-red-500/10",
    },
    {
      title: "Saved Searches",
      value: savedSearches?.length || 0,
      icon: BookmarkCheck,
      color: "text-green-500",
      bgColor: "bg-green-500/10",
    },
  ];

  return (
    <div className="p-6 space-y-8">
      <div>
        <h1 className="text-3xl font-bold">
          Welcome back, {user?.firstName || "there"}!
        </h1>
        <p className="text-muted-foreground mt-1">
          Here's what's happening with your property search.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {stats.map((stat, index) => (
          <Card key={index}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{stat.title}</p>
                  <p className="text-3xl font-bold mt-1">
                    {propertiesLoading || favoritesLoading || searchesLoading ? (
                      <Skeleton className="h-9 w-16" />
                    ) : (
                      stat.value
                    )}
                  </p>
                </div>
                <div className={`w-12 h-12 rounded-lg ${stat.bgColor} flex items-center justify-center`}>
                  <stat.icon className={`h-6 w-6 ${stat.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0">
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              Recent Listings
            </CardTitle>
            <Link href="/search">
              <Button variant="ghost" size="sm" className="gap-1" data-testid="button-view-all-listings">
                View All
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {propertiesLoading ? (
              <div className="grid gap-4">
                {[1, 2].map((i) => (
                  <Skeleton key={i} className="h-32 w-full" />
                ))}
              </div>
            ) : properties && properties.length > 0 ? (
              <div className="grid gap-4">
                {properties.slice(0, 2).map((property) => (
                  <div key={property.id} className="flex gap-4 p-3 rounded-lg bg-muted/50 hover-elevate">
                    <img
                      src={property.imageUrl || "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=200&auto=format&fit=crop&q=60"}
                      alt={property.address}
                      className="w-24 h-20 object-cover rounded-md"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-primary">
                        ${property.price.toLocaleString()}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {property.bedrooms} bed • {property.bathrooms} bath • {property.squareFeet.toLocaleString()} sqft
                      </p>
                      <p className="text-sm truncate">
                        {property.city}, {property.state}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Home className="h-12 w-12 mx-auto mb-3 opacity-20" />
                <p>No properties available yet</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0">
            <CardTitle className="flex items-center gap-2">
              <Search className="h-5 w-5 text-primary" />
              Quick Actions
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Link href="/search">
              <Button className="w-full justify-start gap-3" size="lg" data-testid="button-search-properties">
                <Search className="h-5 w-5" />
                Search Properties
              </Button>
            </Link>
            <Link href="/saved-searches">
              <Button variant="outline" className="w-full justify-start gap-3" size="lg" data-testid="button-view-saved-searches">
                <BookmarkCheck className="h-5 w-5" />
                View Saved Searches
              </Button>
            </Link>
            <Link href="/favorites">
              <Button variant="outline" className="w-full justify-start gap-3" size="lg" data-testid="button-view-favorites">
                <Heart className="h-5 w-5" />
                View Favorites
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
