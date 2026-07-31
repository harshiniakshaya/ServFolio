import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import toast from 'react-hot-toast';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { Modal } from '../../components/Modal';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { Pagination } from '../../components/Pagination';
import { GeolocationPicker } from '../../components/GeolocationPicker';
import { PostDetailModal } from '../../components/PostDetailModal';
import { Plus, Search, Edit2, Trash2, MapPin, Calendar, Eye } from 'lucide-react';

export const CommunityPostsPage = () => {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters & Pagination
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [sort, setSort] = useState('desc');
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
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchPosts();
  }, [page, search, selectedCategory, sort]);

  const fetchCategories = async () => {
    try {
      const res = await api.get('/posts/categories');
      setCategories(res.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const params = {
        page,
        size: 6,
        sort,
        ...(search && { search }),
        ...(selectedCategory && { category_id: selectedCategory }),
      };
      const res = await api.get('/posts/community', { params });
      setPosts(res.data.items || []);
      setTotalPages(res.data.pages || 1);
    } catch (err) {
      toast.error(err.message || 'Failed to fetch community posts');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreateModal = () => {
    setEditingPost(null);
    setTitle('');
    setDescription('');
    setCategoryId(categories[0]?.id || '');
    setImageUrl('https://placehold.co/600x400/0284c7/ffffff?text=Community+Post');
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
      const payload = {
        user_id: user.id,
        user_name: user.email.split('@')[0],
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
      fetchPosts();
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
      fetchPosts();
    } catch (err) {
      toast.error(err.message || 'Failed to delete post');
    }
  };

  return (
    <div className="space-y-6 py-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Community Information Posts</h1>
          <p className="text-xs text-slate-500">Explore community initiatives or publish your own updates</p>
        </div>
        <button
          onClick={handleOpenCreateModal}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-sky-600 text-white font-bold text-xs hover:bg-sky-700 shadow-sm transition"
        >
          <Plus className="w-4 h-4" /> Create New Post
        </button>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search posts..."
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

        <div>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="w-full py-2 px-3 rounded-xl border border-slate-200 text-xs focus:border-sky-500 focus:outline-none text-slate-700"
          >
            <option value="desc">Newest First</option>
            <option value="asc">Oldest First</option>
          </select>
        </div>
      </div>

      {/* Posts Grid */}
      {loading ? (
        <LoadingSpinner label="Fetching community posts..." />
      ) : posts.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl border border-slate-200 p-8">
          <h3 className="font-bold text-slate-700">No community posts found</h3>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post) => {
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
                  {user?.id === post.user_id && (
                    <div className="flex gap-2">
                      <button
                        onClick={(e) => handleOpenEditModal(e, post)}
                        className="p-1 rounded text-slate-600 hover:text-sky-600"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); setDeleteTargetId(post.id); }}
                        className="p-1 rounded text-slate-600 hover:text-rose-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Pagination page={page} pages={totalPages} onPageChange={setPage} />

      {/* Modal */}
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
            <label className="block text-xs font-semibold text-slate-700 mb-1">Image URL (placehold.co supported)</label>
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="e.g. https://placehold.co/600x400/0284c7/ffffff?text=Tree+Planting"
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

      <ConfirmDialog
        isOpen={!!deleteTargetId}
        onClose={() => setDeleteTargetId(null)}
        onConfirm={handleDelete}
        title="Delete Post"
        message="Are you sure you want to delete this community post?"
      />

      <PostDetailModal
        isOpen={!!viewingPost}
        onClose={() => setViewingPost(null)}
        post={viewingPost}
      />
    </div>
  );
};
