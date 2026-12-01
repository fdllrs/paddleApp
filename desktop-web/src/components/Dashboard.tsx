import { type Club } from '../types';

interface DashboardProps {
  clubOnboarded: Club | null;
  handleLogOutClub: () => void;
}

export function Dashboard({ clubOnboarded, handleLogOutClub }: DashboardProps) {
  return (
    <div>
      <div className="page-header">
        <h1>Dashboard Overview</h1>
        <p>Real-time analytics for your club operations</p>
      </div>

      {clubOnboarded ? (
        <div>
          <div style={{ 
            backgroundColor: '#dcfce7', 
            color: '#15803d', 
            padding: '1rem', 
            borderRadius: '0.5rem', 
            marginBottom: '2rem', 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center' 
          }}>
            <span>Onboarded Club: <strong>{clubOnboarded.name}</strong></span>
            <button 
              className="btn btn-secondary" 
              style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }} 
              onClick={handleLogOutClub}
            >
              Reset Club
            </button>
          </div>

          <div className="dashboard-grid">
            <div className="card">
              <div className="card-title">Courts Capacity</div>
              <div className="card-value">0 / 0</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                Courts currently in play
              </div>
            </div>
            <div className="card">
              <div className="card-title">Active Matchmakings</div>
              <div className="card-value">0</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                Open matches filling up
              </div>
            </div>
            <div className="card">
              <div className="card-title">Daily Operations</div>
              <div className="card-value">
                {clubOnboarded.openTime.replace(':00Z', '')} - {clubOnboarded.closeTime.replace(':00Z', '')}
              </div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                Hours of operations ({clubOnboarded.turnDurationMinutes}m turns)
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="card" style={{ textAlign: 'center', padding: '3rem 2rem' }}>
          <h3 style={{ marginBottom: '1rem' }}>No Club Registered</h3>
          <p style={{ color: '#64748b' }}>
            Please onboard your club using the registration screen.
          </p>
        </div>
      )}
    </div>
  );
}
