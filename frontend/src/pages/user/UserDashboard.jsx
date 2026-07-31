import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import toast from 'react-hot-toast';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { Modal } from '../../components/Modal';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { Pagination } from '../../components/Pagination';
import { GeolocationPicker } from '../../components/GeolocationPicker';
import { PostDetailModal } from '../../components/PostDetailModal';
import {
  User, Plus, Search, Edit2, Trash2, MapPin, Calendar,
  Building2, Users, Heart, Layers, FileText, Eye, CheckCircle, XCircle, Clock, ClipboardList
} from 'lucide-react';

// Registration status badge
const RegStatusBadge = ({ status }) => {
  if (status === 'APPROVED') return (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-emerald-100 border border-emerald-300 text-emerald-800 text-[10px] font-bold">
      <CheckCircle className="w-3 h-3" /> Approved
    </span>
  );
  if (status === 'REJECTED') return (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-rose-100 border border-rose-300 text-rose-800 text-[10px] font-bold">
      <XCircle className="w-3 h-3" /> Not Selected
    </span>
  );
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-100 border border-amber-300 text-amber-800 text-[10px] font-bold">
      <Clock className="w-3 h-3 animate-pulse" /> Pending Confirmation
    </span>
  );
};

export const UserDashboard = () => {
  const { user } = useAuth();
  const [profileName, setProfileName] = useState('');

  // Active Tab: 'community' | 'events' | 'volunteers' | 'myposts' | 'myregs'
  const [activeTab, setActiveTab] = useState('community');

  // Posts State
  const [communityPosts, setCommunityPosts] = useState([]);
  const [ngoEvents, setNgoEvents] = useState([]);
  const [ngoVolunteers, setNgoVolunteers] = useState([]);
  const [myPosts, setMyPosts] = useState([]);
  const [myRegistrations, setMyRegistrations] = useState([]);
  const [mySignups, setMySignups] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters & Pagination
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Modals
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPost, setEditingPost] = useState(null);
  const [deleteTargetId, setDeleteTargetId] = useState(null);
  const [viewingPost, setViewingPost] = useState(null);

  // Form Fields
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [coords, setCoords] = useState({ latitude: null, longitude: null });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchUserProfile();
    fetchCategories();
  }, [user?.id]);

  useEffect(() => {
    fetchTabData();
  }, [activeTab, page, search, selectedCategory]);

  const fetchUserProfile = async () => {
    if (!user?.id) return;
    try {
      const res = await api.get(`/users/profile/${user.id}`);
      if (res.data && res.data.name) {
        setProfileName(res.data.name);
      }
    } catch (err) {
      console.error('Error fetching user profile:', err);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await api.get('/posts/categories');
      setCategories(res.data || []);
    } catch (err) {
      console.error('Error fetching categories:', err);
    }
  };

  const fetchTabData = async () => {
    setLoading(true);
    try {
      const params = {
        page,
        size: 6,
        ...(search && { search }),
        ...(selectedCategory && { category_id: selectedCategory }),
      };

      if (activeTab === 'community') {
        const res = await api.get('/posts/community', { params });
        setCommunityPosts(res.data.items || []);
        setTotalPages(res.data.pages || 1);
      } else if (activeTab === 'events') {
        const res = await api.get('/posts/events', { params });
        setNgoEvents(res.data.items || []);
        setTotalPages(res.data.pages || 1);
      } else if (activeTab === 'volunteers') {
        const res = await api.get('/posts/volunteers', { params });
        setNgoVolunteers(res.data.items || []);
        setTotalPages(res.data.pages || 1);
      } else if (activeTab === 'myposts') {
        const myParams = { ...params, user_id: user.id };
        const res = await api.get('/posts/community', { params: myParams });
        setMyPosts(res.data.items || []);
        setTotalPages(res.data.pages || 1);
      } else if (activeTab === 'myregs') {
        const [evtRes, volRes] = await Promise.all([
          api.get('/posts/events/my-registrations', { params: { user_id: user.id } }),
          api.get('/posts/volunteers/my-signups', { params: { user_id: user.id } })
        ]);
        setMyRegistrations(evtRes.data || []);
        setMySignups(volRes.data || []);
      }
    } catch (err) {
      toast.error(err.message || 'Failed to load posts');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreateModal = () => {
    setEditingPost(null);
    setTitle('');
    setDescription('');
    setCategoryId(categories[0]?.id || '');
    setImageUrl(`https://placehold.co/600x400/0284c7/ffffff?text=Community+Post`);
    setCoords({ latitude: null, longitude: null });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (e, post) => {
    e.stopPropagation();
    setEditingPost(post);
    setTitle(post.title);
    setDescription(post.description);
    setCategoryId(post.category_id);
    setImageUrl(post.image_url || `https://placehold.co/600x400/0284c7/ffffff?text=${encodeURIComponent(post.title)}`);
    setCoords({ latitude: post.latitude, longitude: post.longitude });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const displayName = profileName || user?.email.split('@')[0];
      const payload = {
        user_id: user.id,
        user_name: displayName,
        title,
        description,
        category_id: categoryId,
        image_url: imageUrl || `https://placehold.co/600x400/0284c7/ffffff?text=${encodeURIComponent(title)}`,
        latitude: coords.latitude,
        longitude: coords.longitude,
      };

      if (editingPost) {
        await api.put(`/posts/community/${editingPost.id}`, payload);
        toast.success('Post updated successfully');
      } else {
        await api.post('/posts/community', payload);
        toast.success('Community post created successfully');
      }
      setIsModalOpen(false);
      fetchTabData();
    } catch (err) {
      toast.error(err.message || 'Failed to save post');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTargetId) return;
    try {
      await api.delete(`/posts/community/${deleteTargetId}`);
      toast.success('Post deleted successfully');
      setDeleteTargetId(null);
      fetchTabData();
    } catch (err) {
      toast.error(err.message || 'Failed to delete post');
    }
  };

  const displayName = profileName || user?.email.split('@')[0] || 'User';

  return (
    <div className="space-y-8 py-6">
      {/* Welcome Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-sky-600 via-indigo-600 to-sky-700 p-8 text-white shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/20 rounded-full text-xs font-semibold backdrop-blur-md">
            <Heart className="w-3.5 h-3.5 text-sky-200 fill-current" /> Citizen Community Portal
          </div>
          <h1 className="text-3xl font-black tracking-tight">Welcome back, {displayName}!</h1>
          <p className="text-xs text-sky-100 max-w-xl leading-relaxed">
            Discover community initiatives, explore NGO welfare events, apply for volunteer opportunities, and manage your posts.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleOpenCreateModal}
            className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-white text-sky-700 font-bold text-xs shadow-lg hover:bg-sky-50 transition"
          >
            <Plus className="w-4 h-4" /> Create New Post
          </button>
          <Link
            to="/user/profile"
            className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-white/10 text-white font-semibold text-xs border border-white/20 hover:bg-white/20 backdrop-blur-md transition"
          >
            <User className="w-4 h-4" /> Edit Profile
          </Link>
        </div>
      </div>

      {/* Tabs & Filters */}
      <div className="space-y-4">
        <div className="flex border-b border-slate-200 overflow-x-auto gap-2">
          <button
            onClick={() => { setActiveTab('community'); setPage(1); }}
            className={`flex items-center gap-2 py-3 px-4 text-xs font-bold border-b-2 transition whitespace-nowrap ${
              activeTab === 'community'
                ? 'border-sky-600 text-sky-600 bg-sky-50/50 rounded-t-xl'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <FileText className="w-4 h-4" /> Community Posts
          </button>

          <button
            onClick={() => { setActiveTab('events'); setPage(1); }}
            className={`flex items-center gap-2 py-3 px-4 text-xs font-bold border-b-2 transition whitespace-nowrap ${
              activeTab === 'events'
                ? 'border-indigo-600 text-indigo-600 bg-indigo-50/50 rounded-t-xl'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Building2 className="w-4 h-4" /> NGO Events & Drives
          </button>

          <button
            onClick={() => { setActiveTab('volunteers'); setPage(1); }}
            className={`flex items-center gap-2 py-3 px-4 text-xs font-bold border-b-2 transition whitespace-nowrap ${
              activeTab === 'volunteers'
                ? 'border-emerald-600 text-emerald-600 bg-emerald-50/50 rounded-t-xl'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Users className="w-4 h-4" /> NGO Volunteer Opportunities
          </button>

          <button
            onClick={() => { setActiveTab('myposts'); setPage(1); }}
            className={`flex items-center gap-2 py-3 px-4 text-xs font-bold border-b-2 transition whitespace-nowrap ${
              activeTab === 'myposts'
                ? 'border-amber-600 text-amber-600 bg-amber-50/50 rounded-t-xl'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Layers className="w-4 h-4" /> My Created Posts
          </button>

          <button
            onClick={() => { setActiveTab('myregs'); setPage(1); }}
            className={`flex items-center gap-2 py-3 px-4 text-xs font-bold border-b-2 transition whitespace-nowrap ${
              activeTab === 'myregs'
                ? 'border-purple-600 text-purple-600 bg-purple-50/50 rounded-t-xl'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <ClipboardList className="w-4 h-4" /> My Registrations
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by keyword..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:border-sky-500 focus:outline-none"
            />
          </div>

          <div>
            <select
              value={selectedCategory}
              onChange={(e) => { setSelectedCategory(e.target.value); setPage(1); }}
              className="w-full py-2 px-3 rounded-xl border border-slate-200 text-xs focus:border-sky-500 focus:outline-none text-slate-700"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Tab Content Display */}
      {loading ? (
        <LoadingSpinner label="Loading items..." />
      ) : (
        <div>
          {/* TAB 1: Community Posts */}
          {activeTab === 'community' && (
            communityPosts.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-2xl border border-slate-200 p-8">
                <FileText className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                <h3 className="font-bold text-slate-700">No community posts found</h3>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {communityPosts.map((post) => {
                  const fallbackImg = `https://placehold.co/600x400/0284c7/ffffff?text=${encodeURIComponent(post.title)}`;
                  const displayImg = post.image_url || fallbackImg;
                  return (
                    <div
                      key={post.id}
                      onClick={() => setViewingPost(post)}
                      className="group cursor-pointer rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
                    >
                      <div>
                        <div className="relative h-44 w-full overflow-hidden bg-slate-100">
                          <img
                            src={displayImg}
                            alt={post.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            onError={(e) => { e.target.src = fallbackImg; }}
                          />
                          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-bold bg-white/90 text-slate-800 shadow-sm backdrop-blur-md">
                            {post.category_name || 'Community'}
                          </span>
                        </div>

                        <div className="p-5 space-y-3">
                          <h3 className="font-bold text-slate-900 text-base line-clamp-1 group-hover:text-sky-600 transition">
                            {post.title}
                          </h3>
                          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">{post.description}</p>
                          <div className="text-[11px] text-slate-400 font-medium">
                            Posted by: <strong className="text-slate-700">{post.user_name || 'User'}</strong>
                          </div>
                        </div>
                      </div>

                      <div className="px-5 py-3 border-t border-slate-100 bg-slate-50 flex items-center justify-between text-xs font-bold text-sky-600">
                        <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5" /> View Details</span>
                        <span className="text-[10px] text-slate-400 font-normal">{new Date(post.created_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          )}

          {/* TAB 2: NGO Events */}
          {activeTab === 'events' && (
            ngoEvents.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-2xl border border-slate-200 p-8">
                <Building2 className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                <h3 className="font-bold text-slate-700">No NGO events found</h3>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {ngoEvents.map((evt) => {
                  const fallbackImg = `https://placehold.co/600x400/4f46e5/ffffff?text=${encodeURIComponent(evt.title)}`;
                  const displayImg = evt.image_url || fallbackImg;
                  return (
                    <div
                      key={evt.id}
                      onClick={() => setViewingPost(evt)}
                      className="group cursor-pointer rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
                    >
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
                          <h3 className="font-bold text-slate-900 text-base line-clamp-1 group-hover:text-indigo-600 transition">
                            {evt.title}
                          </h3>
                          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">{evt.description}</p>

                          {/* Two Separate Text Badges for Registered and Max Capacity */}
                          <div className="flex items-center gap-2 text-xs font-bold pt-1">
                            <span className="px-2.5 py-1 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-100">
                              Registered: {evt.registered_count || 0}
                            </span>
                            <span className="px-2.5 py-1 rounded-xl bg-slate-100 text-slate-700 border border-slate-200">
                              Max Capacity: {evt.max_participants ? evt.max_participants : "Unlimited"}
                            </span>
                          </div>

                          <div className="text-[11px] text-slate-400 font-medium">
                            Organized by: <strong className="text-indigo-700">{evt.ngo_name || 'NGO'}</strong>
                          </div>
                        </div>
                      </div>

                      <div className="px-5 py-3 border-t border-slate-100 bg-slate-50 flex items-center justify-between text-xs font-bold text-indigo-600">
                        <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5" /> View Details & Register</span>
                        <span className="text-[10px] text-slate-400 font-normal">{evt.date}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          )}

          {/* TAB 3: NGO Volunteer Opportunities */}
          {activeTab === 'volunteers' && (
            ngoVolunteers.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-2xl border border-slate-200 p-8">
                <Users className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                <h3 className="font-bold text-slate-700">No volunteer opportunities found</h3>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {ngoVolunteers.map((v) => {
                  const fallbackImg = `https://placehold.co/600x400/059669/ffffff?text=${encodeURIComponent(v.title)}`;
                  const displayImg = v.image_url || fallbackImg;
                  return (
                    <div
                      key={v.id}
                      onClick={() => setViewingPost(v)}
                      className="group cursor-pointer rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
                    >
                      <div>
                        <div className="relative h-44 w-full overflow-hidden bg-slate-100">
                          <img
                            src={displayImg}
                            alt={v.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            onError={(e) => { e.target.src = fallbackImg; }}
                          />
                          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-bold bg-white/90 text-slate-800 shadow-sm backdrop-blur-md">
                            Volunteer Recruitment
                          </span>
                        </div>

                        <div className="p-5 space-y-3">
                          <h3 className="font-bold text-slate-900 text-base line-clamp-1 group-hover:text-emerald-600 transition">
                            {v.title}
                          </h3>
                          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">{v.description}</p>

                          {/* Two Separate Text Badges for Signed Up and Needed */}
                          <div className="flex items-center gap-2 text-xs font-bold pt-1">
                            <span className="px-2.5 py-1 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-100">
                              Signed Up: {v.registered_count || 0}
                            </span>
                            <span className="px-2.5 py-1 rounded-xl bg-slate-100 text-slate-700 border border-slate-200">
                              Needed: {v.num_volunteers}
                            </span>
                          </div>

                          <div className="text-[11px] text-slate-400 font-medium">
                            Organized by: <strong className="text-emerald-700">{v.ngo_name || 'NGO'}</strong>
                          </div>
                        </div>
                      </div>

                      <div className="px-5 py-3 border-t border-slate-100 bg-slate-50 flex items-center justify-between text-xs font-bold text-emerald-600">
                        <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5" /> View Details & Sign Up</span>
                        <span className="text-[10px] text-slate-400 font-normal">{v.date}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          )}

          {/* TAB 4: My Created Posts */}
          {activeTab === 'myposts' && (
            myPosts.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-2xl border border-slate-200 p-8 space-y-4">
                <Layers className="w-10 h-10 text-slate-300 mx-auto" />
                <div>
                  <h3 className="font-bold text-slate-700">You haven't created any posts yet</h3>
                </div>
                <button
                  onClick={handleOpenCreateModal}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-500 text-white font-bold text-xs hover:bg-amber-600 transition shadow-sm"
                >
                  <Plus className="w-4 h-4" /> Create My First Post
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {myPosts.map((post) => {
                  const fallbackImg = `https://placehold.co/600x400/d97706/ffffff?text=${encodeURIComponent(post.title)}`;
                  const displayImg = post.image_url || fallbackImg;
                  return (
                    <div
                      key={post.id}
                      onClick={() => setViewingPost(post)}
                      className="group cursor-pointer rounded-2xl border border-amber-200 bg-amber-50/20 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
                    >
                      <div>
                        <div className="relative h-44 w-full overflow-hidden bg-slate-100">
                          <img
                            src={displayImg}
                            alt={post.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            onError={(e) => { e.target.src = fallbackImg; }}
                          />
                          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-bold bg-white/90 text-amber-900 shadow-sm backdrop-blur-md">
                            {post.category_name || 'My Post'}
                          </span>
                        </div>

                        <div className="p-5 space-y-3">
                          <h3 className="font-bold text-slate-900 text-base line-clamp-1">{post.title}</h3>
                          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">{post.description}</p>
                        </div>
                      </div>

                      <div className="p-4 border-t border-amber-200/60 flex items-center justify-between">
                        <span className="flex items-center gap-1 text-xs font-bold text-amber-700">
                          <Eye className="w-3.5 h-3.5" /> View Details
                        </span>
                        <div className="flex gap-2">
                          <button
                            onClick={(e) => handleOpenEditModal(e, post)}
                            className="p-1.5 rounded-lg bg-sky-100 text-sky-700 hover:bg-sky-200 transition"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={(e) => { e.stopPropagation(); setDeleteTargetId(post.id); }}
                            className="p-1.5 rounded-lg bg-rose-100 text-rose-700 hover:bg-rose-200 transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          )}

          {/* TAB 5: My Registrations */}
          {activeTab === 'myregs' && (
            <div className="space-y-6">
              {/* Event Registrations */}
              <div className="space-y-3">
                <h3 className="text-sm font-extrabold text-slate-800 flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-indigo-600" /> My Event Registrations
                </h3>
                {myRegistrations.length === 0 ? (
                  <div className="text-center py-8 bg-white rounded-2xl border border-slate-200">
                    <Building2 className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="text-sm font-bold text-slate-600">No event registrations yet</p>
                    <p className="text-xs text-slate-400 mt-1">Browse NGO Events and register to participate</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {myRegistrations.map((reg) => {
                      const fallbackImg = `https://placehold.co/600x400/4f46e5/ffffff?text=${encodeURIComponent(reg.post_title)}`;
                      return (
                        <div key={reg.registration_id} className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
                          <div className="h-32 w-full overflow-hidden bg-slate-100">
                            <img src={reg.image_url || fallbackImg} alt={reg.post_title}
                              className="w-full h-full object-cover"
                              onError={(e) => { e.target.src = fallbackImg; }}
                            />
                          </div>
                          <div className="p-4 space-y-2">
                            <h4 className="font-bold text-slate-900 text-sm line-clamp-1">{reg.post_title}</h4>
                            <div className="text-[11px] text-slate-500 space-y-0.5">
                              <p className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {reg.post_date}</p>
                              <p className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {reg.post_venue}</p>
                              {reg.ngo_name && <p className="flex items-center gap-1"><Building2 className="w-3 h-3 text-indigo-500" /> {reg.ngo_name}</p>}
                            </div>
                            <div className="pt-1">
                              <RegStatusBadge status={reg.status} />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Volunteer Signups */}
              <div className="space-y-3">
                <h3 className="text-sm font-extrabold text-slate-800 flex items-center gap-2">
                  <Users className="w-4 h-4 text-emerald-600" /> My Volunteer Signups
                </h3>
                {mySignups.length === 0 ? (
                  <div className="text-center py-8 bg-white rounded-2xl border border-slate-200">
                    <Users className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="text-sm font-bold text-slate-600">No volunteer signups yet</p>
                    <p className="text-xs text-slate-400 mt-1">Browse volunteer opportunities and sign up to help</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {mySignups.map((signup) => {
                      const fallbackImg = `https://placehold.co/600x400/059669/ffffff?text=${encodeURIComponent(signup.post_title)}`;
                      return (
                        <div key={signup.signup_id} className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
                          <div className="h-32 w-full overflow-hidden bg-slate-100">
                            <img src={signup.image_url || fallbackImg} alt={signup.post_title}
                              className="w-full h-full object-cover"
                              onError={(e) => { e.target.src = fallbackImg; }}
                            />
                          </div>
                          <div className="p-4 space-y-2">
                            <h4 className="font-bold text-slate-900 text-sm line-clamp-1">{signup.post_title}</h4>
                            <div className="text-[11px] text-slate-500 space-y-0.5">
                              <p className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {signup.post_date}</p>
                              <p className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {signup.post_location}</p>
                              {signup.ngo_name && <p className="flex items-center gap-1"><Building2 className="w-3 h-3 text-emerald-600" /> {signup.ngo_name}</p>}
                            </div>
                            <div className="pt-1">
                              <RegStatusBadge status={signup.status} />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          <Pagination page={page} pages={totalPages} onPageChange={setPage} />
        </div>
      )}

      {/* Modal for Creating/Editing Post */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingPost ? "Edit Community Post" : "Create Community Post"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Post Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Community Tree & Neighborhood Cleanup"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-sky-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
            <select
              required
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-sky-500 focus:outline-none"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Image URL (placehold.co URL supported)</label>
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="e.g. https://placehold.co/600x400/0284c7/ffffff?text=Community+Post"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-sky-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detailed description of your post..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-sky-500 focus:outline-none"
            />
          </div>

          <GeolocationPicker
            latitude={coords.latitude}
            longitude={coords.longitude}
            onChange={(newCoords) => setCoords(newCoords)}
          />

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl bg-sky-600 text-white font-bold text-xs hover:bg-sky-700 disabled:opacity-50 transition shadow-sm"
          >
            {submitting ? "Saving..." : editingPost ? "Update Post" : "Publish Post"}
          </button>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deleteTargetId}
        onClose={() => setDeleteTargetId(null)}
        onConfirm={handleDelete}
        title="Delete Post"
        message="Are you sure you want to delete this post?"
      />

      {/* Full Detail Modal */}
      <PostDetailModal
        isOpen={!!viewingPost}
        onClose={() => setViewingPost(null)}
        post={viewingPost}
        onPostUpdated={(updatedPost) => {
          setViewingPost(updatedPost);
          fetchTabData();
        }}
      />
    </div>
  );
};
