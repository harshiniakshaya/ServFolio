import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import toast from 'react-hot-toast';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { Modal } from '../../components/Modal';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { Pagination } from '../../components/Pagination';
import { GeolocationPicker } from '../../components/GeolocationPicker';
import {
  Plus, Search, Calendar, MapPin, Users, Edit2, Trash2, Eye,
  CheckCircle, XCircle, Clock, UserCheck, Loader2
} from 'lucide-react';

const RegistrationStatusBadge = ({ status }) => {
  if (status === 'APPROVED') return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-100 text-emerald-800 border border-emerald-200 text-[10px] font-bold">
      <CheckCircle className="w-3 h-3" /> Approved
    </span>
  );
  if (status === 'REJECTED') return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-rose-100 text-rose-800 border border-rose-200 text-[10px] font-bold">
      <XCircle className="w-3 h-3" /> Rejected
    </span>
  );
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-100 text-amber-800 border border-amber-200 text-[10px] font-bold">
      <Clock className="w-3 h-3 animate-pulse" /> Pending
    </span>
  );
};

export const NGOEventsPage = () => {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [sort, setSort] = useState('desc');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [deleteTargetId, setDeleteTargetId] = useState(null);

  // Registrations panel state
  const [viewingRegistrations, setViewingRegistrations] = useState(null); // the event post object
  const [registrations, setRegistrations] = useState([]);
  const [loadingRegs, setLoadingRegs] = useState(false);
  const [updatingRegId, setUpdatingRegId] = useState(null);

  // Form Fields
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [venue, setVenue] = useState('');
  const [hasMaxCapacity, setHasMaxCapacity] = useState(true);
  const [maxParticipants, setMaxParticipants] = useState(100);
  const [imageUrl, setImageUrl] = useState('');
  const [coords, setCoords] = useState({ latitude: null, longitude: null });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { fetchCategories(); }, []);
  useEffect(() => { fetchEvents(); }, [page, search, selectedCategory, sort]);

  const fetchCategories = async () => {
    try {
      const res = await api.get('/posts/categories');
      setCategories(res.data || []);
    } catch (err) { console.error(err); }
  };

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const params = {
        page, size: 6, sort,
        ngo_id: user?.id,           // ← Only fetch THIS NGO's posts
        ...(search && { search }),
        ...(selectedCategory && { category_id: selectedCategory }),
      };
      const res = await api.get('/posts/events', { params });
      setEvents(res.data.items || []);
      setTotalPages(res.data.pages || 1);
    } catch (err) {
      toast.error(err.message || 'Failed to fetch NGO events');
    } finally {
      setLoading(false);
    }
  };

  const fetchRegistrations = async (eventPost) => {
    setViewingRegistrations(eventPost);
    setLoadingRegs(true);
    try {
      const res = await api.get(`/posts/events/${eventPost.id}/registrations`);
      setRegistrations(res.data || []);
    } catch (err) {
      toast.error('Failed to load registrations');
    } finally {
      setLoadingRegs(false);
    }
  };

  const handleUpdateRegStatus = async (regId, status) => {
    setUpdatingRegId(regId);
    try {
      await api.patch(`/posts/events/registrations/${regId}/status`, { status });
      toast.success(`Registration ${status === 'APPROVED' ? 'approved' : 'rejected'}`);
      // Re-fetch registrations
      const res = await api.get(`/posts/events/${viewingRegistrations.id}/registrations`);
      setRegistrations(res.data || []);
      // Refresh event list to update registered_count
      fetchEvents();
    } catch (err) {
      toast.error(err.message || 'Failed to update status');
    } finally {
      setUpdatingRegId(null);
    }
  };

  const handleOpenCreateModal = () => {
    setEditingEvent(null);
    setTitle(''); setDescription(''); setCategoryId(categories[0]?.id || '');
    setDate(''); setTime(''); setVenue('');
    setHasMaxCapacity(true); setMaxParticipants(100);
    setImageUrl('https://placehold.co/600x400/4f46e5/ffffff?text=NGO+Event');
    setCoords({ latitude: null, longitude: null });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (e, event) => {
    e.stopPropagation();
    setEditingEvent(event);
    setTitle(event.title); setDescription(event.description); setCategoryId(event.category_id);
    setDate(event.date); setTime(event.time); setVenue(event.venue);
    if (event.max_participants !== null && event.max_participants !== undefined) {
      setHasMaxCapacity(true); setMaxParticipants(event.max_participants);
    } else {
      setHasMaxCapacity(false); setMaxParticipants(100);
    }
    setImageUrl(event.image_url || `https://placehold.co/600x400/4f46e5/ffffff?text=${encodeURIComponent(event.title)}`);
    setCoords({ latitude: event.latitude, longitude: event.longitude });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        ngo_id: user.id,
        ngo_name: user.email.split('@')[0],
        title, description, category_id: categoryId, date, time, venue,
        max_participants: hasMaxCapacity ? parseInt(maxParticipants, 10) : null,
        image_url: imageUrl || `https://placehold.co/600x400/4f46e5/ffffff?text=${encodeURIComponent(title)}`,
        latitude: coords.latitude, longitude: coords.longitude,
      };
      if (editingEvent) {
        await api.put(`/posts/events/${editingEvent.id}`, payload);
        toast.success('NGO Event updated successfully');
      } else {
        await api.post('/posts/events', payload);
        toast.success('NGO Event created successfully');
      }
      setIsModalOpen(false);
      fetchEvents();
    } catch (err) {
      toast.error(err.message || 'Failed to save NGO event');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTargetId) return;
    try {
      await api.delete(`/posts/events/${deleteTargetId}`);
      toast.success('NGO Event deleted successfully');
      setDeleteTargetId(null);
      fetchEvents();
    } catch (err) {
      toast.error(err.message || 'Failed to delete event');
    }
  };

  const pendingCount = (regs) => regs.filter(r => r.status === 'PENDING').length;

  return (
    <div className="space-y-6 py-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">My NGO Event Posts</h1>
          <p className="text-xs text-slate-500">Manage your events, track registrations, and approve participants</p>
        </div>
        <button
          onClick={handleOpenCreateModal}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 text-white font-bold text-xs hover:bg-indigo-700 shadow-sm transition"
        >
          <Plus className="w-4 h-4" /> Create NGO Event
        </button>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search events or venues..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:border-indigo-500 focus:outline-none"
          />
        </div>
        <select
          value={selectedCategory}
          onChange={(e) => { setSelectedCategory(e.target.value); setPage(1); }}
          className="w-full py-2 px-3 rounded-xl border border-slate-200 text-xs focus:border-indigo-500 focus:outline-none text-slate-700"
        >
          <option value="">All Categories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="w-full py-2 px-3 rounded-xl border border-slate-200 text-xs focus:border-indigo-500 focus:outline-none text-slate-700"
        >
          <option value="desc">Newest First</option>
          <option value="asc">Oldest First</option>
        </select>
      </div>

      {/* Events Grid */}
      {loading ? (
        <LoadingSpinner label="Fetching your NGO events..." />
      ) : events.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
          <h3 className="font-bold text-slate-700">No events yet</h3>
          <p className="text-xs text-slate-400 mt-1">Create your first event to get started</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map((evt) => {
            const fallbackImg = `https://placehold.co/600x400/4f46e5/ffffff?text=${encodeURIComponent(evt.title)}`;
            const displayImg = evt.image_url || fallbackImg;
            return (
              <div key={evt.id} className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between">
                <div>
                  <div className="relative h-44 w-full overflow-hidden bg-slate-100">
                    <img
                      src={displayImg}
                      alt={evt.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      onError={(e) => { e.target.src = fallbackImg; }}
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-bold bg-white/90 text-slate-800 shadow-sm backdrop-blur-md">
                      {evt.category_name || 'Event'}
                    </span>
                  </div>

                  <div className="p-5 space-y-3">
                    <h3 className="font-bold text-slate-900 text-base line-clamp-1">{evt.title}</h3>
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">{evt.description}</p>

                    <div className="flex items-center gap-2 text-xs font-bold pt-1">
                      <span className="px-2.5 py-1 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-100">
                        Registered: {evt.registered_count || 0}
                      </span>
                      <span className="px-2.5 py-1 rounded-xl bg-slate-100 text-slate-700 border border-slate-200">
                        Max Capacity: {evt.max_participants ? evt.max_participants : "Unlimited"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="px-5 py-3 border-t border-slate-100 bg-slate-50 flex items-center justify-between">
                  {/* View Registrations Button */}
                  <button
                    onClick={() => fetchRegistrations(evt)}
                    className="flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-800 transition"
                  >
                    <Users className="w-3.5 h-3.5" /> View Registrations
                  </button>
                  <div className="flex gap-2">
                    <button
                      onClick={(e) => handleOpenEditModal(e, evt)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); setDeleteTargetId(evt.id); }}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Pagination page={page} pages={totalPages} onPageChange={setPage} />

      {/* Create/Edit Event Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingEvent ? "Edit NGO Event" : "Create NGO Event"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Event Title</label>
            <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Annual Community Health Fair 2026"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-none" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
            <select required value={categoryId} onChange={(e) => setCategoryId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-none">
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <label className="flex items-center gap-2 text-xs font-bold text-slate-800 cursor-pointer">
              <input type="checkbox" checked={hasMaxCapacity} onChange={(e) => setHasMaxCapacity(e.target.checked)}
                className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300" />
              Enable Maximum Participant Capacity Limit
            </label>
            {hasMaxCapacity ? (
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Maximum Capacity Number</label>
                <input type="number" required={hasMaxCapacity} min={1} value={maxParticipants}
                  onChange={(e) => setMaxParticipants(e.target.value)} placeholder="e.g. 100"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-none bg-white" />
              </div>
            ) : (
              <p className="text-[11px] text-slate-500 italic">No capacity limit. Event is open to all attendees. Registered participants count will still be tracked.</p>
            )}
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Image URL</label>
            <input type="url" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)}
              placeholder="e.g. https://placehold.co/600x400/4f46e5/ffffff?text=Eco+Fair"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-none" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Date</label>
              <input type="date" required value={date} onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-none" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Time</label>
              <input type="time" required value={time} onChange={(e) => setTime(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-none" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Venue Address</label>
            <input type="text" required value={venue} onChange={(e) => setVenue(e.target.value)}
              placeholder="e.g. City Community Hall, Main Street"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-none" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
            <textarea required rows={3} value={description} onChange={(e) => setDescription(e.target.value)}
              placeholder="Event details, schedule, requirements..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-none" />
          </div>
          <GeolocationPicker latitude={coords.latitude} longitude={coords.longitude} onChange={(c) => setCoords(c)} />
          <button type="submit" disabled={submitting}
            className="w-full py-3 rounded-xl bg-indigo-600 text-white font-bold text-xs hover:bg-indigo-700 disabled:opacity-50 transition shadow-sm">
            {submitting ? "Saving..." : editingEvent ? "Update Event" : "Publish Event"}
          </button>
        </form>
      </Modal>

      {/* Registrations Management Modal */}
      <Modal
        isOpen={!!viewingRegistrations}
        onClose={() => { setViewingRegistrations(null); setRegistrations([]); }}
        title={`Registrations — ${viewingRegistrations?.title || ''}`}
      >
        {loadingRegs ? (
          <LoadingSpinner label="Loading registrations..." />
        ) : registrations.length === 0 ? (
          <div className="text-center py-10">
            <Users className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-bold text-slate-600">No registrations yet</p>
            <p className="text-xs text-slate-400 mt-1">Registrations will appear here once users sign up</p>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="text-xs font-bold text-slate-700">{registrations.length} total registrant{registrations.length !== 1 ? 's' : ''}</span>
              <span className="text-xs text-amber-600 font-bold">{pendingCount(registrations)} pending</span>
            </div>
            <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
              {registrations.map((reg) => (
                <div key={reg.id} className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-white transition">
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-sm text-slate-900 truncate">{reg.user_name || 'Unknown User'}</p>
                    <p className="text-[11px] text-slate-500 truncate">{reg.user_email || 'No email'}</p>
                    <div className="mt-1">
                      <RegistrationStatusBadge status={reg.status} />
                    </div>
                  </div>
                  {reg.status === 'PENDING' && (
                    <div className="flex gap-2 flex-shrink-0">
                      <button
                        onClick={() => handleUpdateRegStatus(reg.id, 'APPROVED')}
                        disabled={updatingRegId === reg.id}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-[11px] font-bold hover:bg-emerald-700 disabled:opacity-50 transition"
                      >
                        {updatingRegId === reg.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <CheckCircle className="w-3 h-3" />}
                        Accept
                      </button>
                      <button
                        onClick={() => handleUpdateRegStatus(reg.id, 'REJECTED')}
                        disabled={updatingRegId === reg.id}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-500 text-white text-[11px] font-bold hover:bg-rose-600 disabled:opacity-50 transition"
                      >
                        {updatingRegId === reg.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <XCircle className="w-3 h-3" />}
                        Reject
                      </button>
                    </div>
                  )}
                  {reg.status === 'APPROVED' && (
                    <button
                      onClick={() => handleUpdateRegStatus(reg.id, 'REJECTED')}
                      disabled={updatingRegId === reg.id}
                      className="text-[11px] text-slate-400 hover:text-rose-500 transition font-medium"
                    >
                      Revoke
                    </button>
                  )}
                  {reg.status === 'REJECTED' && (
                    <button
                      onClick={() => handleUpdateRegStatus(reg.id, 'APPROVED')}
                      disabled={updatingRegId === reg.id}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold hover:bg-emerald-100 disabled:opacity-50 transition"
                    >
                      {updatingRegId === reg.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <CheckCircle className="w-3 h-3" />}
                      Accept
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteTargetId}
        onClose={() => setDeleteTargetId(null)}
        onConfirm={handleDelete}
        title="Delete Event Post"
        message="Are you sure you want to delete this NGO event post? All registrations will be lost."
      />
    </div>
  );
};
