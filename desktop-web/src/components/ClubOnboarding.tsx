import { useState } from 'react';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import { DraggableMarker } from './DraggableMarker';
import { type Club } from '../types';
import { API_BASE_URL } from '../config';

interface ClubOnboardingProps {
  token: string;
  getFreshToken?: () => Promise<string>;
  setAlert: (alert: { type: 'success' | 'danger'; message: string } | null) => void;
  setClubOnboarded: (club: Club | null) => void;
  
  // Geocoding props
  address: string;
  neighborhood: string;
  coordinates: [number, number];
  mapCenter: [number, number];
  geocoding: boolean;
  setCoordinates: (pos: [number, number]) => void;
  handleAddressChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleNeighborhoodChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleLocateAddress: () => Promise<void>;
  handleMarkerDragEnd: (lat: number, lon: number) => Promise<void>;
}

// Helper to center the map when location changes
function ChangeMapView({ center }: { center: [number, number] }) {
  const map = useMap();
  map.setView(center, 15);
  return null;
}

export function ClubOnboarding({
  token,
  getFreshToken,
  setAlert,
  setClubOnboarded,
  address,
  neighborhood,
  coordinates,
  mapCenter,
  geocoding,
  setCoordinates,
  handleAddressChange,
  handleNeighborhoodChange,
  handleLocateAddress,
  handleMarkerDragEnd
}: ClubOnboardingProps) {
  const [clubName, setClubName] = useState('');
  const [openTime, setOpenTime] = useState('08:00');
  const [closeTime, setCloseTime] = useState('22:00');
  const [turnDuration, setTurnDuration] = useState('90');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmitOnboard = async (e: React.FormEvent) => {
    e.preventDefault();

    const activeToken = getFreshToken ? await getFreshToken() : token;

    if (!activeToken.trim()) {
      setAlert({ type: 'danger', message: 'Please provide a Firebase JWT token in the sidebar to authenticate.' });
      return;
    }

    if (!clubName.trim() || !address.trim() || !neighborhood.trim()) {
      setAlert({ type: 'danger', message: 'Please fill in all required fields.' });
      return;
    }

    setSubmitting(true);
    setAlert(null);

    // Format times into ISO OffsetTime e.g. "08:00:00Z"
    const formattedOpen = `${openTime}:00Z`;
    const formattedClose = `${closeTime}:00Z`;

    const payload = {
      name: clubName,
      address: address,
      latitude: coordinates[0],
      longitude: coordinates[1],
      openTime: formattedOpen,
      closeTime: formattedClose,
      neighborhood: neighborhood,
      turnDurationMinutes: parseInt(turnDuration, 10)
    };

    try {
      const response = await fetch(`${API_BASE_URL}/api/clubs/onboard`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${activeToken}`
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        const data = await response.json();
        setClubOnboarded(data);
        localStorage.setItem('onboarded_club', JSON.stringify(data));
        setAlert({ type: 'success', message: `Club '${data.name}' has been successfully onboarded!` });
      } else {
        const errData = await response.json().catch(() => ({}));
        setAlert({ type: 'danger', message: errData.error || `Server returned error status: ${response.status}` });
      }
    } catch (err) {
      console.error(err);
      setAlert({ type: 'danger', message: 'Failed to connect to backend server. Make sure the Spring Boot service is running.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>Club Onboarding</h1>
        <p>Register your paddle club and configure default hours of operations</p>
      </div>

      <div className="form-card">
        <form onSubmit={handleSubmitOnboard}>
          <div className="form-group">
            <label>Club Name *</label>
            <input 
              type="text" 
              required 
              placeholder="e.g. Premium Paddle Club"
              value={clubName}
              onChange={(e) => setClubName(e.target.value)}
            />
          </div>

          <div className="form-group row">
            <div>
              <label>Neighborhood *</label>
              <input 
                type="text" 
                required 
                placeholder="e.g. Chamartín"
                value={neighborhood}
                onChange={handleNeighborhoodChange}
              />
            </div>
            <div>
              <label>Default Turn Duration (Minutes)</label>
              <select value={turnDuration} onChange={(e) => setTurnDuration(e.target.value)}>
                <option value="60">60 minutes</option>
                <option value="90">90 minutes</option>
                <option value="120">120 minutes</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Street Address *</label>
            <div className="search-container">
              <input 
                type="text" 
                required 
                placeholder="e.g. Paseo de la Castellana 100, Madrid"
                value={address}
                onChange={handleAddressChange}
              />
              <button 
                type="button" 
                className="btn btn-secondary" 
                onClick={handleLocateAddress}
                disabled={geocoding}
              >
                {geocoding ? <span className="spinner"></span> : 'Locate'}
              </button>
            </div>
          </div>

          <div className="form-group">
            <label>Map Location (Drag marker to pinpoint coordinates)</label>
            <div className="map-wrapper">
              <MapContainer center={mapCenter} zoom={13} scrollWheelZoom={true}>
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <DraggableMarker 
                  position={coordinates} 
                  setPosition={setCoordinates} 
                  onDragEnd={handleMarkerDragEnd}
                />
                <ChangeMapView center={mapCenter} />
              </MapContainer>
            </div>
            <p style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '0.25rem' }}>
              Coordinates: {coordinates[0].toFixed(6)}, {coordinates[1].toFixed(6)}
            </p>
          </div>

          <div className="form-group row">
            <div>
              <label>Opening Hours</label>
              <input 
                type="time" 
                value={openTime}
                onChange={(e) => setOpenTime(e.target.value)}
              />
            </div>
            <div>
              <label>Closing Hours</label>
              <input 
                type="time" 
                value={closeTime}
                onChange={(e) => setCloseTime(e.target.value)}
              />
            </div>
          </div>

          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ width: '100%', marginTop: '1rem' }}
            disabled={submitting}
          >
            {submitting ? 'Registering Club...' : 'Complete Onboarding'}
          </button>
        </form>
      </div>
    </div>
  );
}
