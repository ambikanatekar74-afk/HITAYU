import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { Activity, AlertTriangle, MapPin, Pill, Stethoscope, ChevronRight, Loader2, Brain, Heart } from 'lucide-react';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const API_BASE = 'http://127.0.0.1:8000/api/v1';
const BAR_COLORS = ['#6d28d9', '#2563eb', '#0891b2', '#16a34a', '#d97706'];

export default function App() {
  const [formData, setFormData] = useState({
    symptoms: '', severity: 7, duration: 1, age: 25, gender: 'FEMALE', medical_history: ''
  });
  const [location, setLocation] = useState(null);
  const [locating, setLocating] = useState(true);
  const [loading, setLoading] = useState(false);
  const [prediction, setPrediction] = useState(null);
  const [medicines, setMedicines] = useState([]);
  const [specialists, setSpecialists] = useState([]);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => { setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }); setLocating(false); },
        () => { setLocation({ lat: 12.9716, lng: 77.5946 }); setLocating(false); }
      );
    } else {
      setLocation({ lat: 12.9716, lng: 77.5946 }); setLocating(false);
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault(); setLoading(true);
    try {
      const predRes = await fetch(`${API_BASE}/predict`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          symptoms: formData.symptoms.split(',').map(s => s.trim()).filter(Boolean),
          severity: parseInt(formData.severity), duration: parseInt(formData.duration),
          age: parseInt(formData.age), gender: formData.gender,
          medical_history: formData.medical_history, lat: location?.lat, lng: location?.lng
        })
      });
      const predData = await predRes.json(); setPrediction(predData);
      const topDisease = predData.predictions[0]?.disease || "Unknown";
      const medRes = await fetch(`${API_BASE}/recommend-medicine`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ disease: topDisease })
      });
      setMedicines(await medRes.json());
      const specRes = await fetch(`${API_BASE}/find-specialist`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          specialization: predData.recommended_specialist,
          lat: location?.lat || 12.9716, lng: location?.lng || 77.5946, max_distance_km: 25
        })
      });
      setSpecialists(await specRes.json());
    } catch (err) { alert("Error connecting to AI Backend."); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%)', fontFamily: 'Inter, sans-serif', padding: '24px' }}>
      
      {/* Animations */}
      <style>{`
        @keyframes shimmer { 0% { left: -100%; } 100% { left: 200%; } }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.75; } }
        @keyframes slideIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        .hospital-card { transition: all 0.25s ease; }
        .hospital-card:hover { border: 1px solid rgba(52,211,153,0.4) !important; background: rgba(52,211,153,0.05) !important; transform: translateX(4px); }
        .hospital-card:hover .chevron-icon { background: rgba(52,211,153,0.2) !important; }
        .analyze-btn:hover { opacity: 0.9; transform: translateY(-1px); }
        .analyze-btn:active { transform: translateY(0); }
      `}</style>

      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>

        {/* Header */}
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', paddingBottom: '20px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '44px', height: '44px', background: 'linear-gradient(135deg, #6d28d9, #2563eb)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Heart size={22} color="white" />
            </div>
            <div>
              <h1 style={{ fontSize: '24px', fontWeight: '700', color: 'white', margin: 0 }}>HITAYU</h1>
              <p style={{ fontSize: '12px', color: '#94a3b8', margin: 0 }}>AI-Powered Disease Detection & Specialist Routing System</p>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.05)', padding: '8px 16px', borderRadius: '99px', border: '1px solid rgba(255,255,255,0.1)' }}>
            {locating ? <Loader2 size={14} color="#34d399" /> : <MapPin size={14} color="#34d399" />}
            <span style={{ fontSize: '12px', color: '#94a3b8' }}>
              {locating ? 'Locating...' : `${location?.lat.toFixed(2)}, ${location?.lng.toFixed(2)}`}
            </span>
          </div>
        </header>

        {/* Disclaimer */}
        <div style={{ background: 'rgba(234,179,8,0.08)', border: '1px solid rgba(234,179,8,0.2)', borderRadius: '12px', padding: '12px 16px', marginBottom: '24px', display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
          <AlertTriangle size={16} color="#eab308" style={{ marginTop: '2px', flexShrink: 0 }} />
          <p style={{ fontSize: '12px', color: '#fde68a', margin: 0, lineHeight: '1.6' }}>
            <strong>Disclaimer:</strong> AI-generated predictions are for preliminary guidance only. Always consult certified medical professionals. In emergencies, call <strong style={{ color: '#f87171' }}>112</strong>.
          </p>
        </div>

        {/* Main Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '380px 1fr', gap: '24px', alignItems: 'start' }}>

          {/* Form */}
          <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '20px', padding: '24px', backdropFilter: 'blur(20px)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
              <div style={{ width: '36px', height: '36px', background: 'rgba(109,40,217,0.2)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Stethoscope size={18} color="#a78bfa" />
              </div>
              <h2 style={{ fontSize: '16px', fontWeight: '600', color: 'white', margin: 0 }}>Medical AI Symptom Checker</h2>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginBottom: '6px' }}>Symptoms (comma separated)</label>
                <textarea required rows="3"
                  style={{ width: '100%', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', padding: '10px 12px', color: 'white', fontSize: '13px', outline: 'none', resize: 'none', boxSizing: 'border-box', fontFamily: 'inherit' }}
                  placeholder="e.g. chest pain, sweating, shortness of breath"
                  value={formData.symptoms}
                  onChange={e => setFormData({...formData, symptoms: e.target.value})} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginBottom: '6px' }}>Age</label>
                  <input type="number"
                    style={{ width: '100%', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', padding: '9px 12px', color: 'white', fontSize: '13px', outline: 'none', boxSizing: 'border-box' }}
                    value={formData.age} onChange={e => setFormData({...formData, age: e.target.value})} />
                </div>
                <div>
                  <label style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginBottom: '6px' }}>Gender</label>
                  <select
                    style={{ width: '100%', background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', padding: '9px 12px', color: 'white', fontSize: '13px', outline: 'none', boxSizing: 'border-box' }}
                    value={formData.gender} onChange={e => setFormData({...formData, gender: e.target.value})}>
                    <option value="MALE">Male</option>
                    <option value="FEMALE">Female</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <label style={{ fontSize: '12px', color: '#94a3b8' }}>Severity</label>
                  <span style={{ fontSize: '12px', fontWeight: '600', color: '#a78bfa' }}>{formData.severity}/10</span>
                </div>
                <input type="range" min="1" max="10" step="1"
                  style={{ width: '100%', accentColor: '#6d28d9' }}
                  value={formData.severity} onChange={e => setFormData({...formData, severity: e.target.value})} />
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '4px' }}>
                  <span style={{ fontSize: '10px', color: '#475569' }}>Mild</span>
                  <span style={{ fontSize: '10px', color: '#475569' }}>Severe</span>
                </div>
              </div>

              <button disabled={loading} type="submit" className="analyze-btn"
                style={{ width: '100%', background: loading ? 'rgba(109,40,217,0.4)' : 'linear-gradient(135deg, #6d28d9, #2563eb)', border: 'none', borderRadius: '12px', padding: '12px', color: 'white', fontSize: '14px', fontWeight: '600', cursor: loading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', transition: 'all 0.2s' }}>
                {loading ? <><Loader2 size={16} /> Analyzing...</> : <><Activity size={16} /> Analyze Symptoms</>}
              </button>
            </form>
          </div>

          {/* Results */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

            {/* Empty state */}
            {!prediction && (
              <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px dashed rgba(255,255,255,0.08)', borderRadius: '20px', padding: '48px', textAlign: 'center' }}>
                <Brain size={40} color="#334155" style={{ margin: '0 auto 12px' }} />
                <p style={{ color: '#475569', fontSize: '14px', margin: 0 }}>Enter symptoms and click Analyze to see AI predictions</p>
              </div>
            )}

            {/* Predictions */}
            {prediction && (
              <div style={{ background: 'rgba(255,255,255,0.04)', border: prediction.is_emergency ? '1px solid rgba(239,68,68,0.4)' : '1px solid rgba(255,255,255,0.08)', borderRadius: '20px', padding: '24px', animation: 'slideIn 0.4s ease' }}>

                {/* Emergency Alert */}
                {prediction.is_emergency && (
                  <div style={{
                    background: 'linear-gradient(135deg, rgba(239,68,68,0.2), rgba(220,38,38,0.1))',
                    border: '1px solid rgba(239,68,68,0.5)',
                    borderLeft: '4px solid #ef4444',
                    borderRadius: '12px',
                    padding: '14px 16px',
                    marginBottom: '16px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    animation: 'pulse 2s infinite'
                  }}>
                    <div style={{ width: '38px', height: '38px', background: 'rgba(239,68,68,0.2)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <AlertTriangle size={18} color="#f87171" />
                    </div>
                    <div>
                      <p style={{ color: '#f87171', fontSize: '13px', fontWeight: '700', margin: '0 0 3px', letterSpacing: '0.5px' }}>🚨 EMERGENCY TRIAGE OVERRIDE ACTIVE</p>
                      <p style={{ color: '#fca5a5', fontSize: '11px', margin: 0 }}>Seek immediate medical attention. Call <strong>112</strong> now.</p>
                    </div>
                  </div>
                )}

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
                  <div style={{ width: '36px', height: '36px', background: 'rgba(37,99,235,0.2)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Brain size={18} color="#60a5fa" />
                  </div>
                  <h3 style={{ fontSize: '15px', fontWeight: '600', color: 'white', margin: 0 }}>AI Diagnosis Ranking</h3>
                </div>

                {/* Progress Bars */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  {prediction.predictions.map((pred, idx) => (
                    <div key={idx}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                        <span style={{ fontSize: '13px', color: '#e2e8f0', fontWeight: '500' }}>{pred.disease}</span>
                        <span style={{ fontSize: '13px', fontWeight: '700', color: BAR_COLORS[idx % BAR_COLORS.length] }}>{pred.confidence}%</span>
                      </div>
                      <div style={{ height: '8px', background: 'rgba(255,255,255,0.06)', borderRadius: '99px', overflow: 'hidden', position: 'relative' }}>
                        <div style={{
                          height: '100%',
                          width: `${pred.confidence}%`,
                          background: `linear-gradient(90deg, ${BAR_COLORS[idx % BAR_COLORS.length]}, ${BAR_COLORS[idx % BAR_COLORS.length]}99)`,
                          borderRadius: '99px',
                          transition: 'width 1.2s cubic-bezier(0.4, 0, 0.2, 1)',
                          boxShadow: `0 0 8px ${BAR_COLORS[idx % BAR_COLORS.length]}66`,
                          position: 'relative',
                          overflow: 'hidden'
                        }}>
                          <div style={{
                            position: 'absolute', top: 0, left: '-100%',
                            width: '60%', height: '100%',
                            background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)',
                            animation: 'shimmer 2s infinite'
                          }} />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Medicines + Hospitals */}
            {prediction && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', animation: 'slideIn 0.5s ease' }}>

                {/* Medicines */}
                <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '20px', padding: '20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
                    <div style={{ width: '32px', height: '32px', background: 'rgba(22,163,74,0.2)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Pill size={16} color="#4ade80" />
                    </div>
                    <h3 style={{ fontSize: '14px', fontWeight: '600', color: 'white', margin: 0 }}>Prescribed Guidance</h3>
                  </div>
                  {medicines.length > 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {medicines.map((m, i) => (
                        <div key={i} style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '12px', padding: '12px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                            <span style={{ fontSize: '13px', fontWeight: '600', color: 'white' }}>{m.generic_name}</span>
                            <span style={{ fontSize: '10px', padding: '3px 8px', borderRadius: '99px', background: m.severity_flag === 'Critical' ? 'rgba(239,68,68,0.15)' : 'rgba(22,163,74,0.15)', color: m.severity_flag === 'Critical' ? '#f87171' : '#4ade80', fontWeight: '600' }}>
                              {m.severity_flag}
                            </span>
                          </div>
                          <p style={{ fontSize: '11px', color: '#64748b', margin: '2px 0' }}>Brand: {m.brand_names}</p>
                          <p style={{ fontSize: '11px', color: '#eab308', margin: '2px 0' }}>⚠ Avoid if: {m.contraindications}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p style={{ fontSize: '13px', color: '#475569' }}>No medications found. Consult a doctor.</p>
                  )}
                </div>

                {/* Hospitals */}
                <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '20px', padding: '20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
                    <div style={{ width: '32px', height: '32px', background: 'rgba(217,119,6,0.2)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <MapPin size={16} color="#fbbf24" />
                    </div>
                    <h3 style={{ fontSize: '14px', fontWeight: '600', color: 'white', margin: 0 }}>Nearby Hospitals</h3>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '260px', overflowY: 'auto' }}>
                    {specialists.map((s, i) => (
                      <div key={i} className="hospital-card"
                        style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '12px', padding: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}>
                        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                          <div style={{ width: '36px', height: '36px', background: 'rgba(217,119,6,0.15)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                            <MapPin size={15} color="#fbbf24" />
                          </div>
                          <div>
                            <p style={{ fontSize: '13px', fontWeight: '600', color: 'white', margin: '0 0 2px' }}>{s.hospital}</p>
                            <p style={{ fontSize: '11px', color: '#64748b', margin: '0 0 2px' }}>{s.specialization}</p>
                            <p style={{ fontSize: '11px', color: '#34d399', margin: 0 }}>📍 {s.distance_km} km away</p>
                          </div>
                        </div>
                        <div className="chevron-icon" style={{ width: '30px', height: '30px', background: 'rgba(255,255,255,0.05)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'all 0.25s' }}>
                          <ChevronRight size={14} color="#34d399" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Map */}
            {prediction && location && (
              <div style={{ borderRadius: '20px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.08)', height: '280px', animation: 'slideIn 0.6s ease' }}>
                <MapContainer center={[location.lat, location.lng]} zoom={11} style={{ width: '100%', height: '100%' }}>
                  <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
                  <Marker position={[location.lat, location.lng]}>
                    <Popup>You are here</Popup>
                  </Marker>
                  {specialists.map((h, i) => (
                    <Marker key={i} position={[h.lat, h.lng]}>
                      <Popup>{h.hospital}</Popup>
                    </Marker>
                  ))}
                </MapContainer>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}