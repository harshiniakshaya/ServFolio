import React, { useState, useEffect } from 'react';
import { Modal } from './Modal';
import { ConfirmDialog } from './ConfirmDialog';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import {
  Calendar, MapPin, Users, User, Building2, ExternalLink,
  CheckCircle, UserCheck, XCircle, Clock, Loader2
} from 'lucide-react';

// Status badge component for clear visual feedback
const StatusBadge = ({ status }) => {
  if (status === 'APPROVED') {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-100 border border-emerald-300 text-emerald-800 text-xs font-bold">
        <CheckCircle className="w-3.5 h-3.5 text-emerald-600" /> Approved by NGO
      </span>
    );
  }
  if (status === 'REJECTED') {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-100 border border-rose-300 text-rose-800 text-xs font-bold">
        <XCircle className="w-3.5 h-3.5 text-rose-500" /> Not Selected
      </span>
    );
  }
  if (status === 'PENDING') {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-100 border border-amber-300 text-amber-800 text-xs font-bold">
        <Clock className="w-3.5 h-3.5 text-amber-600 animate-pulse" /> Pending Confirmation
      </span>
    );
  }
  return null;
};

export const PostDetailModal = ({ isOpen, onClose, post, onPostUpdated }) => {
  if (!post) return null;

  const { user } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [loadingStatus, setLoadingStatus] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);

  // Registration state from DB
  const [regStatus, setRegStatus] = useState(null); // null = not registered

  const fallbackImage = `https://placehold.co/600x400/0284c7/ffffff?text=${encodeURIComponent(post.title || 'ServFolio Post')}`;
  const displayImage = post.image_url || fallbackImage;

  const isEvent = post.venue !== undefined || post.max_participants !== undefined;
  const isVolunteer = post.num_volunteers !== undefined;

  // Fetch user's current registration status from DB whenever modal opens
  useEffect(() => {
    if (isOpen && user?.id && post?.id) {
      fetchRegistrationStatus();
    }
    if (!isOpen) {
      setRegStatus(null);
    }
  }, [isOpen, user?.id, post?.id]);

  const fetchRegistrationStatus = async () => {
    setLoadingStatus(true);
    try {
      if (isEvent) {
        const res = await api.get(`/posts/events/${post.id}/registration-status`, { params: { user_id: user.id } });
        setRegStatus(res.data ? res.data.status : null);
      } else if (isVolunteer) {
        const res = await api.get(`/posts/volunteers/${post.id}/signup-status`, { params: { user_id: user.id } });
        setRegStatus(res.data ? res.data.status : null);
      }
    } catch (err) {
      console.error('Failed to fetch registration status', err);
      setRegStatus(null);
    } finally {
      setLoadingStatus(false);
    }
  };

  const handleRegisterClick = () => {
    if (!user) {
      toast.error('Please log in to register or participate');
      return;
    }
    if (regStatus !== null) {
      // Already registered (PENDING / APPROVED / REJECTED) → offer withdrawal
      setShowCancelConfirm(true);
    } else {
      performRegistration();
    }
  };

  const performRegistration = async () => {
    setSubmitting(true);
    try {
      const payload = {
        user_id: user.id,
        user_name: user.username || user.email?.split('@')[0],
        user_email: user.email
      };
      if (isEvent) {
        await api.post(`/posts/events/${post.id}/register`, payload);
        toast.success('Registration submitted — awaiting NGO confirmation!');
      } else if (isVolunteer) {
        await api.post(`/posts/volunteers/${post.id}/signup`, payload);
        toast.success('Signup submitted — awaiting NGO confirmation!');
      }
      await fetchRegistrationStatus();
    } catch (err) {
      if (err.response?.status === 409) {
        toast.error('You have already registered for this');
        await fetchRegistrationStatus();
      } else {
        toast.error(err.message || 'Action failed');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmWithdrawal = async () => {
    setShowCancelConfirm(false);
    setSubmitting(true);
    try {
      if (isEvent) {
        await api.delete(`/posts/events/${post.id}/unregister`, { params: { user_id: user.id } });
        toast.success('Registration cancelled successfully');
      } else if (isVolunteer) {
        await api.delete(`/posts/volunteers/${post.id}/withdraw`, { params: { user_id: user.id } });
        toast.success('Volunteer signup withdrawn');
      }
      setRegStatus(null);
      if (onPostUpdated) {
        const postRes = await api.get(isEvent ? `/posts/events/${post.id}` : `/posts/volunteers/${post.id}`);
        onPostUpdated(postRes.data);
      }
    } catch (err) {
      toast.error(err.message || 'Failed to cancel');
    } finally {
      setSubmitting(false);
    }
  };

  // Determine action button text/state
  const renderActionButton = () => {
    if (loadingStatus) {
      return (
        <button disabled className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-slate-200 text-slate-500 font-bold text-xs cursor-not-allowed">
          <Loader2 className="w-4 h-4 animate-spin" /> Checking status...
        </button>
      );
    }

    const colorBase = isEvent ? 'indigo' : 'emerald';
    const regLabel = isEvent ? 'Register for Event' : 'Sign Up as Volunteer';
    const regIcon = isEvent ? CheckCircle : UserCheck;
    const RegIcon = regIcon;

    if (regStatus === 'PENDING') {
      return (
        <div className="space-y-2">
          <div className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-amber-100 border-2 border-amber-300 text-amber-800 font-bold text-xs">
            <Clock className="w-4 h-4 animate-pulse text-amber-600" />
            Pending NGO Confirmation
          </div>
          <button onClick={() => setShowCancelConfirm(true)} className="w-full text-[11px] text-slate-400 hover:text-rose-500 transition text-center font-medium">
            Cancel my registration
          </button>
        </div>
      );
    }

    if (regStatus === 'APPROVED') {
      return (
        <div className="space-y-2">
          <div className={`w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-emerald-600 text-white font-bold text-xs shadow-md`}>
            <CheckCircle className="w-4 h-4" /> Approved ✓ — You're In!
          </div>
          <button onClick={() => setShowCancelConfirm(true)} className="w-full text-[11px] text-slate-400 hover:text-rose-500 transition text-center font-medium">
            Cancel my registration
          </button>
        </div>
      );
    }

    if (regStatus === 'REJECTED') {
      return (
        <div className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-rose-100 border border-rose-300 text-rose-700 font-bold text-xs">
          <XCircle className="w-4 h-4 text-rose-500" /> Not Selected for this drive
        </div>
      );
    }

    // Not registered
    return (
      <button
        onClick={handleRegisterClick}
        disabled={submitting}
        className={`w-full flex items-center justify-center gap-2 py-3 rounded-2xl font-bold text-xs shadow-md text-white transition ${
          colorBase === 'indigo' ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-emerald-600 hover:bg-emerald-700'
        } disabled:opacity-50`}
      >
        {submitting ? (
          <><Loader2 className="w-4 h-4 animate-spin" /> Submitting...</>
        ) : (
          <><RegIcon className="w-4 h-4" /> {regLabel}</>
        )}
      </button>
    );
  };

  return (
    <>
      <Modal isOpen={isOpen} onClose={onClose} title={post.title || "Post Details"}>
        <div className="space-y-5">
          {/* Header Image */}
          <div className="relative w-full h-56 rounded-2xl overflow-hidden bg-slate-100 border border-slate-200">
            <img
              src={displayImage}
              alt={post.title}
              className="w-full h-full object-cover"
              onError={(e) => { e.target.src = fallbackImage; }}
            />
            <div className="absolute top-3 left-3 flex gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-white/90 text-slate-800 shadow-md backdrop-blur-md border border-white/40">
                {post.category_name || (isEvent ? 'NGO Event' : isVolunteer ? 'Volunteer Opportunity' : 'Community Post')}
              </span>
            </div>
          </div>

          {/* Title & Author */}
          <div className="space-y-1">
            <h2 className="text-xl font-black text-slate-900 leading-snug">{post.title}</h2>
            <div className="flex items-center gap-2 text-xs text-slate-500 font-medium flex-wrap">
              {post.user_name && (
                <span className="flex items-center gap-1">
                  <User className="w-3.5 h-3.5 text-sky-600" /> Posted by <strong className="text-slate-700">{post.user_name}</strong>
                </span>
              )}
              {post.ngo_name && (
                <span className="flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5 text-indigo-600" /> Organized by <strong className="text-indigo-700">{post.ngo_name}</strong>
                </span>
              )}
              <span className="text-slate-300">•</span>
              <span>{new Date(post.created_at || Date.now()).toLocaleDateString()}</span>
            </div>
          </div>

          {/* Description */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-xs text-slate-700 leading-relaxed">
            <h4 className="font-bold text-slate-900 mb-1">Description</h4>
            <p className="whitespace-pre-line">{post.description}</p>
          </div>

          {/* Volunteer Metrics + Action */}
          {isVolunteer && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200">
                  <span className="block text-[10px] text-emerald-600 font-bold uppercase tracking-wider">Signed Up</span>
                  <span className="text-lg font-black text-emerald-700">{post.registered_count || 0}</span>
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-100 border border-slate-200">
                  <span className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider">Needed</span>
                  <span className="text-lg font-black text-slate-800">{post.num_volunteers}</span>
                </div>
              </div>
              {user && renderActionButton()}
            </div>
          )}

          {/* Event Metrics + Action */}
          {isEvent && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-2xl bg-indigo-50 border border-indigo-200">
                  <span className="block text-[10px] text-indigo-600 font-bold uppercase tracking-wider">Registered</span>
                  <span className="text-lg font-black text-indigo-700">{post.registered_count || 0}</span>
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-100 border border-slate-200">
                  <span className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider">Max Capacity</span>
                  <span className="text-lg font-black text-slate-800">{post.max_participants ? post.max_participants : "Unlimited"}</span>
                </div>
              </div>
              {user && renderActionButton()}
            </div>
          )}

          {/* Date / Venue Metadata */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {post.date && (
              <div className="flex items-center gap-2.5 p-3 rounded-xl bg-sky-50/50 border border-sky-100 text-sky-900">
                <Calendar className="w-4 h-4 text-sky-600 flex-shrink-0" />
                <div>
                  <span className="block text-[10px] text-sky-500 font-bold uppercase tracking-wider">Date & Time</span>
                  <span className="font-bold">{post.date} {post.time ? `at ${post.time}` : ''}</span>
                </div>
              </div>
            )}
            {(post.venue || post.location) && (
              <div className="flex items-center gap-2.5 p-3 rounded-xl bg-rose-50/50 border border-rose-100 text-rose-900">
                <MapPin className="w-4 h-4 text-rose-600 flex-shrink-0" />
                <div>
                  <span className="block text-[10px] text-rose-500 font-bold uppercase tracking-wider">Venue / Location</span>
                  <span className="font-bold truncate">{post.venue || post.location}</span>
                </div>
              </div>
            )}
          </div>

          {/* Skills Required */}
          {post.skills_required && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs">
              <span className="font-bold block text-[10px] text-amber-700 uppercase tracking-wider mb-0.5">Skills Required</span>
              <span>{post.skills_required}</span>
            </div>
          )}

          {/* Map Link */}
          {post.latitude && post.longitude && (
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-100 border border-slate-200 text-xs text-slate-700">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-rose-500" />
                <span>Coordinates: <strong className="font-mono">{post.latitude}, {post.longitude}</strong></span>
              </div>
              <a
                href={`https://maps.google.com/?q=${post.latitude},${post.longitude}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-600 hover:text-sky-700"
              >
                Open Maps <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          )}
        </div>
      </Modal>

      {/* Withdrawal Confirmation */}
      <ConfirmDialog
        isOpen={showCancelConfirm}
        onClose={() => setShowCancelConfirm(false)}
        onConfirm={handleConfirmWithdrawal}
        title={isEvent ? "Cancel Event Registration" : "Withdraw Volunteer Signup"}
        message={
          regStatus === 'APPROVED'
            ? (isEvent
                ? "You are currently approved for this event. Are you sure you want to cancel your registration?"
                : "You are currently approved for this volunteer drive. Are you sure you want to withdraw?")
            : (isEvent
                ? "Are you sure you want to cancel your pending registration for this event?"
                : "Are you sure you want to withdraw your pending signup for this volunteer drive?")
        }
      />
    </>
  );
};
