import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getErrorMessage } from '../api/client';

const emptyForm = { name: '', village: '', areaAcres: '' };

export default function PlotsPage() {
  const [plots, setPlots] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');

  async function loadPlots() {
    try {
      setError('');
      const { data } = await api.get('/plots');
      setPlots(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPlots();
  }, []);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  // Check in the browser first, so the user gets instant feedback
  function validate() {
    if (!form.name.trim()) return 'Plot name is required';
    const area = Number(form.areaAcres);
    if (!form.areaAcres || Number.isNaN(area) || area <= 0) {
      return 'Area must be a number greater than 0';
    }
    return '';
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const message = validate();
    if (message) {
      setFormError(message);
      return;
    }
    try {
      setSaving(true);
      setFormError('');
      await api.post('/plots', { ...form, areaAcres: Number(form.areaAcres) });
      setForm(emptyForm);
      loadPlots();
    } catch (err) {
      setFormError(getErrorMessage(err)); // server-side errors still shown
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(plot) {
    if (!window.confirm(`Delete "${plot.name}" and all its soil tests and plans?`)) return;
    try {
      await api.delete(`/plots/${plot._id}`);
      loadPlots();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <>
      <h1>My plots</h1>

      <form className="card" onSubmit={handleSubmit} noValidate>
        <h2>Add a plot</h2>
        <div className="form-row">
          <label>
            Plot name *
            <input name="name" value={form.name} onChange={handleChange} placeholder="North field" />
          </label>
          <label>
            Village
            <input name="village" value={form.village} onChange={handleChange} placeholder="Sabbavaram" />
          </label>
          <label>
            Area (acres) *
            <input name="areaAcres" type="number" step="0.01" value={form.areaAcres} onChange={handleChange} />
          </label>
          <button type="submit" disabled={saving}>
            {saving ? 'Saving…' : 'Add plot'}
          </button>
        </div>
        {formError && <p className="error">{formError}</p>}
      </form>

      {error && <p className="error">{error}</p>}
      {loading && <p className="muted">Loading plots…</p>}
      {!loading && !error && plots.length === 0 && (
        <p className="muted">No plots yet. Add your first plot above.</p>
      )}

      {plots.map((plot) => (
        <div key={plot._id} className="card list-item">
          <div>
            <Link to={`/plots/${plot._id}`}><strong>{plot.name}</strong></Link>
            <div className="muted">
              {plot.areaAcres} acres{plot.village ? ` · ${plot.village}` : ''}
            </div>
          </div>
          <button className="danger" onClick={() => handleDelete(plot)}>Delete</button>
        </div>
      ))}
    </>
  );
}