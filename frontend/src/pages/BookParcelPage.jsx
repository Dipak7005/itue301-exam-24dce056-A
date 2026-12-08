import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL;

export default function BookParcelPage() {
  const [hubs, setHubs] = useState([]);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [serviceType, setServiceType] = useState('standard');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const { token } = useAuth();

  // Load available hubs on mount
  useEffect(() => {
    const fetchHubs = async () => {
      try {
        const res = await fetch(`${API_URL}/hubs`);
        const data = await res.json();
        if (res.ok) {
          setHubs(data.data || []);
        }
      } catch {
        setError('Unable to load hubs.');
      }
    };

    fetchHubs();
  }, []);

  // Derive estimated charge during render instead of storing in state
  const parsedWeight = parseFloat(weightKg);
  let estimate = 0;
  if (!Number.isNaN(parsedWeight) && parsedWeight > 0) {
    const baseCharge = 50 + 20 * parsedWeight;
    estimate = Math.round(
      serviceType === 'express' ? baseCharge * 1.5 : baseCharge
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setSubmitting(true);

    try {
      const res = await fetch(`${API_URL}/parcels`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          originHubId,
          destinationCity,
          weightKg: Number(weightKg),
          serviceType,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Failed to book parcel.');
        return;
      }

      const booked = data.data;
      setSuccessMsg({ trackingId: booked.trackingId, charge: booked.charge });
      // Reset form fields after successful booking
      setOriginHubId('');
      setDestinationCity('');
      setWeightKg('');
      setServiceType('standard');
    } catch {
      setError('Unable to reach the server. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container page-fade">
      <div className="page-intro">
        <h1 className="page-title">Book a Parcel</h1>
        <p className="text-muted">
          Choose an origin hub, enter parcel details, and preview your shipping
          estimate in real time.
        </p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {successMsg && (
        <div className="alert alert-success">
          Parcel booked! Tracking ID:
          <span className="tracking-chip">{successMsg.trackingId}</span>
          Charge: <strong>₹{successMsg.charge}</strong>
        </div>
      )}

      <form onSubmit={handleSubmit} className="book-layout">
        <div className="card book-form-card">
          <div className="book-fields-grid">
            <div className="book-field-full">
              <label className="label" htmlFor="originHub">
                Origin Hub
              </label>
              <select
                id="originHub"
                className="input"
                value={originHubId}
                onChange={(e) => setOriginHubId(e.target.value)}
                required
              >
                <option value="">-- Select Origin Hub --</option>
                {hubs.map((hub) => (
                  <option
                    key={hub._id}
                    value={hub._id}
                    disabled={!hub.isOperational}
                  >
                    {hub.name}, {hub.city}
                    {!hub.isOperational ? ' (not operational)' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="label" htmlFor="destinationCity">
                Destination City
              </label>
              <input
                id="destinationCity"
                className="input"
                type="text"
                value={destinationCity}
                onChange={(e) => setDestinationCity(e.target.value)}
                placeholder="e.g. Mumbai"
                required
              />
            </div>

            <div>
              <label className="label" htmlFor="weightKg">
                Weight (kg)
              </label>
              <input
                id="weightKg"
                className="input"
                type="number"
                min="0.1"
                step="0.1"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                placeholder="e.g. 2.5"
                required
              />
            </div>

            <div className="book-field-full">
              <span className="label">Service Type</span>
              <div className="service-options">
                <label
                  className={`service-option ${
                    serviceType === 'standard' ? 'selected-standard' : ''
                  }`}
                >
                  <input
                    type="radio"
                    name="serviceType"
                    value="standard"
                    checked={serviceType === 'standard'}
                    onChange={() => setServiceType('standard')}
                  />
                  <div>
                    <div className="service-option-title">Standard</div>
                    <div className="service-option-desc">
                      Reliable 3–5 day hub delivery
                    </div>
                  </div>
                </label>

                <label
                  className={`service-option ${
                    serviceType === 'express' ? 'selected-express' : ''
                  }`}
                >
                  <input
                    type="radio"
                    name="serviceType"
                    value="express"
                    checked={serviceType === 'express'}
                    onChange={() => setServiceType('express')}
                  />
                  <div>
                    <div className="service-option-title">⚡ Express</div>
                    <div className="service-option-desc">
                      Priority next-day dispatch (1.5×)
                    </div>
                  </div>
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Summary card sits sticky on right on desktop, above submit button on mobile */}
        <aside className="card book-summary-card summary-card">
          <h2 className="section-title">Order Summary</h2>

          <div className="summary-row">
            <span>Weight</span>
            <strong>{parsedWeight > 0 ? `${parsedWeight} kg` : '—'}</strong>
          </div>
          <div className="summary-row">
            <span>Service type</span>
            <strong>
              {serviceType === 'express' ? '⚡ Express' : 'Standard'}
            </strong>
          </div>

          <div className="summary-divider" />

          <div>
            <div className="summary-total-label">Estimated charge</div>
            <div className="summary-total-amount">₹{estimate}</div>
          </div>

          <p className="summary-note">
            Pricing rule: ₹50 base + ₹20/kg, multiplied by 1.5 for Express
            (rounded to nearest rupee).
          </p>
        </aside>

        <div className="book-submit-row">
          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={submitting}
          >
            {submitting && <span className="spinner spinner-sm" />}
            {submitting ? 'Booking Parcel...' : 'Book Parcel'}
          </button>
        </div>
      </form>
    </div>
  );
}
