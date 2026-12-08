import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AgentPanel() {
  const { role } = useAuth();

  // Only users with the 'agent' role can access this page
  if (role !== 'agent') {
    return <Navigate to="/my-parcels" replace />;
  }

  return (
    <div className="container page-fade">
      <div className="card agent-card">
        <h1 className="page-title">Agent Panel</h1>
        <p className="text-muted" style={{ marginTop: '6px' }}>
          Manage hub dispatches and update parcel delivery statuses across the
          network.
        </p>

        <div className="agent-placeholder">
          <svg
            width="36"
            height="36"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
            <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
            <line x1="12" y1="22.08" x2="12" y2="12" />
          </svg>
          <p className="section-title">Status update tools coming soon</p>
          <p className="text-small">
            You will be able to advance parcel statuses from booked to delivered
            here.
          </p>
        </div>
      </div>
    </div>
  );
}
