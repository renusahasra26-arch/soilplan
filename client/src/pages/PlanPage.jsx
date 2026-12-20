import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { getErrorMessage } from '../api/client';

export default function PlanPage() {
  const { planId } = useParams();
  const navigate = useNavigate();
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingStep, setUpdatingStep] = useState(null);

  useEffect(() => {
    api
      .get(`/plans/${planId}`)
      .then(({ data }) => setPlan(data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [planId]);

  async function toggleStep(index, done) {
    try {
      setUpdatingStep(index);
      setError('');
      const { data } = await api.patch(`/plans/${planId}/schedule/${index}`, { done });
      setPlan(data); // show what the server actually saved
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setUpdatingStep(null);
    }
  }

  async function handleDelete() {
    if (!window.confirm('Delete this plan?')) return;
    try {
      await api.delete(`/plans/${planId}`);
      navigate(`/plots/${plan.plot}`);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  if (loading) return <p className="muted">Loading plan…</p>;
  if (!plan) {
    return (
      <>
        <p className="error">{error || 'Plan not found'}</p>
        <Link to="/">← Back to plots</Link>
      </>
    );
  }

  const doneCount = plan.schedule.filter((s) => s.done).length;

  return (
    <>
      <Link to={`/plots/${plan.plot}`}>← Back to plot</Link>
      <h1>{plan.cropName} plan</h1>
      <p className="muted">
        {plan.areaAcres} {plan.areaAcres === 1 ? 'acre' : 'acres'} · created{' '}
        {new Date(plan.createdAt).toLocaleDateString('en-IN')}
      </p>
      {error && <p className="error">{error}</p>}

      <div className="card">
        <h2>Soil status</h2>
        <div className="badges">
          <span>Nitrogen <span className={`badge ${plan.ratings.n}`}>{plan.ratings.n}</span></span>
          <span>Phosphorus <span className={`badge ${plan.ratings.p}`}>{plan.ratings.p}</span></span>
          <span>Potassium <span className={`badge ${plan.ratings.k}`}>{plan.ratings.k}</span></span>
        </div>
        <p className="muted">
          Adjusted dose: N {plan.dosePerHa.n}, P {plan.dosePerHa.p}, K {plan.dosePerHa.k} kg/ha
        </p>
      </div>

      <div className="card">
        <h2>Fertilizer to buy</h2>
        <table>
          <thead>
            <tr><th>Fertilizer</th><th>Quantity</th><th>Bags</th></tr>
          </thead>
          <tbody>
            {plan.fertilizers.map((f) => (
              <tr key={f.name}>
                <td>{f.name}</td>
                <td>{f.kg} kg</td>
                <td>{f.bags} × {f.bagKg} kg bag</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card">
        <h2>Application schedule ({doneCount}/{plan.schedule.length} done)</h2>
        <ul className="checklist">
          {plan.schedule.map((step, index) => {
            const amounts = [
              step.ureaKg > 0 && `Urea ${step.ureaKg} kg`,
              step.dapKg > 0 && `DAP ${step.dapKg} kg`,
              step.mopKg > 0 && `MOP ${step.mopKg} kg`,
            ].filter(Boolean).join(' + ');
            return (
              <li key={index} className={step.done ? 'done' : ''}>
                <label>
                  <input
                    type="checkbox"
                    checked={step.done}
                    disabled={updatingStep === index}
                    onChange={(e) => toggleStep(index, e.target.checked)}
                  />
                  <span>
                    <strong>Day {step.dayAfterSowing} — {step.label}:</strong>{' '}
                    {amounts || 'No fertilizer at this stage'}
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      </div>

      <button className="danger" onClick={handleDelete}>Delete plan</button>
    </>
  );
}