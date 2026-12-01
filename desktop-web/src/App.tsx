import { useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useFirebase } from './hooks/useFirebase';
import { useGeocoding } from './hooks/useGeocoding';
import { Sidebar } from './components/Sidebar';
import { ClubOnboarding } from './components/ClubOnboarding';
import { Dashboard } from './components/Dashboard';
import { type Club } from './types';

// Fix Leaflet marker icon issues in Vite packaging
import iconUrl from 'leaflet/dist/images/marker-icon.png';
import iconRetinaUrl from 'leaflet/dist/images/marker-icon-2x.png';
import shadowUrl from 'leaflet/dist/images/marker-shadow.png';

const DefaultIcon = L.icon({
  iconUrl,
  iconRetinaUrl,
  shadowUrl,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

function App() {
  const [alert, setAlert] = useState<{ type: 'success' | 'danger'; message: string } | null>(null);

  const [clubOnboarded, setClubOnboarded] = useState<Club | null>(() => {
    const saved = localStorage.getItem('onboarded_club');
    return saved ? JSON.parse(saved) : null;
  });

  // Custom Hooks
  const {
    auth,
    user,
    token,
    needsUserOnboard,
    authLoading,
    getFreshToken,
    handleGoogleSignIn,
    handleSignOut,
    error: firebaseError
  } = useFirebase();

  const {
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
  } = useGeocoding(setAlert);

  const handleLogOutClub = () => {
    setClubOnboarded(null);
    localStorage.removeItem('onboarded_club');
  };

  if (authLoading) {
    return (
      <div className="loading-screen" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', flexDirection: 'column', gap: '1rem', background: '#0f172a', color: '#f8fafc' }}>
        <div className="spinner" style={{ width: '40px', height: '40px' }}></div>
        <p style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.95rem' }}>Loading application session...</p>
      </div>
    );
  }

  // Singular page offering only Sign in with Google when not authenticated
  if (!user) {
    return (
      <div className="login-page" style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        background: '#0f172a',
        color: '#f8fafc',
        fontFamily: 'Inter, sans-serif'
      }}>
        <div className="card" style={{
          maxWidth: '400px',
          width: '100%',
          textAlign: 'center',
          padding: '3rem 2rem',
          borderRadius: '16px',
          background: '#1e293b',
          border: '1px solid #334155',
          boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.5), 0 8px 10px -6px rgb(0 0 0 / 0.5)'
        }}>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 700, marginBottom: '0.5rem', color: '#3b82f6' }}>Paddle Admin</h1>
          <p style={{ color: '#94a3b8', fontSize: '0.9rem', marginBottom: '2rem' }}>
            Club Management Portal
          </p>
          
          {firebaseError && (
            <div className="alert alert-danger" style={{ marginBottom: '1.5rem', fontSize: '0.85rem' }}>
              {firebaseError}
            </div>
          )}

          <button 
            type="button" 
            className="btn-google" 
            onClick={handleGoogleSignIn}
            disabled={!auth}
            style={{ width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1rem', fontSize: '0.95rem' }}
          >
            <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" style={{ width: '18px', height: '18px' }}>
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
            </svg>
            Sign in with Google
          </button>
        </div>
      </div>
    );
  }

  // Display setup overlay while profile auto-onboarding runs in the background
  if (needsUserOnboard) {
    return (
      <div className="loading-screen" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', flexDirection: 'column', gap: '1rem', background: '#0f172a', color: '#f8fafc' }}>
        <div className="spinner" style={{ width: '40px', height: '40px' }}></div>
        <p style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.95rem' }}>Setting up your admin profile...</p>
      </div>
    );
  }

  const showClubOnboarding = !clubOnboarded;

  return (
    <div className="app-container">
      <Sidebar 
        user={user}
        handleSignOut={handleSignOut}
      />

      <div className="main-content">
        {alert && (
          <div className={`alert alert-${alert.type}`}>
            {alert.message}
          </div>
        )}

        {showClubOnboarding ? (
          <ClubOnboarding 
            token={token}
            getFreshToken={getFreshToken}
            setAlert={setAlert}
            setClubOnboarded={setClubOnboarded}
            address={address}
            neighborhood={neighborhood}
            coordinates={coordinates}
            mapCenter={mapCenter}
            geocoding={geocoding}
            setCoordinates={setCoordinates}
            handleAddressChange={handleAddressChange}
            handleNeighborhoodChange={handleNeighborhoodChange}
            handleLocateAddress={handleLocateAddress}
            handleMarkerDragEnd={handleMarkerDragEnd}
          />
        ) : (
          <Dashboard 
            clubOnboarded={clubOnboarded}
            handleLogOutClub={handleLogOutClub}
          />
        )}
      </div>
    </div>
  );
}

export default App;
