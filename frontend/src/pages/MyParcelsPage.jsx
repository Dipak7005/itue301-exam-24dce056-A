import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ParcelCard from '../components/ParcelCard';

const API_URL = import.meta.env.VITE_API_URL;

export default function MyParcelsPage() {
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelError, setCancelError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const { token, logout } = useAuth();
  const navigate = useNavigate();

  // Fetch all parcels for the logged-in user on mount
  useEffect(() => {
    const fetchParcels = async () => {
      setLoading(true);
      setError('');

      try {
        const res = await fetch(`${API_URL}/parcels/my`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        // Redirect to login if token is missing or expired
        if (res.status === 401) {
          logout();
          navigate('/');
          return;
        }

        if (!res.ok) {
          setError('Unable to load your parcels. Please try again.');
          return;
        }

        const data = await res.json();
        setParcels(data.data || []);
      } catch {
        setError('Unable to load your parcels. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchParcels();
  }, [token, logout, navigate]);

  // Cancel a booked parcel and update only that item in state
  const handleCancel = async (trackingId) => {
    setCancelError('');
    const target = parcels.find((p) => p.trackingId === trackingId);
    if (!target) return;

    try {
      const res = await fetch(`${API_URL}/parcels/${target._id}/cancel`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        setCancelError(data.message || 'Unable to cancel parcel.');
        return;
      }

      // Replace only the updated parcel in state without re-fetching
      setParcels((prev) =>
        prev.map((p) => (p._id === target._id ? data.data : p))
      );
    } catch {
      setCancelError('Unable to cancel parcel. Please try again.');
    }
  };

  // Derive filtered parcels during render from the full list
  const filteredParcels =
    statusFilter === 'All'
      ? parcels
      : parcels.filter((p) => p.status === statusFilter);

  return (
    <div className="container page-fade">
      <div className="parcels-header">
        <div className="parcels-title-group">
          <h1 className="page-title">My Parcels</h1>
          {!loading && !error && (
            <span className="badge count-chip">
              {filteredParcels.length}{' '}
              {filteredParcels.length === 1 ? 'parcel' : 'parcels'}
            </span>
          )}
        </div>

        <div className="filter-control">
          <label className="label" htmlFor="statusFilter">
            Status
          </label>
          <select
            id="statusFilter"
            className="input"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All</option>
            <option value="booked">booked</option>
            <option value="in-transit">in-transit</option>
            <option value="out-for-delivery">out-for-delivery</option>
            <option value="delivered">delivered</option>
            <option value="cancelled">cancelled</option>
          </select>
        </div>
      </div>

      {cancelError && <div className="alert alert-error">{cancelError}</div>}

      {loading ? (
        <div className="loading-state">
          <div className="spinner" />
          <p>Loading your parcels...</p>
        </div>
      ) : error ? (
        <div className="alert alert-error">{error}</div>
      ) : filteredParcels.length === 0 ? (
        <div className="card empty-state">
          <div className="empty-state-icon" aria-hidden="true">
            📭
          </div>
          <h2 className="section-title">No parcels found</h2>
          <p className="text-muted">
            {statusFilter !== 'All'
              ? `No parcels match the "${statusFilter}" status filter.`
              : 'You have not booked any parcels yet.'}
          </p>
        </div>
      ) : (
        <div className="parcels-grid">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </div>
  );
}
