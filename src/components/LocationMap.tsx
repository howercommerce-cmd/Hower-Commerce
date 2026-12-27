import { useState } from 'react';
import {
  APIProvider,
  Map as GoogleMap,
  AdvancedMarker,
  Pin,
  InfoWindow,
  useAdvancedMarkerRef,
} from '@vis.gl/react-google-maps';
import { MapPin, ExternalLink, Navigation } from 'lucide-react';
import { BRAND } from '../data/content';

const MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

const OFFICE_POSITION = {
  lat: BRAND.location.lat,
  lng: BRAND.location.lng,
};

function OfficeMarkerWithInfoWindow() {
  const [infoOpen, setInfoOpen] = useState(true);
  const [markerRef, marker] = useAdvancedMarkerRef();

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={OFFICE_POSITION}
        title="Hower Commerce"
        onClick={() => setInfoOpen((prev) => !prev)}
      >
        <Pin background="#2052B5" borderColor="#10234F" glyphColor="#FFFFFF" scale={1.15} />
      </AdvancedMarker>

      {infoOpen && marker && (
        <InfoWindow
          anchor={marker}
          maxWidth={260}
          onCloseClick={() => setInfoOpen(false)}
        >
          <div className="p-1 text-[#14213D]">
            <p className="font-display font-bold text-sm text-[#10234F]">Hower Commerce</p>
            <p className="text-xs text-[#14213D]/75 mt-0.5 mb-2">
              {BRAND.tagline}
            </p>
            <a
              href={BRAND.location.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#2052B5] hover:underline"
            >
              Open in Google Maps
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

export function LocationMap() {
  return (
    <div className="mt-12 bg-white rounded-2xl border border-[#10234F]/10 overflow-hidden shadow-sm">
      <div className="px-6 py-5 border-b border-[#10234F]/8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#F2F6FD] text-[#2052B5] flex items-center justify-center shrink-0">
            <MapPin className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display text-xl font-bold text-[#10234F]">
              Find Hower Commerce
            </h3>
            <p className="text-xs sm:text-sm text-[#14213D]/70 mt-0.5 tabular-nums">
              Coordinates: {BRAND.location.lat.toFixed(6)}, {BRAND.location.lng.toFixed(6)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <a
            href={BRAND.location.directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#2052B5] hover:bg-[#184296] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
          >
            <Navigation className="w-4 h-4 shrink-0" />
            Get Directions
          </a>
          <a
            href={BRAND.location.googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#10234F]/15 text-[#10234F] hover:bg-[#F2F6FD] text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
          >
            View on Google Maps
            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
          </a>
        </div>
      </div>

      {MAPS_API_KEY ? (
        <div className="w-full h-[340px] sm:h-[400px] bg-[#F2F6FD]">
          <APIProvider apiKey={MAPS_API_KEY} libraries={['marker']} language="en" region="PK">
            <GoogleMap
              mapId="DEMO_MAP_ID"
              defaultCenter={OFFICE_POSITION}
              defaultZoom={15}
              gestureHandling="cooperative"
              mapTypeControl={false}
              streetViewControl={false}
              fullscreenControl={true}
              internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
              className="w-full h-full"
            >
              <OfficeMarkerWithInfoWindow />
            </GoogleMap>
          </APIProvider>
        </div>
      ) : (
        <div className="w-full h-[260px] bg-[#F2F6FD] flex flex-col items-center justify-center p-6 text-center">
          <MapPin className="w-8 h-8 text-[#2052B5] mb-3" />
          <p className="font-display text-lg font-bold text-[#10234F] mb-1">Hower Commerce</p>
          <p className="text-sm text-[#14213D]/70 mb-4 tabular-nums">
            {BRAND.location.lat.toFixed(6)}, {BRAND.location.lng.toFixed(6)}
          </p>
          <a
            href={BRAND.location.googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#2052B5] text-white text-sm font-semibold"
          >
            Open Location in Google Maps
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      )}
    </div>
  );
}
