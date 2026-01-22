import { Link } from "wouter";
import { Home, Search, Heart, Bell, MapPin, Shield, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ThemeToggle } from "@/components/theme-toggle";

const features = [
  {
    icon: Search,
    title: "Smart Search",
    description: "Find your dream home with powerful filters and real-time listings from multiple sources.",
  },
  {
    icon: MapPin,
    title: "Map-Based Discovery",
    description: "Draw custom search areas on an interactive map to find properties exactly where you want them.",
  },
  {
    icon: Heart,
    title: "Save Favorites",
    description: "Keep track of properties you love and compare them side-by-side to make the best decision.",
  },
  {
    icon: Bell,
    title: "Instant Alerts",
    description: "Get notified immediately when new properties match your saved search criteria.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16 gap-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center">
                <Home className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="font-bold text-xl">HomeFind</span>
            </div>
            <div className="flex items-center gap-3">
              <ThemeToggle />
              <a href="/api/login">
                <Button data-testid="button-login">Sign In</Button>
              </a>
            </div>
          </div>
        </div>
      </nav>

      <section className="pt-32 pb-20 px-4">
        <div className="container mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="space-y-4">
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-bold leading-tight">
                  Find Your Perfect
                  <span className="text-primary block">Dream Home</span>
                </h1>
                <p className="text-lg text-muted-foreground max-w-lg">
                  Discover thousands of listings with our personalized real estate search portal. 
                  Save searches, get alerts, and find exactly what you're looking for.
                </p>
              </div>
              <div className="flex flex-wrap gap-4">
                <a href="/api/login">
                  <Button size="lg" className="gap-2" data-testid="button-get-started">
                    Get Started
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </a>
                <Button size="lg" variant="outline" data-testid="button-view-demo">
                  View Demo
                </Button>
              </div>
              <div className="flex items-center gap-6 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Shield className="h-4 w-4 text-primary" />
                  <span>Free to use</span>
                </div>
                <div className="flex items-center gap-2">
                  <Bell className="h-4 w-4 text-primary" />
                  <span>Real-time alerts</span>
                </div>
              </div>
            </div>
            <div className="relative">
              <div className="relative aspect-[4/3] rounded-2xl overflow-hidden shadow-2xl ring-1 ring-border">
                <img
                  src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&auto=format&fit=crop&q=80"
                  alt="Beautiful modern home"
                  className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                <div className="absolute bottom-6 left-6 right-6">
                  <div className="bg-background/90 backdrop-blur-sm rounded-lg p-4 shadow-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-bold text-lg">$1,250,000</p>
                        <p className="text-sm text-muted-foreground">Modern Villa • 4 bed • 3 bath</p>
                      </div>
                      <Button size="icon" variant="ghost">
                        <Heart className="h-5 w-5" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
              <div className="absolute -top-4 -right-4 w-24 h-24 bg-primary/10 rounded-full blur-2xl" />
              <div className="absolute -bottom-8 -left-8 w-32 h-32 bg-primary/10 rounded-full blur-2xl" />
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 px-4 bg-muted/50">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-serif font-bold mb-4">Why Choose HomeFind?</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              We provide the tools you need to find your perfect home with ease and confidence.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <Card key={index} className="hover-elevate border-0 bg-background">
                <CardContent className="p-6 space-y-4">
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                    <feature.icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="font-semibold text-lg">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 px-4">
        <div className="container mx-auto text-center">
          <h2 className="text-3xl font-serif font-bold mb-4">Ready to Find Your Dream Home?</h2>
          <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
            Join thousands of homebuyers who have found their perfect property with HomeFind.
          </p>
          <a href="/api/login">
            <Button size="lg" className="gap-2" data-testid="button-start-searching">
              Start Searching Now
              <ArrowRight className="h-4 w-4" />
            </Button>
          </a>
        </div>
      </section>

      <footer className="border-t py-8 px-4">
        <div className="container mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Home className="h-5 w-5 text-primary" />
            <span className="font-semibold">HomeFind</span>
          </div>
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} HomeFind. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
