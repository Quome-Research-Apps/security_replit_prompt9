import { useEffect, useRef, useCallback, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import type { Property } from "@shared/schema";
import type { GeoArea } from "@shared/schema";
import "leaflet/dist/leaflet.css";

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

const priceIcon = (price: number) => {
  const formatPrice = price >= 1000000 
    ? `$${(price / 1000000).toFixed(1)}M`
    : `$${Math.round(price / 1000)}K`;
    
  return L.divIcon({
    className: "custom-price-marker",
    html: `<div style="
      background: hsl(217, 91%, 50%);
      color: white;
      padding: 4px 8px;
      border-radius: 6px;
      font-size: 12px;
      font-weight: 600;
      white-space: nowrap;
      box-shadow: 0 2px 8px rgba(0,0,0,0.15);
      border: 2px solid white;
    ">${formatPrice}</div>`,
    iconSize: [0, 0],
    iconAnchor: [30, 15],
  });
};

interface PropertyMapProps {
  properties: Property[];
  selectedProperty?: Property | null;
  onPropertySelect?: (property: Property) => void;
  onDrawComplete?: (geoArea: GeoArea) => void;
  center?: [number, number];
  zoom?: number;
  className?: string;
  drawingMode?: "polygon" | "circle" | null;
}

function MapEventHandler({ 
  onDrawComplete, 
  drawingMode 
}: { 
  onDrawComplete?: (geoArea: GeoArea) => void;
  drawingMode?: "polygon" | "circle" | null;
}) {
  const map = useMap();
  const [points, setPoints] = useState<[number, number][]>([]);
  const polygonRef = useRef<L.Polygon | null>(null);
  const circleRef = useRef<L.Circle | null>(null);
  const [circleCenter, setCircleCenter] = useState<[number, number] | null>(null);

  useMapEvents({
    click: (e) => {
      if (!drawingMode) return;

      const { lat, lng } = e.latlng;

      if (drawingMode === "polygon") {
        const newPoints = [...points, [lat, lng] as [number, number]];
        setPoints(newPoints);

        if (polygonRef.current) {
          map.removeLayer(polygonRef.current);
        }

        if (newPoints.length >= 3) {
          polygonRef.current = L.polygon(newPoints, {
            color: "hsl(217, 91%, 50%)",
            fillColor: "hsl(217, 91%, 50%)",
            fillOpacity: 0.2,
            weight: 2,
          }).addTo(map);
        }
      } else if (drawingMode === "circle") {
        if (!circleCenter) {
          setCircleCenter([lat, lng]);
        } else {
          const radius = map.distance(L.latLng(circleCenter[0], circleCenter[1]), L.latLng(lat, lng));
          
          if (circleRef.current) {
            map.removeLayer(circleRef.current);
          }

          circleRef.current = L.circle(circleCenter, {
            radius,
            color: "hsl(217, 91%, 50%)",
            fillColor: "hsl(217, 91%, 50%)",
            fillOpacity: 0.2,
            weight: 2,
          }).addTo(map);

          if (onDrawComplete) {
            onDrawComplete({
              type: "circle",
              center: circleCenter,
              radius,
            });
          }

          setCircleCenter(null);
        }
      }
    },
    dblclick: () => {
      if (drawingMode === "polygon" && points.length >= 3 && onDrawComplete) {
        onDrawComplete({
          type: "polygon",
          coordinates: points,
        });
        setPoints([]);
      }
    },
  });

  useEffect(() => {
    if (!drawingMode) {
      setPoints([]);
      setCircleCenter(null);
      if (polygonRef.current) {
        map.removeLayer(polygonRef.current);
        polygonRef.current = null;
      }
      if (circleRef.current) {
        map.removeLayer(circleRef.current);
        circleRef.current = null;
      }
    }
  }, [drawingMode, map]);

  return null;
}

function MapController({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap();
  
  useEffect(() => {
    map.setView(center, zoom);
  }, [map, center, zoom]);
  
  return null;
}

export function PropertyMap({
  properties,
  selectedProperty,
  onPropertySelect,
  onDrawComplete,
  center = [39.8283, -98.5795],
  zoom = 4,
  className = "",
  drawingMode,
}: PropertyMapProps) {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(price);
  };

  return (
    <div className={`relative rounded-lg overflow-hidden border ${className}`} data-testid="map-container">
      <MapContainer
        center={center}
        zoom={zoom}
        scrollWheelZoom={true}
        doubleClickZoom={!drawingMode}
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapController center={center} zoom={zoom} />
        <MapEventHandler onDrawComplete={onDrawComplete} drawingMode={drawingMode} />
        
        {properties.map((property) => (
          <Marker
            key={property.id}
            position={[property.latitude, property.longitude]}
            icon={priceIcon(property.price)}
            eventHandlers={{
              click: () => onPropertySelect?.(property),
            }}
          >
            <Popup>
              <div className="min-w-[200px]">
                <img
                  src={property.imageUrl || "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=400&auto=format&fit=crop&q=60"}
                  alt={property.address}
                  className="w-full h-24 object-cover rounded-md mb-2"
                />
                <p className="font-bold text-lg">{formatPrice(property.price)}</p>
                <p className="text-sm text-muted-foreground">
                  {property.bedrooms} beds • {property.bathrooms} baths • {property.squareFeet.toLocaleString()} sqft
                </p>
                <p className="text-sm mt-1">{property.address}</p>
                <p className="text-sm text-muted-foreground">{property.city}, {property.state}</p>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
      
      {drawingMode && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[1000] bg-background/95 backdrop-blur-sm px-4 py-2 rounded-lg border shadow-lg">
          <p className="text-sm font-medium">
            {drawingMode === "polygon" 
              ? "Click to add points, double-click to complete" 
              : "Click to set center, then click again to set radius"}
          </p>
        </div>
      )}
    </div>
  );
}
