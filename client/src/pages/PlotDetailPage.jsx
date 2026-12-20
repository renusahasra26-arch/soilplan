import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { getErrorMessage } from '../api/client';

const emptyTest = { n: '', p: '', k: '', ph: '' };
const formatDate = (d) => new Date(d).toLocaleDateString('en-IN');

export default function PlotDetailPage() {
  const { plotId } = useParams();
  const navigate = useNavigate();

  const [plot, setPlot] = useState(null);
  const [tests, setTests] = useState([]);
  const [plans, setPlans] = useState([]);
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [testForm, setTestForm] = useState(emptyTest);
  const [testError, setTestError] = useState('');
  const [selectedTest, setSelectedTest] = useState('');
  const [selectedCrop, setSelectedCrop] = useState('');
  const [planError, setPlanError] = useState('');
  const [busy, setBusy] = useState(false);

  // Load the plot, its soil tests, its plans and all crops at the same time
  async function loadAll() {
    try {
      setError('');
      const [plotRes, testsRes, plansRes, cropsRes] = await Promise.all([
        api.get(`/plots/${plotId}`),
        api.get(`/plots/${plotId}/soil-tests`),
        api.get('/plans', { params: { plotId } }),
        api.get('/crops'),
      ]);
      setPlot(plotRes.data);
      setTests(testsRes.data);
      setPlans(plansRes.data);
      setCrops(cropsRes.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, [plotId]);

  function handleTestChange(e) {
    setTestForm({ ...testForm, [e.target.name]: e.target.value });
  }

  function validateTest() {
    for (const key of ['n', 'p', 'k']) {
      const value = Number(testForm[key]);
      if (testForm[key] === '' || Number.isNaN(value) || value < 0) {
        return `${key.toUpperCase()} must be a number of 0 or more`;
      }
    }
    if (testForm.ph !== '') {
      const ph = Number(testForm.ph);
      if (Number.isNaN(ph) || ph < 0 || ph > 14) return 'pH must be between 0 and 14';
    }
    return '';
  }

  async function handleAddTest(e) {
    e.preventDefault();
    const message = validateTest();
    if (message) {
      setTestError(message);
      return;
    }
    try {
      setBusy(true);
      setTestError('');
      const body = { n: Number(testForm.n), p: Number(testForm.p), k: Number(testForm.k) };
      if (testForm.ph !== '') body.ph = Number(testForm.ph);
      await api.post(`/plots/${plotId}/soil-tests`, body);
      setTestForm(emptyTest);
      loadAll();
    } catch (err) {
      setTestError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteTest(test) {
    if (!window.confirm('Delete this soil test and any plans made from it?')) return;
    try {
      await api.delete(`/soil-tests/${test._id}`);
      loadAll();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function handleGeneratePlan(e) {
    e.preventDefault();
    if (!selectedTest || !selectedCrop) {
      setPlanError('Choose a soil test and a crop');
      return;
    }
    try {
      setBusy(true);
      setPlanError('');
      const { data } = await api.post('/plans', { soilTestId: selectedTest, cropId: selectedCrop });
      navigate(`/plans/${data._id}`); // go straight to the new plan
    } catch (err) {
      setPlanError(getErrorMessage(err));
      setBusy(false);
    }
  }

  if (loading) return <p className="muted">Loading…</p>;
  if (!plot) {
    return (
      <>
        <p className="error">{error || 'Plot not found'}</p>
        <Link to="/">← Back to plots</Link>
      </>
    );
  }

  return (
    <>
      <Link to="/">← Back to plots</Link>
      <h1>{plot.name}</h1>
      <p className="muted">
        {plot.areaAcres} {plot.areaAcres === 1 ? 'acre' : 'acres'}
        {plot.village ? ` · ${plot.village}` : ''}
      </p>
      {error && <p className="error">{error}</p>}

      {/* 1. Add soil test */}
      <form className="card" onSubmit={handleAddTest} noValidate>
        <h2>1. Add a soil test</h2>
        <p className="muted">Enter values from the Soil Health Card (kg/ha).</p>
        <div className="form-row">
          <label>
            Nitrogen (N) *
            <input name="n" type="number" value={testForm.n} onChange={handleTestChange} />
          </label>
          <label>
            Phosphorus (P) *
            <input name="p" type="number" value={testForm.p} onChange={handleTestChange} />
          </label>
          <label>
            Potassium (K) *
            <input name="k" type="number" value={testForm.k} onChange={handleTestChange} />
          </label>
          <label>
            pH
            <input name="ph" type="number" step="0.1" value={testForm.ph} onChange={handleTestChange} />
          </label>
          <button type="submit" disabled={busy}>Add test</button>
        </div>
        {testError && <p className="error">{testError}</p>}
      </form>

      {/* Soil test history */}
      <div className="card">
        <h2>Soil tests</h2>
        {tests.length === 0 ? (
          <p className="muted">No soil tests yet.</p>
        ) : (
          <table>
            <thead>
              <tr><th>Date</th><th>N</th><th>P</th><th>K</th><th>pH</th><th></th></tr>
            </thead>
            <tbody>
              {tests.map((t) => (
                <tr key={t._id}>
                  <td>{formatDate(t.testedOn)}</td>
                  <td>{t.n}</td>
                  <td>{t.p}</td>
                  <td>{t.k}</td>
                  <td>{t.ph ?? '—'}</td>
                  <td>
                    <button className="secondary" onClick={() => handleDeleteTest(t)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* 2. Generate plan */}
      <form className="card" onSubmit={handleGeneratePlan}>
        <h2>2. Generate a fertilizer plan</h2>
        {tests.length === 0 && <p className="muted">Add a soil test first.</p>}
        {crops.length === 0 && (
          <p className="muted">No crops yet. <Link to="/crops">Add a crop</Link>.</p>
        )}
        <div className="form-row">
          <label>
            Soil test
            <select value={selectedTest} onChange={(e) => setSelectedTest(e.target.value)}>
              <option value="">Choose…</option>
              {tests.map((t) => (
                <option key={t._id} value={t._id}>
                  {formatDate(t.testedOn)} — N {t.n}, P {t.p}, K {t.k}
                </option>
              ))}
            </select>
          </label>
          <label>
            Crop
            <select value={selectedCrop} onChange={(e) => setSelectedCrop(e.target.value)}>
              <option value="">Choose…</option>
              {crops.map((c) => (
                <option key={c._id} value={c._id}>{c.name} ({c.season})</option>
              ))}
            </select>
          </label>
          <button type="submit" disabled={busy || tests.length === 0 || crops.length === 0}>
            Generate plan
          </button>
        </div>
        {planError && <p className="error">{planError}</p>}
      </form>

      {/* Existing plans */}
      <div className="card">
        <h2>Plans for this plot</h2>
        {plans.length === 0 ? (
          <p className="muted">No plans yet.</p>
        ) : (
          plans.map((plan) => {
            const done = plan.schedule.filter((s) => s.done).length;
            return (
              <div key={plan._id} className="list-item plan-row">
                <Link to={`/plans/${plan._id}`}><strong>{plan.cropName}</strong></Link>
                <span className="muted">
                  {formatDate(plan.createdAt)} · {done}/{plan.schedule.length} steps done
                </span>
              </div>
            );
          })
        )}
      </div>
    </>
  );
}