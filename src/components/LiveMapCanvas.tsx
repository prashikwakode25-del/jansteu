/// <reference types="google.maps" />
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AdvancedMarker,
  Map as GoogleMap,
  Pin,
  useApiIsLoaded,
  useApiLoadingStatus,
  useMap,
  useMapsLibrary,
  APILoadingStatus,
} from '@vis.gl/react-google-maps';
import { GoogleMapsOverlay } from '@deck.gl/google-maps';
import { HeatmapLayer } from '@deck.gl/aggregation-layers';
import { MapPin, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { CivicReport, IssueType } from '../types';
import { PUNE_CENTER } from '../utils/civicLogic';
import { STATUS_COLORS } from './StatusBadge';

const ISSUE_GLYPHS: Record<IssueType, string> = {
  Pothole: 'P',
  Garbage: 'G',
  'Broken Streetlight': 'L',
  'Water Leak': 'W',
  Drainage: 'D',
  'Illegal Dumping': 'X',
};

function canUseWebGL2(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGL2RenderingContext && canvas.getContext('webgl2')
    );
  } catch {
    return false;
  }
}

/**
 * Deck.gl HeatmapLayer via GoogleMapsOverlay, with a non-WebGL circle fallback
 * for headless/CPU-only environments (GMP CF3 compliance).
 */
function CivicHeatmapLayer({
  reports,
  visible,
}: {
  reports: CivicReport[];
  visible: boolean;
}) {
  const map = useMap();
  const mapsLib = useMapsLibrary('maps');
  const [webglSupported] = useState(() => canUseWebGL2());
  const overlayRef = useRef<GoogleMapsOverlay | null>(null);
  const fallbackCirclesRef = useRef<google.maps.Circle[]>([]);

  const layers = useMemo(() => {
    if (!visible || !webglSupported || reports.length === 0) return [];
    return [
      new HeatmapLayer<CivicReport>({
        id: 'jansetu-civic-heatmap',
        data: reports,
        getPosition: (d) => [d.lng, d.lat],
        getWeight: (d) =>
          (d.severity === 'high' ? 3 : d.severity === 'medium' ? 2 : 1) +
          Math.min(5, d.upvotesCount * 0.15),
        radiusPixels: 48,
        intensity: 1.4,
        threshold: 0.05,
        colorRange: [
          [255, 245, 200, 120],
          [255, 195, 77, 175],
          [255, 153, 51, 210],
          [220, 38, 38, 240],
        ],
      }),
    ];
  }, [reports, visible, webglSupported]);

  useEffect(() => {
    if (!map || !webglSupported) return;
    let overlay: GoogleMapsOverlay | null = null;
    try {
      overlay = new GoogleMapsOverlay({ interleaved: false });
      overlay.setMap(map);
      overlayRef.current = overlay;
    } catch {
      overlayRef.current = null;
    }
    return () => {
      if (overlay) {
        try {
          overlay.setMap(null);
        } catch {
          // ignore teardown errors
        }
      }
      overlayRef.current = null;
    };
  }, [map, webglSupported]);

  useEffect(() => {
    if (overlayRef.current && webglSupported) {
      try {
        overlayRef.current.setProps({ layers });
      } catch {
        // ignore if WebGL context lost
      }
    }
  }, [layers, webglSupported]);

  // Non-WebGL fallback circles when WebGL2 is unavailable
  useEffect(() => {
    fallbackCirclesRef.current.forEach((c) => c.setMap(null));
    fallbackCirclesRef.current = [];
    if (!map || !mapsLib || !visible || webglSupported) return;

    const circles = reports.map((r) => {
      const intensity = r.severity === 'high' ? 0.35 : 0.22;
      return new google.maps.Circle({
        map,
        center: { lat: r.lat, lng: r.lng },
        radius: 320 + Math.min(280, r.upvotesCount * 6),
        fillColor: r.status === 'Fixed' ? '#138808' : '#FF5722',
        fillOpacity: intensity,
        strokeWeight: 0,
        clickable: false,
      });
    });
    fallbackCirclesRef.current = circles;

    return () => {
      circles.forEach((c) => c.setMap(null));
      fallbackCirclesRef.current = [];
    };
  }, [map, mapsLib, reports, visible, webglSupported]);

  return null;
}

/**
 * Modern Places API (New) Autocomplete input using AutocompleteSuggestion + SessionToken.
 */
export function PlacesSearchBox({
  placeholder,
  onSelectLocation,
}: {
  placeholder: string;
  onSelectLocation: (lat: number, lng: number, address: string) => void;
}) {
  const placesLib = useMapsLibrary('places');
  const { triggerMapsQuotaExceeded } = useApp();
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<
    google.maps.places.AutocompleteSuggestion[]
  >([]);
  const [open, setOpen] = useState(false);
  const sessionTokenRef =
    useRef<google.maps.places.AutocompleteSessionToken | null>(null);

  useEffect(() => {
    if (!placesLib || query.trim().length < 2) {
      setSuggestions([]);
      return;
    }
    const { AutocompleteSessionToken, AutocompleteSuggestion } = placesLib;
    if (!sessionTokenRef.current) {
      sessionTokenRef.current = new AutocompleteSessionToken();
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const res = await AutocompleteSuggestion.fetchAutocompleteSuggestions({
          input: query,
          sessionToken: sessionTokenRef.current ?? undefined,
          includedRegionCodes: ['in'],
          locationBias: {
            center: PUNE_CENTER,
            radius: 25000,
          },
        });
        if (!cancelled) {
          setSuggestions(res.suggestions ?? []);
          setOpen(true);
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        if (
          msg.includes('RESOURCE_EXHAUSTED') ||
          msg.includes('OVER_QUERY_LIMIT') ||
          msg.includes('429')
        ) {
          triggerMapsQuotaExceeded();
        }
        if (!cancelled) setSuggestions([]);
      }
    }, 250);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [placesLib, query, triggerMapsQuotaExceeded]);

  const handleSelect = async (
    suggestion: google.maps.places.AutocompleteSuggestion
  ) => {
    if (!suggestion.placePrediction) return;
    try {
      const place = suggestion.placePrediction.toPlace();
      await place.fetchFields({
        fields: ['displayName', 'formattedAddress', 'location'],
      });
      const loc = place.location;
      if (loc) {
        const addr =
          place.formattedAddress ||
          suggestion.placePrediction.text?.text ||
          query;
        setQuery(addr);
        setOpen(false);
        setSuggestions([]);
        sessionTokenRef.current = null;
        onSelectLocation(loc.lat(), loc.lng(), addr);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (
        msg.includes('RESOURCE_EXHAUSTED') ||
        msg.includes('OVER_QUERY_LIMIT')
      ) {
        triggerMapsQuotaExceeded();
      }
    }
  };

  return (
    <div className="relative w-full">
      <div className="relative flex items-center">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => suggestions.length > 0 && setOpen(true)}
          placeholder={placeholder}
          aria-label={placeholder}
          className="w-full pl-9 pr-3 py-2.5 text-sm rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[#0B1F3A] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#FF9933]"
        />
      </div>
      {open && suggestions.length > 0 && (
        <ul
          role="listbox"
          className="absolute z-50 mt-1 w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg max-h-56 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800"
        >
          {suggestions.map((s, idx) => (
            <li key={idx}>
              <button
                type="button"
                onClick={() => void handleSelect(s)}
                className="w-full text-left px-3 py-2.5 text-xs sm:text-sm text-[#0B1F3A] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-start gap-2 cursor-pointer"
              >
                <MapPin className="w-4 h-4 text-[#FF9933] shrink-0 mt-0.5" />
                <span>{s.placePrediction?.text?.text}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

interface LiveMapCanvasProps {
  reports?: CivicReport[];
  selectedReportId?: string | null;
  onSelectReport?: (report: CivicReport) => void;
  center?: { lat: number; lng: number };
  zoom?: number;
  showHeatmap?: boolean;
  userLocation?: { lat: number; lng: number } | null;
  draggablePinPosition?: { lat: number; lng: number } | null;
  onDraggablePinMove?: (lat: number, lng: number) => void;
  heightClass?: string;
}

export function LiveMapCanvas({
  reports = [],
  selectedReportId,
  onSelectReport,
  center = PUNE_CENTER,
  zoom = 12,
  showHeatmap = false,
  userLocation = null,
  draggablePinPosition = null,
  onDraggablePinMove,
  heightClass = 'h-full min-h-[360px]',
}: LiveMapCanvasProps) {
  const { darkMode } = useApp();
  const isLoaded = useApiIsLoaded();
  const status = useApiLoadingStatus();
  const [camera, setCamera] = useState({ center, zoom });

  useEffect(() => {
    setCamera({ center, zoom });
  }, [center.lat, center.lng, zoom]);

  const handleDragEnd = useCallback(
    (e: google.maps.MapMouseEvent) => {
      if (e.latLng && onDraggablePinMove) {
        onDraggablePinMove(e.latLng.lat(), e.latLng.lng());
      }
    },
    [onDraggablePinMove]
  );

  if (
    status === APILoadingStatus.FAILED ||
    status === APILoadingStatus.AUTH_FAILURE
  ) {
    return (
      <div
        className={`w-full ${heightClass} rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center p-6 text-center`}
      >
        <MapPin className="w-8 h-8 text-[#FF9933] mb-2" />
        <p className="text-sm font-medium text-[#0B1F3A] dark:text-slate-100">
          Map view is currently unavailable
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm">
          Showing {reports.length} Pune civic reports in list and analytics views.
        </p>
      </div>
    );
  }

  return (
    <div
      data-testid="google-map-container"
      className={`relative w-full ${heightClass} rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-900`}
    >
      {!isLoaded && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-100 dark:bg-slate-900 animate-pulse">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Loading Pune Map...
          </span>
        </div>
      )}
      <GoogleMap
        center={camera.center}
        zoom={camera.zoom}
        onCameraChanged={(ev) =>
          setCamera({ center: ev.detail.center, zoom: ev.detail.zoom })
        }
        mapId="DEMO_MAP_ID"
        colorScheme={darkMode ? 'DARK' : 'LIGHT'}
        gestureHandling="greedy"
        disableDefaultUI={false}
        streetViewControl={false}
        mapTypeControl={false}
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        style={{ width: '100%', height: '100%' }}
      >
        <CivicHeatmapLayer reports={reports} visible={showHeatmap} />

        {!showHeatmap &&
          reports.map((report) => {
            const color = STATUS_COLORS[report.status].hex;
            const isSelected = selectedReportId === report.id;
            return (
              <AdvancedMarker
                key={report.id}
                position={{ lat: report.lat, lng: report.lng }}
                title={`${report.issueType} - ${report.ward}`}
                zIndex={isSelected ? 50 : 10}
                onClick={() => onSelectReport?.(report)}
              >
                <Pin
                  background={color}
                  borderColor="#FFFFFF"
                  glyphColor="#FFFFFF"
                  glyphText={ISSUE_GLYPHS[report.issueType] || '!'}
                  scale={isSelected ? 1.25 : 1}
                />
              </AdvancedMarker>
            );
          })}

        {userLocation && (
          <AdvancedMarker position={userLocation} title="Your Location" zIndex={60}>
            <div className="w-4 h-4 rounded-full bg-blue-600 border-2 border-white shadow-md" />
          </AdvancedMarker>
        )}

        {draggablePinPosition && (
          <AdvancedMarker
            position={draggablePinPosition}
            draggable={Boolean(onDraggablePinMove)}
            onDragEnd={handleDragEnd}
            zIndex={70}
            title="Issue Location"
          >
            <Pin
              background="#FF9933"
              borderColor="#0B1F3A"
              glyphColor="#0B1F3A"
              scale={1.25}
            />
          </AdvancedMarker>
        )}
      </GoogleMap>
    </div>
  );
}
