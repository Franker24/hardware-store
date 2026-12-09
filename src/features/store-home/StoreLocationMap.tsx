import {
  APILoadingStatus,
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map,
  Pin,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { LuCompass, LuExternalLink, LuLocateFixed, LuMap, LuMapPin, LuSatellite } from 'react-icons/lu';
import { cn } from '../../utils/cn';

interface LatLng {
  lat: number;
  lng: number;
}

// Centro neutro en la Ciudad Autónoma de Buenos Aires cuando aún no se resolvió búsqueda
const DEFAULT_BUENOS_AIRES_CENTER: LatLng = {
  lat: -34.6158,
  lng: -58.4265,
};

interface StoreLocationMapProps {
  address?: string;
  city?: string;
  province?: string;
  displayName?: string;
  hoursLabel?: string;
  directionsNote?: string;
  mapEmbedUrl?: string;
}

function SchematicMapFallback({
  address,
  mapsExternalUrl,
  reasonLabel,
}: {
  address?: string;
  mapsExternalUrl: string;
  reasonLabel: string;
}) {
  return (
    <div className="relative h-full min-h-[380px] sm:min-h-[430px] rounded-xl border-2 border-[#111111] bg-[#F3F3F3] overflow-hidden flex flex-col justify-between p-6">
      <svg
        viewBox="0 0 600 340"
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover opacity-70"
      >
        <g stroke="#DCDCDC" strokeWidth="2" fill="none">
          <path d="M0 90H600M0 180H600M0 265H600" />
          <path d="M110 0V340M260 0V340M420 0V340M530 0V340" />
          <path d="M40 310L560 45" stroke="#FFC900" strokeWidth="3.5" strokeDasharray="8 6" />
        </g>
        <circle cx="310" cy="165" r="24" fill="#FFC900" fillOpacity="0.4" />
        <circle cx="310" cy="165" r="9" fill="#111111" />
      </svg>

      <div className="relative z-10 inline-flex items-center gap-2 self-start rounded-md bg-[#FFFFFF]/95 border border-[#111111]/20 px-3 py-1.5 text-xs font-mono text-[#111111]">
        <LuMapPin size={14} className="text-[#111111]" aria-hidden="true" />
        <span>{reasonLabel}</span>
      </div>

      <div className="relative z-10 rounded-lg border-2 border-[#111111] bg-[#FFFFFF]/95 p-4 max-w-sm space-y-3 shadow-md">
        <div>
          <p className="font-display font-bold text-sm text-[#111111]">
            {address ?? 'Dirección del local'}
          </p>
          <p className="text-xs text-[#56585E] mt-1 leading-relaxed">
            Abrí la ubicación directamente en Google Maps para ver el recorrido y cómo llegar.
          </p>
        </div>
        <a
          href={mapsExternalUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-md bg-[#FFC900] text-[#111111] text-xs font-black uppercase tracking-wide hover:bg-[#111111] hover:text-[#FFC900] transition-colors"
        >
          <span>Abrir en Google Maps</span>
          <LuExternalLink size={13} aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}

function InteractiveMapInner({
  cleanQuery,
  displayName,
  address,
  hoursLabel,
  directionsNote,
  mapsExternalUrl,
}: {
  cleanQuery: string;
  displayName: string;
  address?: string;
  hoursLabel?: string;
  directionsNote?: string;
  mapsExternalUrl: string;
}) {
  const status = useApiLoadingStatus();
  const mapInstance = useMap('punto-firme-store-map');
  const placesLib = useMapsLibrary('places');

  const [markerRef, marker] = useAdvancedMarkerRef();
  const [infoOpen, setInfoOpen] = useState(true);
  const [mapType, setMapType] = useState<'roadmap' | 'hybrid'>('roadmap');
  const [center, setCenter] = useState<LatLng>(DEFAULT_BUENOS_AIRES_CENTER);
  const [resolvedAddress, setResolvedAddress] = useState<string | null>(null);

  // Resolver la ubicación exacta con Places API (New) Search By Text cuando está disponible
  useEffect(() => {
    if (!placesLib || !cleanQuery) return;
    let cancelled = false;

    const lookupAddress = async () => {
      try {
        const { places } = await placesLib.Place.searchByText({
          textQuery: cleanQuery,
          fields: ['location', 'formattedAddress'],
          maxResultCount: 1,
        });
        if (cancelled || !places || places.length === 0) return;

        const first = places[0];
        if (first?.location) {
          const nextCoords: LatLng = {
            lat: first.location.lat(),
            lng: first.location.lng(),
          };
          setCenter(nextCoords);
          if (first.formattedAddress) {
            setResolvedAddress(first.formattedAddress);
          }
          if (mapInstance) {
            mapInstance.panTo(nextCoords);
            mapInstance.setZoom(16);
          }
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('QuotaExceededError')) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
      }
    };

    void lookupAddress();
    return () => {
      cancelled = true;
    };
  }, [cleanQuery, mapInstance, placesLib]);

  const handleRecenter = useCallback(() => {
    if (!mapInstance) return;
    mapInstance.panTo(center);
    mapInstance.setZoom(16);
    setInfoOpen(true);
  }, [center, mapInstance]);

  if (status === APILoadingStatus.FAILED || status === APILoadingStatus.AUTH_FAILURE) {
    return (
      <SchematicMapFallback
        address={address}
        mapsExternalUrl={mapsExternalUrl}
        reasonLabel="Vista previa alternativa de ubicación"
      />
    );
  }

  return (
    <div className="relative w-full h-[390px] sm:h-[440px] lg:h-full lg:min-h-[440px] rounded-xl overflow-hidden border-2 border-[#111111] bg-[#E5E5E5] shadow-md">
      <Map
        id="punto-firme-store-map"
        mapId="DEMO_MAP_ID"
        defaultCenter={DEFAULT_BUENOS_AIRES_CENTER}
        defaultZoom={15}
        mapTypeId={mapType}
        gestureHandling="cooperative"
        mapTypeControl={false}
        streetViewControl={true}
        fullscreenControl={true}
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        className="w-full h-full"
      >
        <AdvancedMarker
          ref={markerRef}
          position={center}
          onClick={() => setInfoOpen((prev) => !prev)}
          title={displayName}
        >
          <Pin
            background="#FFC900"
            borderColor="#111111"
            glyphColor="#111111"
            scale={1.25}
          />
        </AdvancedMarker>

        {infoOpen && marker && (
          <InfoWindow
            anchor={marker}
            maxWidth={290}
            onCloseClick={() => setInfoOpen(false)}
          >
            <div className="p-1 text-[#111111] space-y-2 max-w-[260px]">
              <div className="flex items-center gap-1.5">
                <span className="inline-block bg-[#FFC900] text-[#111111] font-mono text-[10px] font-black uppercase px-1.5 py-0.5 rounded-sm">
                  Local Comercial
                </span>
              </div>
              <p className="font-display font-black text-sm leading-snug text-[#111111]">
                {displayName}
              </p>
              <p className="text-xs text-[#3A3A3D] leading-relaxed">
                {resolvedAddress ?? address ?? cleanQuery}
              </p>
              {hoursLabel && (
                <p className="font-mono text-[11px] text-[#56585E] border-t border-[#E2E2E2] pt-1.5">
                  {hoursLabel}
                </p>
              )}
              {directionsNote && (
                <p className="text-[11px] text-[#56585E] leading-snug">
                  {directionsNote}
                </p>
              )}
              <a
                href={mapsExternalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#111111] bg-[#FFC900] hover:bg-[#111111] hover:text-[#FFC900] px-2.5 py-1.5 rounded-sm transition-colors"
              >
                <LuCompass size={13} aria-hidden="true" />
                <span>Cómo llegar</span>
              </a>
            </div>
          </InfoWindow>
        )}
      </Map>

      {/* Controles flotantes de estilo comercial arriba a la izquierda */}
      <div className="absolute top-3 left-3 z-10 flex flex-wrap items-center gap-1.5">
        <div className="inline-flex rounded-md border border-[#111111] bg-[#FFFFFF]/95 p-0.5 shadow-sm">
          <button
            type="button"
            onClick={() => setMapType('roadmap')}
            className={cn(
              'inline-flex items-center gap-1 px-2.5 py-1 rounded-xs text-[11px] font-bold transition-colors cursor-pointer',
              mapType === 'roadmap'
                ? 'bg-[#111111] text-[#FFC900]'
                : 'text-[#111111] hover:bg-[#F3F3F3]'
            )}
          >
            <LuMap size={12} aria-hidden="true" />
            <span>Mapa</span>
          </button>
          <button
            type="button"
            onClick={() => setMapType('hybrid')}
            className={cn(
              'inline-flex items-center gap-1 px-2.5 py-1 rounded-xs text-[11px] font-bold transition-colors cursor-pointer',
              mapType === 'hybrid'
                ? 'bg-[#111111] text-[#FFC900]'
                : 'text-[#111111] hover:bg-[#F3F3F3]'
            )}
          >
            <LuSatellite size={12} aria-hidden="true" />
            <span>Satélite</span>
          </button>
        </div>

        <button
          type="button"
          onClick={handleRecenter}
          className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md border border-[#111111] bg-[#FFC900] text-[#111111] text-[11px] font-black uppercase tracking-wide hover:bg-[#111111] hover:text-[#FFC900] transition-colors shadow-sm cursor-pointer"
        >
          <LuLocateFixed size={13} aria-hidden="true" />
          <span>Centrar local</span>
        </button>
      </div>

      {/* Acceso rápido inferior a Google Maps */}
      <div className="absolute bottom-3 left-3 z-10">
        <a
          href={mapsExternalUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 h-9 px-3 rounded-md border border-[#111111] bg-[#111111]/92 text-[#FFFFFF] text-xs font-bold hover:bg-[#FFC900] hover:text-[#111111] transition-colors shadow-md"
        >
          <span>Abrir en Google Maps</span>
          <LuExternalLink size={13} aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}

export function StoreLocationMap({
  address,
  city,
  province,
  displayName = 'Ferretería PUNTO FIRME',
  hoursLabel,
  directionsNote,
  mapEmbedUrl,
}: StoreLocationMapProps) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

  const cleanAddress = useMemo(() => {
    const raw = [address, city, province].filter(Boolean).join(', ');
    return raw.replace(/\(ejemplo\)/gi, '').replace(/\s+/g, ' ').trim();
  }, [address, city, province]);

  const mapsExternalUrl = useMemo(() => {
    const query = encodeURIComponent(cleanAddress || 'Av. Rivadavia 4250, Buenos Aires');
    return `https://www.google.com/maps/search/?api=1&query=${query}`;
  }, [cleanAddress]);

  // Si el comercio configuró una URL personalizada de embed en Admin, la respetamos primero
  if (mapEmbedUrl && mapEmbedUrl.startsWith('https://')) {
    return (
      <div className="h-full min-h-[390px] sm:min-h-[440px] rounded-xl border-2 border-[#111111] overflow-hidden bg-[#FFFFFF]">
        <iframe
          title={`Mapa de ${displayName}`}
          src={mapEmbedUrl}
          loading="lazy"
          className="w-full h-full min-h-[390px] sm:min-h-[440px] border-0"
        />
      </div>
    );
  }

  if (!apiKey) {
    return (
      <SchematicMapFallback
        address={address}
        mapsExternalUrl={mapsExternalUrl}
        reasonLabel="Mapa interactivo (requiere API key)"
      />
    );
  }

  return (
    <APIProvider
      apiKey={apiKey}
      libraries={['marker', 'places']}
      language="es"
      region="AR"
    >
      <InteractiveMapInner
        cleanQuery={cleanAddress || 'Av. Rivadavia 4250, Ciudad Autónoma de Buenos Aires'}
        displayName={displayName}
        address={address}
        hoursLabel={hoursLabel}
        directionsNote={directionsNote}
        mapsExternalUrl={mapsExternalUrl}
      />
    </APIProvider>
  );
}
