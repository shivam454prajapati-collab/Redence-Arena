import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { getDeveloperDashboard, deleteDeveloperGame } from '../api/developerApi.js';
import UploadGameModal from '../components/developer/UploadGameModal.jsx';
import useAuthStore from '../store/authStore.js';

export default function DeveloperDashboard() {
  const { user } = useAuthStore();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isUploadOpen, setIsUploadOpen] = useState(false);

  const fetchDashboard = async () => {
    setLoading(true);
    try {
      const res = await getDeveloperDashboard();
      if (res.success) {
        setData(res.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load developer portal data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleDelete = async (gameId, gameTitle) => {
    if (!window.confirm(`Are you sure you want to delete "${gameTitle}"? This will remove all files from Cloudflare R2.`)) return;

    try {
      await deleteDeveloperGame(gameId);
      fetchDashboard();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete game.');
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'active':
        return <span className="px-2.5 py-1 bg-green-500/10 text-green-400 border border-green-500/20 text-xs font-semibold rounded-lg">Published</span>;
      case 'pending':
        return <span className="px-2.5 py-1 bg-yellow-500/10 text-yellow-400 border border-yellow-500/20 text-xs font-semibold rounded-lg">Pending Review</span>;
      case 'rejected':
        return <span className="px-2.5 py-1 bg-red-500/10 text-red-400 border border-red-500/20 text-xs font-semibold rounded-lg">Rejected</span>;
      case 'disabled':
        return <span className="px-2.5 py-1 bg-gray-500/10 text-gray-400 border border-gray-500/20 text-xs font-semibold rounded-lg">Disabled</span>;
      default:
        return <span className="px-2.5 py-1 bg-gray-500/10 text-gray-400 text-xs rounded-lg">{status}</span>;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-game-dark flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500" />
      </div>
    );
  }

  const { summary = {}, games = [] } = data || {};

  return (
    <div className="min-h-screen bg-game-dark pt-20 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto font-inter">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
              🛠️ Developer Portal
            </h1>
            <span className="px-3 py-1 bg-primary-600/20 border border-primary-500/30 text-primary-400 text-xs font-semibold rounded-full">
              {user?.developerProfile?.studioName || user?.developerProfile?.displayName || 'Verified Developer'}
            </span>
          </div>
          <p className="text-gray-400 text-sm mt-1">
            Manage your HTML5/WebGL builds, view analytics, and publish assets to Cloudflare R2 CDN.
          </p>
        </div>

        <button
          onClick={() => setIsUploadOpen(true)}
          className="px-5 py-2.5 bg-primary-600 hover:bg-primary-500 text-white font-semibold text-sm rounded-xl shadow-glow transition-all flex items-center gap-2 self-start md:self-auto"
        >
          <span>➕ Upload New Game</span>
        </button>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-xl">
          {error}
        </div>
      )}

      {/* Analytics Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
        <div className="bg-game-surface border border-game-border p-4 rounded-2xl">
          <p className="text-xs text-gray-400 uppercase font-semibold">Total Plays</p>
          <p className="text-2xl font-extrabold text-white mt-1">{(summary.totalPlays || 0).toLocaleString()}</p>
        </div>
        <div className="bg-game-surface border border-game-border p-4 rounded-2xl">
          <p className="text-xs text-gray-400 uppercase font-semibold">Favorites</p>
          <p className="text-2xl font-extrabold text-yellow-400 mt-1">{summary.totalFavorites || 0}</p>
        </div>
        <div className="bg-game-surface border border-game-border p-4 rounded-2xl">
          <p className="text-xs text-gray-400 uppercase font-semibold">Published</p>
          <p className="text-2xl font-extrabold text-green-400 mt-1">{summary.publishedGames || 0}</p>
        </div>
        <div className="bg-game-surface border border-game-border p-4 rounded-2xl">
          <p className="text-xs text-gray-400 uppercase font-semibold">Pending Review</p>
          <p className="text-2xl font-extrabold text-yellow-500 mt-1">{summary.pendingGames || 0}</p>
        </div>
        <div className="bg-game-surface border border-game-border p-4 rounded-2xl">
          <p className="text-xs text-gray-400 uppercase font-semibold">Total Submissions</p>
          <p className="text-2xl font-extrabold text-primary-400 mt-1">{summary.totalGames || 0}</p>
        </div>
      </div>

      {/* Games List */}
      <div className="bg-game-surface border border-game-border rounded-2xl overflow-hidden shadow-xl">
        <div className="p-4 sm:p-6 border-b border-game-border flex items-center justify-between">
          <h2 className="text-lg font-bold text-white">Your Games & Builds</h2>
          <span className="text-xs text-gray-400">{games.length} total games</span>
        </div>

        {games.length === 0 ? (
          <div className="p-12 text-center text-gray-400">
            <p className="text-4xl mb-3">🎮</p>
            <p className="text-base font-semibold text-white">No games uploaded yet</p>
            <p className="text-xs text-gray-500 mt-1 mb-6">
              Upload your first HTML5 or WebGL ZIP build to publish it on Redence Arena.
            </p>
            <button
              onClick={() => setIsUploadOpen(true)}
              className="px-4 py-2 bg-primary-600 text-white text-xs font-semibold rounded-xl hover:bg-primary-500"
            >
              Upload Game Build
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-300">
              <thead className="bg-game-card text-xs uppercase text-gray-400 border-b border-game-border">
                <tr>
                  <th className="py-3.5 px-4 font-semibold">Game</th>
                  <th className="py-3.5 px-4 font-semibold">Category</th>
                  <th className="py-3.5 px-4 font-semibold">Version</th>
                  <th className="py-3.5 px-4 font-semibold">Plays</th>
                  <th className="py-3.5 px-4 font-semibold">Status</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-game-border">
                {games.map((g) => (
                  <tr key={g._id} className="hover:bg-game-card/50 transition-colors">
                    <td className="py-3.5 px-4 font-medium text-white flex items-center gap-3">
                      <img
                        src={g.thumbnail || g.thumbnailUrl || 'https://placehold.co/100x60/18181B/DC2626?text=GAME'}
                        alt={g.title}
                        className="w-12 h-8 object-cover rounded-lg bg-black"
                      />
                      <div>
                        <p className="font-semibold text-white text-sm">{g.title}</p>
                        {g.rejectionReason && (
                          <p className="text-[11px] text-red-400 mt-0.5">Reason: {g.rejectionReason}</p>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-gray-400">{g.category}</td>
                    <td className="py-3.5 px-4 font-mono text-xs">{g.version || '1.0.0'}</td>
                    <td className="py-3.5 px-4 font-medium text-white">{(g.plays || 0).toLocaleString()}</td>
                    <td className="py-3.5 px-4">{getStatusBadge(g.status)}</td>
                    <td className="py-3.5 px-4 text-right space-x-2">
                      <button
                        onClick={() => handleDelete(g._id, g.title)}
                        className="px-3 py-1 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded-lg text-xs font-medium transition-colors"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Upload Modal */}
      <UploadGameModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onSuccess={() => {
          fetchDashboard();
        }}
      />
    </div>
  );
}
