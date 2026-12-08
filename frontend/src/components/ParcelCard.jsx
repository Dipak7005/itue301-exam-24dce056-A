// Colour map for parcel status badges and card accent border
const STATUS_COLORS = {
  booked: '#2563eb',
  'in-transit': '#ea580c',
  'out-for-delivery': '#9333ea',
  delivered: '#16a34a',
  cancelled: '#64748b',
};

// Purely presentational component: receives parcel props and never calls the API
export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const statusColor = STATUS_COLORS[status] || '#64748b';

  return (
    <article
      className="card parcel-card"
      style={{ borderLeftColor: statusColor }}
    >
      <div className="parcel-card-top">
        <span className="parcel-tracking">{trackingId}</span>
        <div className="parcel-badges">
          {serviceType === 'express' && (
            <span className="badge express-tag">⚡ EXPRESS</span>
          )}
          <span
            className="badge"
            style={{
              backgroundColor: `${statusColor}1a`,
              color: statusColor,
            }}
          >
            <span
              className="status-dot"
              style={{ backgroundColor: statusColor }}
            />
            {status}
          </span>
        </div>
      </div>

      <div className="parcel-details">
        <div className="parcel-row">
          <span className="parcel-row-label">Destination</span>
          <span className="parcel-row-value">{destinationCity}</span>
        </div>
        <div className="parcel-row">
          <span className="parcel-row-label">Weight</span>
          <span className="parcel-row-value">{weightKg} kg</span>
        </div>
        <div className="parcel-row">
          <span className="parcel-row-label">Service</span>
          <span className="parcel-row-value">{serviceType}</span>
        </div>
        <div className="parcel-row">
          <span className="parcel-row-label">Charge</span>
          <span className="parcel-charge">₹{charge}</span>
        </div>
      </div>

      {status === 'booked' && (
        <div className="parcel-card-footer">
          <button
            type="button"
            className="btn btn-danger parcel-cancel-btn"
            onClick={() => onCancel(trackingId)}
          >
            Cancel Parcel
          </button>
        </div>
      )}
    </article>
  );
}
