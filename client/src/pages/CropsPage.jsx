import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../api/client';

const emptyCrop = { name: '', season: 'Any', n: '', p: '', k: '' };
const firstSplit = { label: 'Basal', dayAfterSowing: 0, nPercent: 100 };

export default function CropsPage() {
  const [crops, setCrops] = useState([]);
  const [form, setForm] = useState(emptyCrop);
  const [splits, setSplits] = useState([firstSplit]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');

  async function loadCrops() {
    try {
      setError('');
      const { data } = await api.get('/crops');
      setCrops(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCrops();
  }, []);

  const totalPercent = splits.reduce((sum, s) => sum + (Number(s.nPercent) || 0), 0);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function updateSplit(index, field, value) {
    setSplits(splits.map((s, i) => (i === index ? { ...s, [field]: value } : s)));
  }

  function validate() {
    if (!form.name.trim()) return 'Crop name is required';
    for (const key of ['n', 'p', 'k']) {
      const value = Number(form[key]);
      if (form[key] === '' || Number.isNaN(value) || value < 0) {
        return `${key.toUpperCase()} dose must be a number of 0 or more`;
      }
    }
    for (const s of splits) {
      if (!String(s.label).trim()) return 'Every split needs a stage name';
      if (s.dayAfterSowing === '' || Number(s.dayAfterSowing) < 0) return 'Days after sowing must be 0 or more';
      if (Number(s.nPercent) < 1 || Number(s.nPercent) > 100) return 'Each split must be 1–100%';
    }
    if (totalPercent !== 100) return `Nitrogen splits must add up to 100% (now ${totalPercent}%)`;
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
      await api.post('/crops', {
        name: form.name.trim(),
        season: form.season,
        recommendedDose: { n: Number(form.n), p: Number(form.p), k: Number(form.k) },
        nSplits: splits.map((s) => ({
          label: String(s.label).trim(),
          dayAfterSowing: Number(s.dayAfterSowing),
          nPercent: Number(s.nPercent),
        })),
      });
      setForm(emptyCrop);
      setSplits([firstSplit]);
      loadCrops();
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(crop) {
    if (!window.confirm(`Delete ${crop.name}? Existing plans will keep their data.`)) return;
    try {
      await api.delete(`/crops/${crop._id}`);
      loadCrops();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <>
      <h1>Crops</h1>
      <p className="muted">Recommended doses in kg/ha. Check against your state's guidelines.</p>
      {error && <p className="error">{error}</p>}

      <div className="card">
        {loading ? (
          <p className="muted">Loading crops…</p>
        ) : crops.length === 0 ? (
          <p className="muted">No crops yet.</p>
        ) : (
          <table>
            <thead>
              <tr><th>Crop</th><th>Season</th><th>N : P : K</th><th>Nitrogen splits</th><th></th></tr>
            </thead>
            <tbody>
              {crops.map((c) => (
                <tr key={c._id}>
                  <td>{c.name}</td>
                  <td>{c.season}</td>
                  <td>{c.recommendedDose.n} : {c.recommendedDose.p} : {c.recommendedDose.k}</td>
                  <td>{c.nSplits.map((s) => `${s.nPercent}% day ${s.dayAfterSowing}`).join(', ')}</td>
                  <td>
                    <button className="secondary" onClick={() => handleDelete(c)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <form className="card" onSubmit={handleSubmit} noValidate>
        <h2>Add a crop</h2>
        <div className="form-row">
          <label>
            Name *
            <input name="name" value={form.name} onChange={handleChange} placeholder="Maize" />
          </label>
          <label>
            Season
            <select name="season" value={form.season} onChange={handleChange}>
              <option>Kharif</option>
              <option>Rabi</option>
              <option>Zaid</option>
              <option>Any</option>
            </select>
          </label>
          <label>N (kg/ha) *<input name="n" type="number" value={form.n} onChange={handleChange} /></label>
          <label>P (kg/ha) *<input name="p" type="number" value={form.p} onChange={handleChange} /></label>
          <label>K (kg/ha) *<input name="k" type="number" value={form.k} onChange={handleChange} /></label>
        </div>

        <h3>Nitrogen splits</h3>
        {splits.map((s, index) => (
          <div key={index} className="form-row split-row">
            <label>
              Stage
              <input value={s.label} onChange={(e) => updateSplit(index, 'label', e.target.value)} />
            </label>
            <label>
              Days after sowing
              <input type="number" value={s.dayAfterSowing} onChange={(e) => updateSplit(index, 'dayAfterSowing', e.target.value)} />
            </label>
            <label>
              % of N
              <input type="number" value={s.nPercent} onChange={(e) => updateSplit(index, 'nPercent', e.target.value)} />
            </label>
            <button
              type="button"
              className="secondary"
              disabled={splits.length === 1}
              onClick={() => setSplits(splits.filter((_, i) => i !== index))}
            >
              Remove
            </button>
          </div>
        ))}
        <p className={totalPercent === 100 ? 'muted' : 'error'}>Total: {totalPercent}%</p>
        <div className="form-row">
          <button
            type="button"
            className="secondary"
            onClick={() => setSplits([...splits, { label: '', dayAfterSowing: '', nPercent: '' }])}
          >
            + Add split
          </button>
          <button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Add crop'}</button>
        </div>
        {formError && <p className="error">{formError}</p>}
      </form>
    </>
  );
}