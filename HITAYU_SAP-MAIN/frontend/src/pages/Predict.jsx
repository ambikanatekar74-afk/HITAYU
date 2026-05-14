import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { Loader2, AlertCircle } from 'lucide-react';
import axios from 'axios';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const API_URL = 'http://localhost:8000/api/v1';

export default function Predict() {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [medicines, setMedicines] = useState([]);
  const [specialists, setSpecialists] = useState([]);
  const [error, setError] = useState(null);

  const onSubmit = async (data) => {
    setLoading(true);
    setError(null);
    try {
      const formattedData = {
        ...data,
        symptoms: data.symptoms.split(',').map(s => s.trim()),
        severity: parseInt(data.severity),
        duration: parseInt(data.duration),
        age: parseInt(data.age)
      };

      const res = await axios.post(`${API_URL}/predict`, formattedData);
      setResult(res.data);

      const medRes = await axios.post(`${API_URL}/recommend-medicine?disease=${res.data.disease}`);
      setMedicines(medRes.data);

      if (res.data.severity_label === 'Critical') {
        const specRes = await axios.post(`${API_URL}/find-specialist?severity=Critical`);
        setSpecialists(specRes.data);
      }
    } catch (err) {
      setError('An error occurred while processing your request. Please ensure the backend is running on port 8000.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100"
      >
        <h2 className="text-2xl font-bold text-slate-900 mb-6">Disease Predictor</h2>
        
        {error && (
          <div className="mb-6 p-4 rounded-xl bg-rose-50 text-rose-700 flex items-center">
            <AlertCircle className="h-5 w-5 mr-3 flex-shrink-0" />
            <p className="text-sm font-medium">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="col-span-full">
              <label className="block text-sm font-medium text-slate-700 mb-2">Symptoms (comma separated)</label>
              <textarea
                {...register('symptoms', { required: 'Symptoms are required' })}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-brand-500 focus:ring-2 focus:ring-brand-200 outline-none transition-all"
                placeholder="e.g. fever, headache, nausea"
                rows={3}
              />
              {errors.symptoms && <p className="mt-1 text-sm text-rose-500">{errors.symptoms.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Severity (1-10)</label>
              <input
                type="number"
                {...register('severity', { required: true, min: 1, max: 10 })}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-brand-500 focus:ring-2 focus:ring-brand-200 outline-none transition-all"
                placeholder="1-10"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Duration (days)</label>
              <input
                type="number"
                {...register('duration', { required: true })}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-brand-500 focus:ring-2 focus:ring-brand-200 outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Age</label>
              <input
                type="number"
                {...register('age', { required: true })}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-brand-500 focus:ring-2 focus:ring-brand-200 outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Gender</label>
              <select
                {...register('gender', { required: true })}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-brand-500 focus:ring-2 focus:ring-brand-200 outline-none transition-all bg-white"
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 bg-brand-600 hover:bg-brand-700 text-white rounded-xl font-medium transition-colors flex items-center justify-center disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : null}
            {loading ? 'Analyzing...' : 'Predict Disease'}
          </button>
        </form>
      </motion.div>

      {result && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-6"
        >
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-center items-center text-center">
            <h3 className="text-lg font-medium text-slate-500 mb-2">Predicted Disease</h3>
            <p className="text-4xl font-bold text-slate-900 mb-4">{result.disease}</p>
            <div className="flex items-center space-x-4">
              <span className={`px-4 py-1.5 rounded-full text-sm font-medium ${
                result.severity_label === 'Critical' ? 'bg-rose-100 text-rose-700' :
                result.severity_label === 'Moderate' ? 'bg-amber-100 text-amber-700' :
                'bg-emerald-100 text-emerald-700'
              }`}>
                {result.severity_label} Severity
              </span>
              <span className="px-4 py-1.5 rounded-full text-sm font-medium bg-brand-50 text-brand-700">
                {(result.confidence * 100).toFixed(1)}% Confidence
              </span>
            </div>
          </div>

          <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Recommended Medicines</h3>
            <div className="space-y-4">
              {medicines.map((med, idx) => (
                <div key={idx} className="flex justify-between items-center p-4 rounded-xl border border-slate-100">
                  <div>
                    <p className="font-medium text-slate-900">{med.generic_name}</p>
                    <p className="text-sm text-slate-500">{med.brand_names}</p>
                  </div>
                  <span className="text-sm font-medium text-slate-600 bg-slate-50 px-3 py-1 rounded-lg">
                    {med.dosage_form}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {result && result.severity_label === 'Critical' && specialists.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100"
        >
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h3 className="text-xl font-semibold text-slate-900">Nearby Specialists</h3>
              <p className="text-sm text-slate-500 mt-1">Critical condition detected. Find immediate care within 15km.</p>
            </div>
            <span className="flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-3 w-3 rounded-full bg-rose-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-500"></span>
            </span>
          </div>
          
          <div className="h-96 rounded-xl overflow-hidden border border-slate-200 relative z-0">
            <MapContainer center={[40.7128, -74.0060]} zoom={12} scrollWheelZoom={false} style={{ height: '100%', width: '100%', zIndex: 0 }}>
              <TileLayer
                attribution='&copy; OpenStreetMap contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {specialists.map((doc, idx) => (
                <Marker key={idx} position={[doc.lat, doc.lng]}>
                  <Popup>
                    <div className="font-sans">
                      <p className="font-bold text-base mb-1">{doc.name}</p>
                      <p className="text-sm text-slate-600 mb-2">{doc.hospital}</p>
                      <p className="text-sm font-medium">Rating: {doc.rating} ⭐</p>
                      <p className="text-sm font-medium text-brand-600">{doc.contact}</p>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>
        </motion.div>
      )}
    </div>
  );
}
