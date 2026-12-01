import { useRef, useMemo } from 'react';
import L from 'leaflet';
import { Marker, Popup } from 'react-leaflet';

interface DraggableMarkerProps {
  position: [number, number];
  setPosition: (pos: [number, number]) => void;
  onDragEnd?: (lat: number, lon: number) => void;
}

export function DraggableMarker({ position, setPosition, onDragEnd }: DraggableMarkerProps) {
  const markerRef = useRef<L.Marker | null>(null);
  const eventHandlers = useMemo(
    () => ({
      dragend() {
        const marker = markerRef.current;
        if (marker != null) {
          const newPos = marker.getLatLng();
          setPosition([newPos.lat, newPos.lng]);
          if (onDragEnd) {
            onDragEnd(newPos.lat, newPos.lng);
          }
        }
      },
    }),
    [setPosition, onDragEnd],
  );

  return (
    <Marker
      draggable={true}
      eventHandlers={eventHandlers}
      position={position}
      ref={markerRef}
    >
      <Popup minWidth={90}>
        <span>Drag to pinpoint exact courts</span>
      </Popup>
    </Marker>
  );
}
