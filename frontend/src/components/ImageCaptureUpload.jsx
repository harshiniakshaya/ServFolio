import React, { useState, useRef } from 'react';
import { Camera, Upload, RefreshCw, CheckCircle, Image as ImageIcon } from 'lucide-react';
import { api } from '../services/api';
import toast from 'react-hot-toast';

export const ImageCaptureUpload = ({ value, onChange }) => {
  const [mode, setMode] = useState('upload'); // 'upload' or 'camera'
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [uploading, setUploading] = useState(false);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const startCamera = async () => {
    try {
      setMode('camera');
      setIsCameraActive(true);
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      toast.error('Unable to access device camera. Please allow camera permissions.');
      setIsCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject;
      const tracks = stream.getTracks();
      tracks.forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const base64Image = canvas.toDataURL('image/jpeg');
      stopCamera();
      onChange(base64Image);
      toast.success('Live photo captured!');
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await api.post('/posts/upload-image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      onChange(res.data.image_url);
      toast.success('Image uploaded successfully!');
    } catch (err) {
      toast.error(err.message || 'Image upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-3">
      <label className="block text-xs font-semibold text-slate-700">Image Source (Upload or Camera)</label>
      
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => { stopCamera(); setMode('upload'); }}
          className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition ${mode === 'upload' ? 'bg-sky-50 text-sky-700 border-sky-300' : 'bg-slate-50 text-slate-600 border-slate-200'}`}
        >
          <Upload className="w-4 h-4" /> Upload File
        </button>
        <button
          type="button"
          onClick={startCamera}
          className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition ${mode === 'camera' ? 'bg-sky-50 text-sky-700 border-sky-300' : 'bg-slate-50 text-slate-600 border-slate-200'}`}
        >
          <Camera className="w-4 h-4" /> Capture Live Photo
        </button>
      </div>

      {mode === 'upload' && (
        <div className="border-2 border-dashed border-slate-200 rounded-xl p-4 text-center bg-slate-50 hover:bg-slate-100/80 transition cursor-pointer">
          <input
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            className="hidden"
            id="file-upload-input"
          />
          <label htmlFor="file-upload-input" className="cursor-pointer block space-y-1">
            <ImageIcon className="w-8 h-8 mx-auto text-slate-400" />
            <span className="text-xs font-medium text-slate-600 block">
              {uploading ? 'Uploading...' : 'Click to select or drag & drop image file'}
            </span>
          </label>
        </div>
      )}

      {mode === 'camera' && isCameraActive && (
        <div className="relative rounded-xl overflow-hidden bg-slate-900 border border-slate-800">
          <video ref={videoRef} autoPlay playsInline className="w-full h-48 object-cover" />
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2">
            <button
              type="button"
              onClick={capturePhoto}
              className="flex items-center gap-1 px-4 py-2 text-xs font-bold text-white bg-sky-600 hover:bg-sky-700 rounded-full shadow-lg transition"
            >
              <Camera className="w-4 h-4" /> Capture Photo
            </button>
            <button
              type="button"
              onClick={stopCamera}
              className="px-3 py-2 text-xs font-semibold text-slate-200 bg-slate-800/80 hover:bg-slate-700 rounded-full transition"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <canvas ref={canvasRef} className="hidden" />

      {value && (
        <div className="relative mt-2 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 max-h-48 flex justify-center items-center">
          <img
            src={value.startsWith('/uploads') ? `http://localhost:8000${value}` : value}
            alt="Preview"
            className="max-h-48 object-cover rounded-xl"
          />
          <div className="absolute top-2 right-2 bg-emerald-500 text-white p-1 rounded-full shadow">
            <CheckCircle className="w-4 h-4" />
          </div>
        </div>
      )}
    </div>
  );
};
