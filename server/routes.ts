import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";
import { searchFiltersSchema } from "@shared/schema";
import { generateMockProperties } from "./mock-data";
import { z } from "zod";

const createFavoriteSchema = z.object({
  propertyId: z.string().min(1),
});

const createSavedSearchSchema = z.object({
  name: z.string().min(1, "Search name is required"),
  filters: z.record(z.any()).optional().default({}),
  geoArea: z.any().nullable().optional(),
  emailAlerts: z.boolean().optional().default(false),
});

const updateSavedSearchSchema = z.object({
  name: z.string().min(1).optional(),
  filters: z.record(z.any()).optional(),
  geoArea: z.any().nullable().optional(),
  emailAlerts: z.boolean().optional(),
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  await setupAuth(app);
  registerAuthRoutes(app);

  app.get("/api/properties", async (req, res) => {
    try {
      const filters = searchFiltersSchema.parse({
        minPrice: req.query.minPrice ? Number(req.query.minPrice) : undefined,
        maxPrice: req.query.maxPrice ? Number(req.query.maxPrice) : undefined,
        minBedrooms: req.query.minBedrooms ? Number(req.query.minBedrooms) : undefined,
        maxBedrooms: req.query.maxBedrooms ? Number(req.query.maxBedrooms) : undefined,
        minBathrooms: req.query.minBathrooms ? Number(req.query.minBathrooms) : undefined,
        maxBathrooms: req.query.maxBathrooms ? Number(req.query.maxBathrooms) : undefined,
        minSquareFeet: req.query.minSquareFeet ? Number(req.query.minSquareFeet) : undefined,
        maxSquareFeet: req.query.maxSquareFeet ? Number(req.query.maxSquareFeet) : undefined,
        propertyTypes: req.query.propertyTypes ? String(req.query.propertyTypes).split(",") : undefined,
        city: req.query.city ? String(req.query.city) : undefined,
        state: req.query.state ? String(req.query.state) : undefined,
      });
      
      const properties = await storage.getProperties(filters);
      res.json(properties);
    } catch (error) {
      console.error("Error fetching properties:", error);
      res.status(500).json({ message: "Failed to fetch properties" });
    }
  });

  app.get("/api/properties/:id", async (req, res) => {
    try {
      const property = await storage.getPropertyById(req.params.id);
      if (!property) {
        return res.status(404).json({ message: "Property not found" });
      }
      res.json(property);
    } catch (error) {
      console.error("Error fetching property:", error);
      res.status(500).json({ message: "Failed to fetch property" });
    }
  });

  app.get("/api/favorites", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const favorites = await storage.getFavorites(userId);
      res.json(favorites);
    } catch (error) {
      console.error("Error fetching favorites:", error);
      res.status(500).json({ message: "Failed to fetch favorites" });
    }
  });

  app.post("/api/favorites", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const parsed = createFavoriteSchema.safeParse(req.body);
      
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid request", errors: parsed.error.errors });
      }
      
      const favorite = await storage.addFavorite({ userId, propertyId: parsed.data.propertyId });
      res.status(201).json(favorite);
    } catch (error) {
      console.error("Error adding favorite:", error);
      res.status(500).json({ message: "Failed to add favorite" });
    }
  });

  app.delete("/api/favorites/:propertyId", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      await storage.removeFavorite(userId, req.params.propertyId);
      res.status(204).send();
    } catch (error) {
      console.error("Error removing favorite:", error);
      res.status(500).json({ message: "Failed to remove favorite" });
    }
  });

  app.get("/api/saved-searches", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const searches = await storage.getSavedSearches(userId);
      res.json(searches);
    } catch (error) {
      console.error("Error fetching saved searches:", error);
      res.status(500).json({ message: "Failed to fetch saved searches" });
    }
  });

  app.post("/api/saved-searches", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const parsed = createSavedSearchSchema.safeParse(req.body);
      
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid request", errors: parsed.error.errors });
      }
      
      const search = await storage.createSavedSearch({
        userId,
        name: parsed.data.name,
        filters: parsed.data.filters,
        geoArea: parsed.data.geoArea || null,
        emailAlerts: parsed.data.emailAlerts,
      });
      res.status(201).json(search);
    } catch (error) {
      console.error("Error creating saved search:", error);
      res.status(500).json({ message: "Failed to create saved search" });
    }
  });

  app.patch("/api/saved-searches/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const search = await storage.getSavedSearchById(req.params.id);
      
      if (!search) {
        return res.status(404).json({ message: "Saved search not found" });
      }
      
      if (search.userId !== userId) {
        return res.status(403).json({ message: "Not authorized" });
      }
      
      const parsed = updateSavedSearchSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid request", errors: parsed.error.errors });
      }
      
      const updated = await storage.updateSavedSearch(req.params.id, parsed.data);
      res.json(updated);
    } catch (error) {
      console.error("Error updating saved search:", error);
      res.status(500).json({ message: "Failed to update saved search" });
    }
  });

  app.delete("/api/saved-searches/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const search = await storage.getSavedSearchById(req.params.id);
      
      if (!search) {
        return res.status(404).json({ message: "Saved search not found" });
      }
      
      if (search.userId !== userId) {
        return res.status(403).json({ message: "Not authorized" });
      }
      
      await storage.deleteSavedSearch(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting saved search:", error);
      res.status(500).json({ message: "Failed to delete saved search" });
    }
  });

  if (process.env.NODE_ENV === "development") {
    app.post("/api/admin/seed-properties", async (req, res) => {
      try {
        const count = Number(req.query.count) || 50;
        const mockProperties = generateMockProperties(count);
        const created = await storage.bulkCreateProperties(mockProperties);
        res.json({ message: `Created ${created.length} properties`, count: created.length });
      } catch (error) {
        console.error("Error seeding properties:", error);
        res.status(500).json({ message: "Failed to seed properties" });
      }
    });
  }

  return httpServer;
}
