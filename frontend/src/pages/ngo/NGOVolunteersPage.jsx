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
  Plus, Search, Users, Calendar, MapPin, Wrench, Edit2, Trash2,
  CheckCircle, XCircle, Clock, Loader2, UserCheck
} from 'lucide-react';

const SignupStatusBadge = ({ status }) => {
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

export const NGOVolunteersPage = () => {
  const { user } = useAuth();
  const [volunteers, setVolunteers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('desc');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPost, setEditingPost] = useState(null);
  const [deleteTargetId, setDeleteTargetId] = useState(null);

  // Signups panel state
  const [viewingSignups, setViewingSignups] = useState(null);
  const [signups, setSignups] = useState([]);
  const [loadingSignups, setLoadingSignups] = useState(false);
  const [updatingSignupId, setUpdatingSignupId] = useState(null);

  // Form fields
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [numVolunteers, setNumVolunteers] = useState(5);
  const [skillsRequired, setSkillsRequired] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [location, setLocation] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [coords, setCoords] = useState({ latitude: null, longitude: null });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { fetchVolunteers(); }, [page, search, sort]);

  const fetchVolunteers = async () => {
    try {
      setLoading(true);
      const params = {
        page, size: 6, sort,
        ngo_id: user?.id,    // ← Only fetch THIS NGO's posts
        ...(search && { search }),
      };
      const res = await api.get('/posts/volunteers', { params });
      setVolunteers(res.data.items || []);
      setTotalPages(res.data.pages || 1);
    } catch (err) {
      toast.error(err.message || 'Failed to fetch volunteer posts');
    } finally {
      setLoading(false);
    }
  };

  const fetchSignups = async (post) => {
    setViewingSignups(post);
    setLoadingSignups(true);
    try {
      const res = await api.get(`/posts/volunteers/${post.id}/signups`);
      setSignups(res.data || []);
    } catch (err) {
      toast.error('Failed to load signups');
    } finally {
      setLoadingSignups(false);
    }
  };

  const handleUpdateSignupStatus = async (signupId, status) => {
    setUpdatingSignupId(signupId);
    try {
      await api.patch(`/posts/volunteers/signups/${signupId}/status`, { status });
      toast.success(`Signup ${status === 'APPROVED' ? 'approved' : 'rejected'}`);
      const res = await api.get(`/posts/volunteers/${viewingSignups.id}/signups`);
      setSignups(res.data || []);
      fetchVolunteers();
    } catch (err) {
      toast.error(err.message || 'Failed to update status');
    } finally {
      setUpdatingSignupId(null);
    }
  };

  const handleOpenCreateModal = () => {
    setEditingPost(null);
    setTitle(''); setDescription(''); setNumVolunteers(5); setSkillsRequired('');
    setDate(''); setTime(''); setLocation('');
    setImageUrl('https://placehold.co/600x400/059669/ffffff?text=Volunteer+Drive');
    setCoords({ latitude: null, longitude: null });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (e, post) => {
    e.stopPropagation();
    setEditingPost(post);
    setTitle(post.title); setDescription(post.description); setNumVolunteers(post.num_volunteers);
    setSkillsRequired(post.skills_required); setDate(post.date); setTime(post.time); setLocation(post.location);
    setImageUrl(post.image_url || `https://placehold.co/600x400/059669/ffffff?text=${encodeURIComponent(post.title)}`);
    setCoords({ latitude: post.latitude, longitude: post.longitude });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        ngo_id: user.id, ngo_name: user.email.split('@')[0],
        title, description, num_volunteers: parseInt(numVolunteers, 10),
        skills_required: skillsRequired, date, time, location,
        image_url: imageUrl || `https://placehold.co/600x400/059669/ffffff?text=${encodeURIComponent(title)}`,
        latitude: coords.latitude, longitude: coords.longitude,
      };
      if (editingPost) {
        await api.put(`/posts/volunteers/${editingPost.id}`, payload);
        toast.success('Volunteer post updated successfully');
      } else {
        await api.post('/posts/volunteers', payload);
        toast.success('Volunteer post created successfully');
      }
      setIsModalOpen(false);
      fetchVolunteers();
    } catch (err) {
      toast.error(err.message || 'Failed to save volunteer post');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTargetId) return;
    try {
      await api.delete(`/posts/volunteers/${deleteTargetId}`);
      toast.success('Volunteer post deleted');
      setDeleteTargetId(null);
      fetchVolunteers();
    } catch (err) {
      toast.error(err.message || 'Failed to delete');
    }
  };

  const pendingCount = (sps) => sps.filter(s => s.status === 'PENDING').length;

  return (
    <div className="space-y-6 py-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">My Volunteer Recruitment Posts</h1>
          <p className="text-xs text-slate-500">Manage volunteer drives, review applicants, and approve signups</p>
        </div>
        <button
          onClick={handleOpenCreateModal}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-xs hover:bg-emerald-700 shadow-sm transition"
        >
          <Plus className="w-4 h-4" /> Create Volunteer Drive
        </button>
      </div>

      {/* Search & Sort */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search volunteer posts..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:border-emerald-500 focus:outline-none"
          />
        </div>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="w-full py-2 px-3 rounded-xl border border-slate-200 text-xs focus:border-emerald-500 focus:outline-none text-slate-700"
        >
          <option value="desc">Newest First</option>
          <option value="asc">Oldest First</option>
        </select>
      </div>

      {/* Volunteer Posts Grid */}
      {loading ? (
        <LoadingSpinner label="Fetching your volunteer posts..." />
      ) : volunteers.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
          <h3 className="font-bold text-slate-700">No volunteer posts yet</h3>
          <p className="text-xs text-slate-400 mt-1">Create a volunteer drive to start recruiting</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {volunteers.map((post) => {
            const fallbackImg = `https://placehold.co/600x400/059669/ffffff?text=${encodeURIComponent(post.title)}`;
            const displayImg = post.image_url || fallbackImg;
            return (
              <div key={post.id} className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between">
                <div>
                  <div className="relative h-44 w-full overflow-hidden bg-slate-100">
                    <img
                      src={displayImg} alt={post.title}
                      className="w-full h-full object-cover"
                      onError={(e) => { e.target.src = fallbackImg; }}
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-bold bg-white/90 text-slate-800 shadow-sm backdrop-blur-md">
                      Volunteer Recruitment
                    </span>
                  </div>
                  <div className="p-5 space-y-3">
                    <h3 className="font-bold text-slate-900 text-base line-clamp-1">{post.title}</h3>
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">{post.description}</p>
                    <div className="flex items-center gap-2 text-xs font-bold pt-1">
                      <span className="px-2.5 py-1 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-100">
                        Signed Up: {post.registered_count || 0}
                      </span>
                      <span className="px-2.5 py-1 rounded-xl bg-slate-100 text-slate-700 border border-slate-200">
                        Needed: {post.num_volunteers}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="px-5 py-3 border-t border-slate-100 bg-slate-50 flex items-center justify-between">
                  <button
                    onClick={() => fetchSignups(post)}
                    className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:text-emerald-900 transition"
                  >
                    <UserCheck className="w-3.5 h-3.5" /> View Signups
                  </button>
                  <div className="flex gap-2">
                    <button
                      onClick={(e) => handleOpenEditModal(e, post)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 transition"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); setDeleteTargetId(post.id); }}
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

      {/* Create/Edit Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingPost ? "Edit Volunteer Post" : "Create Volunteer Drive"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Post Title</label>
            <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Community Park Cleanup Volunteers Needed"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-emerald-500 focus:outline-none" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Volunteers Needed</label>
            <input type="number" required min={1} value={numVolunteers} onChange={(e) => setNumVolunteers(e.target.value)}
              placeholder="e.g. 10"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-emerald-500 focus:outline-none" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Skills Required</label>
            <input type="text" required value={skillsRequired} onChange={(e) => setSkillsRequired(e.target.value)}
              placeholder="e.g. Physical fitness, Team work, No prior experience required"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-emerald-500 focus:outline-none" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Image URL</label>
            <input type="url" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)}
              placeholder="e.g. https://placehold.co/600x400/059669/ffffff?text=Volunteers"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-emerald-500 focus:outline-none" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Date</label>
              <input type="date" required value={date} onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-emerald-500 focus:outline-none" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Time</label>
              <input type="time" required value={time} onChange={(e) => setTime(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-emerald-500 focus:outline-none" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Location / Meetup Point</label>
            <input type="text" required value={location} onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Green Park Main Gate, City Center"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-emerald-500 focus:outline-none" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
            <textarea required rows={3} value={description} onChange={(e) => setDescription(e.target.value)}
              placeholder="What will volunteers do? Any requirements or preparation needed?"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-emerald-500 focus:outline-none" />
          </div>
          <GeolocationPicker latitude={coords.latitude} longitude={coords.longitude} onChange={(c) => setCoords(c)} />
          <button type="submit" disabled={submitting}
            className="w-full py-3 rounded-xl bg-emerald-600 text-white font-bold text-xs hover:bg-emerald-700 disabled:opacity-50 transition shadow-sm">
            {submitting ? "Saving..." : editingPost ? "Update Post" : "Publish Volunteer Drive"}
          </button>
        </form>
      </Modal>

      {/* Signups Management Modal */}
      <Modal
        isOpen={!!viewingSignups}
        onClose={() => { setViewingSignups(null); setSignups([]); }}
        title={`Volunteer Signups — ${viewingSignups?.title || ''}`}
      >
        {loadingSignups ? (
          <LoadingSpinner label="Loading signups..." />
        ) : signups.length === 0 ? (
          <div className="text-center py-10">
            <UserCheck className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-bold text-slate-600">No signups yet</p>
            <p className="text-xs text-slate-400 mt-1">Volunteer signups will appear here once users apply</p>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="text-xs font-bold text-slate-700">{signups.length} total applicant{signups.length !== 1 ? 's' : ''}</span>
              <span className="text-xs text-amber-600 font-bold">{pendingCount(signups)} pending</span>
            </div>
            <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
              {signups.map((signup) => (
                <div key={signup.id} className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-white transition">
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-sm text-slate-900 truncate">{signup.user_name || 'Unknown User'}</p>
                    <p className="text-[11px] text-slate-500 truncate">{signup.user_email || 'No email'}</p>
                    <div className="mt-1">
                      <SignupStatusBadge status={signup.status} />
                    </div>
                  </div>
                  {signup.status === 'PENDING' && (
                    <div className="flex gap-2 flex-shrink-0">
                      <button
                        onClick={() => handleUpdateSignupStatus(signup.id, 'APPROVED')}
                        disabled={updatingSignupId === signup.id}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-[11px] font-bold hover:bg-emerald-700 disabled:opacity-50 transition"
                      >
                        {updatingSignupId === signup.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <CheckCircle className="w-3 h-3" />}
                        Accept
                      </button>
                      <button
                        onClick={() => handleUpdateSignupStatus(signup.id, 'REJECTED')}
                        disabled={updatingSignupId === signup.id}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-500 text-white text-[11px] font-bold hover:bg-rose-600 disabled:opacity-50 transition"
                      >
                        {updatingSignupId === signup.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <XCircle className="w-3 h-3" />}
                        Reject
                      </button>
                    </div>
                  )}
                  {signup.status === 'APPROVED' && (
                    <button
                      onClick={() => handleUpdateSignupStatus(signup.id, 'REJECTED')}
                      disabled={updatingSignupId === signup.id}
                      className="text-[11px] text-slate-400 hover:text-rose-500 transition font-medium"
                    >
                      Revoke
                    </button>
                  )}
                  {signup.status === 'REJECTED' && (
                    <button
                      onClick={() => handleUpdateSignupStatus(signup.id, 'APPROVED')}
                      disabled={updatingSignupId === signup.id}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold hover:bg-emerald-100 disabled:opacity-50 transition"
                    >
                      {updatingSignupId === signup.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <CheckCircle className="w-3 h-3" />}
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
        title="Delete Volunteer Post"
        message="Are you sure you want to delete this volunteer post? All signups will be lost."
      />
    </div>
  );
};
