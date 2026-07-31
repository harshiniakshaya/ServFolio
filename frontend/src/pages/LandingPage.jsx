import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { PostDetailModal } from '../components/PostDetailModal';
import { User, Building2, ArrowRight, Sparkles, MapPin, Database, ShieldCheck, Calendar, Users, Eye } from 'lucide-react';

export const LandingPage = () => {
  const [recentCommunity, setRecentCommunity] = useState([]);
  const [recentEvents, setRecentEvents] = useState([]);
  const [selectedPost, setSelectedPost] = useState(null);

  useEffect(() => {
    fetchRecentPosts();
  }, []);

  const fetchRecentPosts = async () => {
    try {
      const [commRes, evtRes] = await Promise.all([
        api.get('/posts/community?size=3'),
        api.get('/posts/events?size=3')
      ]);
      setRecentCommunity(commRes.data?.items || []);
      setRecentEvents(evtRes.data?.items || []);
    } catch (err) {
      console.error('Error fetching home posts:', err);
    }
  };

  return (
    <div className="space-y-16 py-8">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-sky-950 to-indigo-950 text-white p-8 sm:p-12 lg:p-16 shadow-2xl">
        <div className="relative z-10 max-w-3xl space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-sky-500/10 px-4 py-1.5 text-xs font-semibold text-sky-300 border border-sky-500/20 backdrop-blur-md">
            <Sparkles className="w-4 h-4 text-sky-400" /> ServFolio Platform
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-none">
            Empowering Communities & <span className="bg-gradient-to-r from-sky-400 to-indigo-300 bg-clip-text text-transparent">NGO Services</span>
          </h1>
          <p className="text-slate-300 text-base sm:text-lg max-w-2xl font-normal leading-relaxed">
            Connecting citizens and non-profit organizations seamlessly for social welfare, voluntary drives, and community development.
          </p>
          <div className="flex flex-wrap gap-4 pt-4">
            <Link
              to="/user"
              className="flex items-center gap-2 rounded-xl bg-sky-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-sky-500/25 hover:bg-sky-400 transition"
            >
              <User className="w-4 h-4" /> User Portal <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/ngo"
              className="flex items-center gap-2 rounded-xl bg-white/10 px-6 py-3 text-sm font-bold text-white border border-white/10 hover:bg-white/20 transition backdrop-blur-md"
            >
              <Building2 className="w-4 h-4" /> NGO Portal
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Community & NGO Posts Section */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Featured Initiatives & Events</h2>
            <p className="text-slate-500 text-xs sm:text-sm mt-1">Click on any post card to view full details and location coordinates.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {recentCommunity.concat(recentEvents).slice(0, 6).map((post) => {
            const fallbackImage = `https://placehold.co/600x400/0284c7/ffffff?text=${encodeURIComponent(post.title)}`;
            const displayImg = post.image_url || fallbackImage;

            return (
              <div
                key={post.id}
                onClick={() => setSelectedPost(post)}
                className="group cursor-pointer rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-48 w-full overflow-hidden bg-slate-100">
                    <img
                      src={displayImg}
                      alt={post.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      onError={(e) => { e.target.src = fallbackImage; }}
                    />
                    <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-[10px] font-bold bg-white/90 text-slate-800 backdrop-blur-md shadow-sm">
                      {post.category_name || (post.ngo_id ? 'NGO Event' : 'Community')}
                    </span>
                  </div>

                  <div className="p-5 space-y-3">
                    <h3 className="font-bold text-slate-900 text-base line-clamp-1 group-hover:text-sky-600 transition">
                      {post.title}
                    </h3>
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {post.description}
                    </p>

                    <div className="text-[11px] text-slate-400 font-medium">
                      {post.user_name ? (
                        <span>Posted by: <strong className="text-slate-700">{post.user_name}</strong></span>
                      ) : (
                        <span>Organized by: <strong className="text-indigo-700">{post.ngo_name}</strong></span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="px-5 py-3 border-t border-slate-100 bg-slate-50 flex items-center justify-between text-xs font-bold text-sky-600 group-hover:text-sky-700">
                  <span className="flex items-center gap-1">
                    <Eye className="w-4 h-4" /> View Details
                  </span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Portal Selection Cards */}
      <section className="space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Choose Your Portal</h2>
          <p className="text-slate-500 text-sm">Select a portal to access community features or NGO services.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {/* User Portal Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm hover:shadow-md transition flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-sky-100 text-sky-600 flex items-center justify-center font-bold">
                <User className="w-7 h-7" />
              </div>
              <h3 className="text-2xl font-bold text-slate-900">User Portal</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Create and manage community posts (food donations, blood camps, educational workshops) with placeholder images & browser coordinates.
              </p>
            </div>
            <Link
              to="/user"
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-sky-50 py-3 text-xs font-bold text-sky-700 hover:bg-sky-100 transition"
            >
              Enter User Portal <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* NGO Portal Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm hover:shadow-md transition flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold">
                <Building2 className="w-7 h-7" />
              </div>
              <h3 className="text-2xl font-bold text-slate-900">NGO Portal</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Submit NGO registration applications for verification, post social events, and recruit volunteer teams for local initiatives.
              </p>
            </div>
            <Link
              to="/ngo"
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-indigo-50 py-3 text-xs font-bold text-indigo-700 hover:bg-indigo-100 transition"
            >
              Enter NGO Portal <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Post Detail Modal */}
      <PostDetailModal
        isOpen={!!selectedPost}
        onClose={() => setSelectedPost(null)}
        post={selectedPost}
      />
    </div>
  );
};
