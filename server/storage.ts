import {
  properties,
  favorites,
  savedSearches,
  type Property,
  type InsertProperty,
  type Favorite,
  type InsertFavorite,
  type SavedSearch,
  type InsertSavedSearch,
  type SearchFilters,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, gte, lte, inArray, ilike, sql } from "drizzle-orm";

export interface IStorage {
  getProperties(filters?: SearchFilters): Promise<Property[]>;
  getPropertyById(id: string): Promise<Property | undefined>;
  createProperty(property: InsertProperty): Promise<Property>;
  bulkCreateProperties(props: InsertProperty[]): Promise<Property[]>;
  
  getFavorites(userId: string): Promise<Favorite[]>;
  addFavorite(favorite: InsertFavorite): Promise<Favorite>;
  removeFavorite(userId: string, propertyId: string): Promise<void>;
  
  getSavedSearches(userId: string): Promise<SavedSearch[]>;
  getSavedSearchById(id: string): Promise<SavedSearch | undefined>;
  createSavedSearch(search: InsertSavedSearch): Promise<SavedSearch>;
  updateSavedSearch(id: string, updates: Partial<InsertSavedSearch>): Promise<SavedSearch | undefined>;
  deleteSavedSearch(id: string): Promise<void>;
  
  getAllSavedSearchesWithAlerts(): Promise<SavedSearch[]>;
  updateLastNotified(id: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getProperties(filters?: SearchFilters): Promise<Property[]> {
    const conditions = [];
    
    if (filters?.minPrice) {
      conditions.push(gte(properties.price, filters.minPrice));
    }
    if (filters?.maxPrice) {
      conditions.push(lte(properties.price, filters.maxPrice));
    }
    if (filters?.minBedrooms) {
      conditions.push(gte(properties.bedrooms, filters.minBedrooms));
    }
    if (filters?.maxBedrooms) {
      conditions.push(lte(properties.bedrooms, filters.maxBedrooms));
    }
    if (filters?.minBathrooms) {
      conditions.push(gte(properties.bathrooms, filters.minBathrooms));
    }
    if (filters?.maxBathrooms) {
      conditions.push(lte(properties.bathrooms, filters.maxBathrooms));
    }
    if (filters?.minSquareFeet) {
      conditions.push(gte(properties.squareFeet, filters.minSquareFeet));
    }
    if (filters?.maxSquareFeet) {
      conditions.push(lte(properties.squareFeet, filters.maxSquareFeet));
    }
    if (filters?.propertyTypes && filters.propertyTypes.length > 0) {
      conditions.push(inArray(properties.propertyType, filters.propertyTypes));
    }
    if (filters?.city) {
      conditions.push(ilike(properties.city, `%${filters.city}%`));
    }
    if (filters?.state) {
      conditions.push(eq(properties.state, filters.state));
    }
    
    conditions.push(eq(properties.isActive, true));
    
    if (conditions.length > 0) {
      return db.select().from(properties).where(and(...conditions));
    }
    
    return db.select().from(properties).where(eq(properties.isActive, true));
  }
  
  async getPropertyById(id: string): Promise<Property | undefined> {
    const [property] = await db.select().from(properties).where(eq(properties.id, id));
    return property;
  }
  
  async createProperty(property: InsertProperty): Promise<Property> {
    const [created] = await db.insert(properties).values(property).returning();
    return created;
  }
  
  async bulkCreateProperties(props: InsertProperty[]): Promise<Property[]> {
    if (props.length === 0) return [];
    const created = await db.insert(properties).values(props).returning();
    return created;
  }
  
  async getFavorites(userId: string): Promise<Favorite[]> {
    return db.select().from(favorites).where(eq(favorites.userId, userId));
  }
  
  async addFavorite(favorite: InsertFavorite): Promise<Favorite> {
    const [created] = await db.insert(favorites).values(favorite).returning();
    return created;
  }
  
  async removeFavorite(userId: string, propertyId: string): Promise<void> {
    await db.delete(favorites).where(
      and(eq(favorites.userId, userId), eq(favorites.propertyId, propertyId))
    );
  }
  
  async getSavedSearches(userId: string): Promise<SavedSearch[]> {
    return db.select().from(savedSearches).where(eq(savedSearches.userId, userId));
  }
  
  async getSavedSearchById(id: string): Promise<SavedSearch | undefined> {
    const [search] = await db.select().from(savedSearches).where(eq(savedSearches.id, id));
    return search;
  }
  
  async createSavedSearch(search: InsertSavedSearch): Promise<SavedSearch> {
    const [created] = await db.insert(savedSearches).values(search).returning();
    return created;
  }
  
  async updateSavedSearch(id: string, updates: Partial<InsertSavedSearch>): Promise<SavedSearch | undefined> {
    const [updated] = await db
      .update(savedSearches)
      .set(updates)
      .where(eq(savedSearches.id, id))
      .returning();
    return updated;
  }
  
  async deleteSavedSearch(id: string): Promise<void> {
    await db.delete(savedSearches).where(eq(savedSearches.id, id));
  }
  
  async getAllSavedSearchesWithAlerts(): Promise<SavedSearch[]> {
    return db.select().from(savedSearches).where(eq(savedSearches.emailAlerts, true));
  }
  
  async updateLastNotified(id: string): Promise<void> {
    await db
      .update(savedSearches)
      .set({ lastNotified: new Date() })
      .where(eq(savedSearches.id, id));
  }
}

export const storage = new DatabaseStorage();
