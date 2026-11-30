import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect, useRef } from 'react';

type Props = {
    latitude: number | null;
    longitude: number | null;
    onChange: (latitude: number, longitude: number) => void;
};

// Vista inicial cuando aún no hay un punto. Cámbiala por tu zona de trabajo.
const DEFAULT_CENTER: [number, number] = [20, 0];
const DEFAULT_ZOOM = 2;

const MARKER_STYLE: L.CircleMarkerOptions = {
    radius: 10,
    color: '#1d4ed8',
    fillColor: '#3b82f6',
    fillOpacity: 0.8,
    weight: 2,
};

export default function LocationPicker({ latitude, longitude, onChange }: Props) {
    const containerRef = useRef<HTMLDivElement>(null);
    const mapRef = useRef<L.Map | null>(null);
    const markerRef = useRef<L.CircleMarker | null>(null);
    const onChangeRef = useRef(onChange);

    useEffect(() => {
        onChangeRef.current = onChange;
    });

    useEffect(() => {
        if (!containerRef.current || mapRef.current) {
            return;
        }

        const hasPoint = latitude !== null && longitude !== null;

        const map = L.map(containerRef.current).setView(
            hasPoint ? [latitude, longitude] : DEFAULT_CENTER,
            hasPoint ? 16 : DEFAULT_ZOOM,
        );

        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            attribution:
                '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        }).addTo(map);

        if (hasPoint) {
            markerRef.current = L.circleMarker([latitude, longitude], MARKER_STYLE).addTo(map);
        }

        map.on('click', (event: L.LeafletMouseEvent) => {
            if (markerRef.current) {
                markerRef.current.setLatLng(event.latlng);
            } else {
                markerRef.current = L.circleMarker(event.latlng, MARKER_STYLE).addTo(map);
            }

            onChangeRef.current(event.latlng.lat, event.latlng.lng);
        });

        mapRef.current = map;

        return () => {
            map.remove();
            mapRef.current = null;
            markerRef.current = null;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return <div ref={containerRef} className="h-80 w-full rounded-md border border-input" />;
}