import React, { useState } from 'react';
import { MapPin, Navigation, Check } from 'lucide-react';
import toast from 'react-hot-toast';

export const GeolocationPicker = ({ latitude, longitude, onChange }) => {
  const [loading, setLoading] = useState(false);

  const fetchLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser.');
      return;
    }

    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = parseFloat(position.coords.latitude.toFixed(6));
        const lng = parseFloat(position.coords.longitude.toFixed(6));
        onChange({ latitude: lat, longitude: lng });
        setLoading(false);
        toast.success(`Coordinates acquired: ${lat}, ${lng}`);
      },
      (error) => {
        setLoading(false);
        toast.error(`Geolocation error: ${error.message}`);
      },
      { timeout: 10000 }
    );
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="block text-xs font-semibold text-slate-700">Live Location (Latitude & Longitude)</label>
        <button
          type="button"
          onClick={fetchLocation}
          disabled={loading}
          className="flex items-center gap-1 text-xs font-semibold text-sky-600 hover:text-sky-700 transition"
        >
          <Navigation className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          {loading ? 'Locating...' : 'Get Browser Location'}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-[11px] text-slate-500">Latitude</label>
          <input
            type="number"
            step="any"
            value={latitude || ''}
            onChange={(e) => onChange({ latitude: parseFloat(e.target.value) || null, longitude })}
            placeholder="e.g. 12.9716"
            className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs focus:border-sky-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-[11px] text-slate-500">Longitude</label>
          <input
            type="number"
            step="any"
            value={longitude || ''}
            onChange={(e) => onChange({ latitude, longitude: parseFloat(e.target.value) || null })}
            placeholder="e.g. 77.5946"
            className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs focus:border-sky-500 focus:outline-none"
          />
        </div>
      </div>

      {latitude && longitude && (
        <div className="flex items-center gap-1.5 text-[11px] text-emerald-600 font-medium">
          <Check className="w-3.5 h-3.5" /> Coordinates attached: {latitude}, {longitude}
        </div>
      )}
    </div>
  );
};
