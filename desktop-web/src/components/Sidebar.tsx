import { type User } from 'firebase/auth';

interface SidebarProps {
  user: User | null;
  handleSignOut: () => Promise<void>;
}

export function Sidebar({
  user,
  handleSignOut
}: SidebarProps) {
  if (!user) return null;

  return (
    <div className="sidebar">
      <div>
        <h2>Paddle Admin</h2>
        <p style={{ fontSize: '0.8rem', color: '#64748b' }}>Club Management Portal</p>
      </div>

      <div className="auth-panel" style={{ marginTop: 'auto', borderTop: 'none' }}>
        <div className="auth-user-card">
          <img 
            src={user.photoURL || undefined} 
            alt={user.displayName || 'User'} 
            className="auth-user-img" 
            onError={(e) => {
              (e.target as HTMLImageElement).src = 'https://www.gravatar.com/avatar/00000000000000000000000000000000?d=mp&f=y';
            }}
          />
          <div className="auth-user-info">
            <span className="auth-user-name">{user.displayName || 'Authenticated User'}</span>
            <span className="auth-user-email">{user.email}</span>
          </div>
        </div>
        <button 
          type="button" 
          className="btn btn-secondary" 
          style={{ width: '100%', fontSize: '0.75rem', padding: '0.4rem', marginTop: '1rem' }}
          onClick={handleSignOut}
        >
          Sign Out
        </button>
      </div>
    </div>
  );
}
