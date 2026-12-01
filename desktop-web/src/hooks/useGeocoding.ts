import { useState, useEffect, useRef } from 'react';

export function useGeocoding(
  setAlert: (alert: { type: 'success' | 'danger'; message: string } | null) => void
) {
  const [address, setAddress] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [coordinates, setCoordinates] = useState<[number, number]>([40.416775, -3.703790]);
  const [mapCenter, setMapCenter] = useState<[number, number]>([40.416775, -3.703790]);
  const [geocoding, setGeocoding] = useState(false);

  // Debounce timeout reference
  const debounceTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Clear debounce timeout on unmount
  useEffect(() => {
    return () => {
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
      }
    };
  }, []);

  // Debounced geocoding on typing
  const triggerDebouncedGeocode = (addrVal: string, neighVal: string) => {
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }

    if (!addrVal.trim() && !neighVal.trim()) return;

    debounceTimeoutRef.current = setTimeout(async () => {
      setGeocoding(true);
      try {
        const queryParts = [];
        if (addrVal.trim()) queryParts.push(addrVal.trim());
        if (neighVal.trim()) queryParts.push(neighVal.trim());
        const query = queryParts.join(', ');

        const response = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`
        );
        const data = await response.json();
        if (data && data.length > 0) {
          const lat = parseFloat(data[0].lat);
          const lon = parseFloat(data[0].lon);
          setCoordinates([lat, lon]);
          setMapCenter([lat, lon]);
        }
      } catch (err) {
        console.error('Geocoding error:', err);
      } finally {
        setGeocoding(false);
      }
    }, 1000);
  };

  const handleAddressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setAddress(val);
    triggerDebouncedGeocode(val, neighborhood);
  };

  const handleNeighborhoodChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setNeighborhood(val);
    triggerDebouncedGeocode(address, val);
  };

  // Address Geocoding using free OSM Nominatim search API
  const handleLocateAddress = async () => {
    if (!address.trim() && !neighborhood.trim()) {
      setAlert({ type: 'danger', message: 'Please type an address or neighborhood first.' });
      return;
    }

    setGeocoding(true);
    setAlert(null);

    try {
      const queryParts = [];
      if (address.trim()) queryParts.push(address.trim());
      if (neighborhood.trim()) queryParts.push(neighborhood.trim());
      const query = queryParts.join(', ');

      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`
      );
      const data = await response.json();

      if (data && data.length > 0) {
        const lat = parseFloat(data[0].lat);
        const lon = parseFloat(data[0].lon);
        setCoordinates([lat, lon]);
        setMapCenter([lat, lon]);
        setAlert({ type: 'success', message: 'Address resolved! Marker updated on the map.' });
      } else {
        setAlert({ type: 'danger', message: 'Address not found. Please drag the marker manually or try again.' });
      }
    } catch (err) {
      console.error(err);
      setAlert({ type: 'danger', message: 'Error querying address directory.' });
    } finally {
      setGeocoding(false);
    }
  };

  // Reverse geocoding on drag
  const handleMarkerDragEnd = async (lat: number, lon: number) => {
    setGeocoding(true);
    setAlert(null);
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`
      );
      const data = await response.json();
      if (data && data.address) {
        const addrData = data.address;

        let street = addrData.road || '';
        if (addrData.house_number) {
          street = `${street} ${addrData.house_number}`;
        }
        if (!street) {
          street = data.display_name ? data.display_name.split(',')[0] : '';
        }

        const neighborhoodVal = addrData.neighbourhood || addrData.suburb || addrData.city_district || addrData.quarter || addrData.village || '';

        setAddress(street);
        setNeighborhood(neighborhoodVal);
      }
    } catch (err) {
      console.error('Reverse geocoding error:', err);
      setAlert({ type: 'danger', message: 'Failed to retrieve address for the dragged location.' });
    } finally {
      setGeocoding(false);
    }
  };

  return {
    address,
    setAddress,
    neighborhood,
    setNeighborhood,
    coordinates,
    setCoordinates,
    mapCenter,
    setMapCenter,
    geocoding,
    handleAddressChange,
    handleNeighborhoodChange,
    handleLocateAddress,
    handleMarkerDragEnd
  };
}
