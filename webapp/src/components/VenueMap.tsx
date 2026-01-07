'use client';

import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { TicketmasterVenue } from '@/types';

// Fix for default marker icons in Next.js
const DefaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const SelectedIcon = L.icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-violet.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

L.Marker.prototype.options.icon = DefaultIcon;

interface VenueMapProps {
  venues: TicketmasterVenue[];
  selectedVenue: TicketmasterVenue | null;
  onVenueSelect: (venue: TicketmasterVenue) => void;
}

function MapController({ selectedVenue }: { selectedVenue: TicketmasterVenue | null }) {
  const map = useMap();

  useEffect(() => {
    if (selectedVenue?.location) {
      map.flyTo(
        [parseFloat(selectedVenue.location.latitude), parseFloat(selectedVenue.location.longitude)],
        14,
        { duration: 1 }
      );
    }
  }, [selectedVenue, map]);

  return null;
}

export default function VenueMap({ venues, selectedVenue, onVenueSelect }: VenueMapProps) {
  const venuesWithLocation = venues.filter(
    (v) => v.location?.latitude && v.location?.longitude
  );

  // Default center (US)
  const defaultCenter: [number, number] = [39.8283, -98.5795];
  const defaultZoom = 4;

  // If we have venues, center on the first one
  const center: [number, number] = venuesWithLocation.length > 0
    ? [
        parseFloat(venuesWithLocation[0].location!.latitude),
        parseFloat(venuesWithLocation[0].location!.longitude),
      ]
    : defaultCenter;

  return (
    <div className="h-96 rounded-2xl overflow-hidden border border-[var(--border)]">
      <MapContainer
        center={center}
        zoom={venuesWithLocation.length > 0 ? 10 : defaultZoom}
        style={{ height: '100%', width: '100%' }}
        className="z-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />
        <MapController selectedVenue={selectedVenue} />

        {venuesWithLocation.map((venue) => (
          <Marker
            key={venue.id}
            position={[
              parseFloat(venue.location!.latitude),
              parseFloat(venue.location!.longitude),
            ]}
            icon={selectedVenue?.id === venue.id ? SelectedIcon : DefaultIcon}
            eventHandlers={{
              click: () => onVenueSelect(venue),
            }}
          >
            <Popup>
              <div className="text-black">
                <strong>{venue.name}</strong>
                <br />
                {venue.city?.name}, {venue.state?.stateCode}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
