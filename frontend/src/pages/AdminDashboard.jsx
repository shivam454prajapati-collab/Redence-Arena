import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import * as adminApi from '../api/adminApi.js';
import Input from '../components/ui/Input.jsx';
import Button from '../components/ui/Button.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import Pagination from '../components/ui/Pagination.jsx';

const TABS = ['Games', 'Pending Submissions', 'Developer Apps', 'Users', 'Stats'];

export default function AdminDashboard() {
  const [tab, setTab] = useState('Games');
  const [page, setPage] = useState(1);
  const [editingGame, setEditingGame] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const queryClient = useQueryClient();

  const { data: stats } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: () => adminApi.adminGetStats().then((r) => r.data.data),
  });

  const { data: gamesData, isLoading: gamesLoading } = useQuery({
    queryKey: ['admin-games', page],
    queryFn: () => adminApi.adminGetGames({ page, limit: 15 }).then((r) => r.data.data),
    enabled: tab === 'Games',
  });

  const { data: pendingGames, isLoading: pendingGamesLoading } = useQuery({
    queryKey: ['admin-pending-games'],
    queryFn: () => adminApi.adminGetPendingGames().then((r) => r.data.data),
    enabled: tab === 'Pending Submissions',
  });

  const { data: pendingDevs, isLoading: pendingDevsLoading } = useQuery({
    queryKey: ['admin-pending-devs'],
    queryFn: () => adminApi.adminGetPendingDevelopers().then((r) => r.data.data),
    enabled: tab === 'Developer Apps',
  });

  const { data: usersData, isLoading: usersLoading } = useQuery({
    queryKey: ['admin-users', page],
    queryFn: () => adminApi.adminGetUsers({ page, limit: 15 }).then((r) => r.data.data),
    enabled: tab === 'Users',
  });

  const deleteMutation = useMutation({
    mutationFn: adminApi.adminDeleteGame,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-games'] }),
  });

  const handleApproveGame = async (id) => {
    try {
      await adminApi.adminApproveGame(id);
      queryClient.invalidateQueries({ queryKey: ['admin-pending-games'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to approve game.');
    }
  };

  const handleRejectGame = async (id) => {
    const reason = prompt('Enter rejection reason for developer:');
    if (reason === null) return;
    try {
      await adminApi.adminRejectGame(id, reason);
      queryClient.invalidateQueries({ queryKey: ['admin-pending-games'] });
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to reject game.');
    }
  };

  const handleApproveDev = async (id) => {
    try {
      await adminApi.adminApproveDeveloper(id);
      queryClient.invalidateQueries({ queryKey: ['admin-pending-devs'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to approve developer.');
    }
  };

  const handleRejectDev = async (id) => {
    const reason = prompt('Enter rejection reason:');
    if (reason === null) return;
    try {
      await adminApi.adminRejectDeveloper(id, reason);
      queryClient.invalidateQueries({ queryKey: ['admin-pending-devs'] });
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to reject developer.');
    }
  };

  const handleDelete = (id) => {
    if (window.confirm('Delete this game?')) deleteMutation.mutate(id);
  };

  return (
    <div className="page-enter max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-white font-orbitron mb-1">
          Admin <span className="text-gradient">Dashboard</span>
        </h1>
        <p className="text-gray-500 font-inter text-sm">Manage games, developer applications, and platform metadata</p>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 mb-8">
          <div className="bg-game-card border border-game-border rounded-2xl p-4 text-center">
            <div className="text-2xl mb-1">👥</div>
            <div className="text-2xl font-black text-white font-orbitron">{stats.totalUsers?.toLocaleString()}</div>
            <div className="text-gray-500 text-xs font-inter uppercase tracking-wider mt-1">Users</div>
          </div>
          <div className="bg-game-card border border-game-border rounded-2xl p-4 text-center">
            <div className="text-2xl mb-1">🎮</div>
            <div className="text-2xl font-black text-white font-orbitron">{stats.totalGames?.toLocaleString()}</div>
            <div className="text-gray-500 text-xs font-inter uppercase tracking-wider mt-1">Games</div>
          </div>
          <div className="bg-game-card border border-game-border rounded-2xl p-4 text-center">
            <div className="text-2xl mb-1">⏳</div>
            <div className="text-2xl font-black text-yellow-400 font-orbitron">{stats.pendingGames || 0}</div>
            <div className="text-gray-500 text-xs font-inter uppercase tracking-wider mt-1">Pending Games</div>
          </div>
          <div className="bg-game-card border border-game-border rounded-2xl p-4 text-center">
            <div className="text-2xl mb-1">🚀</div>
            <div className="text-2xl font-black text-primary-400 font-orbitron">{stats.pendingDevelopers || 0}</div>
            <div className="text-gray-500 text-xs font-inter uppercase tracking-wider mt-1">Pending Devs</div>
          </div>
          <div className="bg-game-card border border-game-border rounded-2xl p-4 text-center">
            <div className="text-2xl mb-1">🕹️</div>
            <div className="text-2xl font-black text-white font-orbitron">{stats.totalSessions?.toLocaleString()}</div>
            <div className="text-gray-500 text-xs font-inter uppercase tracking-wider mt-1">Sessions</div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => { setTab(t); setPage(1); }}
            className={`px-4 py-2 rounded-xl text-sm font-medium font-inter transition-all relative ${
              tab === t ? 'bg-primary-600 text-white' : 'bg-game-card border border-game-border text-gray-400 hover:text-white'
            }`}
          >
            {t}
            {t === 'Pending Submissions' && stats?.pendingGames > 0 && (
              <span className="ml-2 px-1.5 py-0.5 bg-yellow-500 text-black text-[10px] font-bold rounded-full">
                {stats.pendingGames}
              </span>
            )}
            {t === 'Developer Apps' && stats?.pendingDevelopers > 0 && (
              <span className="ml-2 px-1.5 py-0.5 bg-primary-400 text-black text-[10px] font-bold rounded-full">
                {stats.pendingDevelopers}
              </span>
            )}
          </button>
        ))}
        {tab === 'Games' && (
          <button
            onClick={() => { setEditingGame(null); setShowForm(true); }}
            className="ml-auto btn-primary text-sm py-2 px-4"
          >
            + Add Game
          </button>
        )}
      </div>

      {/* Game Form */}
      {showForm && tab === 'Games' && (
        <GameForm
          game={editingGame}
          onClose={() => { setShowForm(false); setEditingGame(null); }}
          onSuccess={() => {
            setShowForm(false);
            setEditingGame(null);
            queryClient.invalidateQueries({ queryKey: ['admin-games'] });
          }}
        />
      )}

      {/* Games Table */}
      {tab === 'Games' && (
        <div className="bg-game-card border border-game-border rounded-2xl overflow-hidden">
          {gamesLoading ? (
            <div className="flex justify-center py-12"><Spinner size="lg" /></div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="border-b border-game-border bg-game-surface">
                    <tr>
                      {['Game', 'Category', 'Developer', 'Source', 'Status', 'Actions'].map((h) => (
                        <th key={h} className="text-xs font-semibold text-gray-400 font-inter uppercase tracking-wider px-4 py-3">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-game-border">
                    {gamesData?.games?.map((game) => (
                      <tr key={game._id} className="hover:bg-game-surface transition-colors">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <img src={game.thumbnail || 'https://placehold.co/40x30/18181B/DC2626?text=G'} alt={game.title}
                              className="w-12 h-9 object-cover rounded-lg flex-shrink-0" />
                            <span className="text-white text-sm font-inter font-medium truncate max-w-[180px]">{game.title}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-gray-400 text-sm font-inter">{game.category}</td>
                        <td className="px-4 py-3 text-gray-400 text-sm font-inter">{game.developer || 'Unknown'}</td>
                        <td className="px-4 py-3 text-xs text-gray-400 font-inter">{game.provider === 'external' ? 'External Provider' : 'Cloudflare R2'}</td>
                        <td className="px-4 py-3">
                          <span className={`text-xs px-2 py-1 rounded-full font-inter ${
                            game.status === 'active' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-gray-500/20 text-gray-400'
                          }`}>
                            {game.status}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex gap-2">
                            <button
                              onClick={() => { setEditingGame(game); setShowForm(true); }}
                              className="text-xs bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 px-3 py-1.5 rounded-lg font-inter transition-all"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDelete(game._id)}
                              className="text-xs bg-red-500/20 text-red-400 hover:bg-red-500/30 px-3 py-1.5 rounded-lg font-inter transition-all"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {gamesData?.pages > 1 && (
                <div className="p-4 border-t border-game-border">
                  <Pagination page={page} pages={gamesData.pages} onPageChange={setPage} />
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Pending Game Submissions Tab */}
      {tab === 'Pending Submissions' && (
        <div className="bg-game-card border border-game-border rounded-2xl overflow-hidden">
          {pendingGamesLoading ? (
            <div className="flex justify-center py-12"><Spinner size="lg" /></div>
          ) : pendingGames?.length === 0 ? (
            <div className="p-12 text-center text-gray-400">
              <p className="text-3xl mb-2">✅</p>
              <p className="text-base font-semibold text-white">No pending game submissions</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="border-b border-game-border bg-game-surface">
                  <tr>
                    <th className="px-4 py-3 text-xs font-semibold text-gray-400 uppercase">Game</th>
                    <th className="px-4 py-3 text-xs font-semibold text-gray-400 uppercase">Developer</th>
                    <th className="px-4 py-3 text-xs font-semibold text-gray-400 uppercase">Category</th>
                    <th className="px-4 py-3 text-xs font-semibold text-gray-400 uppercase">Entry URL</th>
                    <th className="px-4 py-3 text-xs font-semibold text-gray-400 uppercase text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-game-border">
                  {pendingGames?.map((game) => (
                    <tr key={game._id} className="hover:bg-game-surface transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <img src={game.thumbnail || game.thumbnailUrl || 'https://placehold.co/40x30/18181B/DC2626?text=G'} alt={game.title} className="w-12 h-9 object-cover rounded-lg" />
                          <div>
                            <span className="text-white text-sm font-semibold block">{game.title}</span>
                            <span className="text-xs text-gray-500 font-mono">v{game.version || '1.0.0'}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-300 text-sm">{game.developerName || game.developer}</td>
                      <td className="px-4 py-3 text-gray-400 text-sm">{game.category}</td>
                      <td className="px-4 py-3 text-xs text-blue-400 truncate max-w-[200px]">
                        <a href={game.gameUrl || game.gameEntryFile} target="_blank" rel="noreferrer" className="hover:underline">
                          🔗 Launch Preview
                        </a>
                      </td>
                      <td className="px-4 py-3 text-right space-x-2">
                        <button
                          onClick={() => handleApproveGame(game._id)}
                          className="px-3 py-1 bg-green-500/20 text-green-400 hover:bg-green-500/30 rounded-lg text-xs font-semibold"
                        >
                          Approve & Publish
                        </button>
                        <button
                          onClick={() => handleRejectGame(game._id)}
                          className="px-3 py-1 bg-red-500/20 text-red-400 hover:bg-red-500/30 rounded-lg text-xs font-semibold"
                        >
                          Reject
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Developer Applications Tab */}
      {tab === 'Developer Apps' && (
        <div className="bg-game-card border border-game-border rounded-2xl overflow-hidden">
          {pendingDevsLoading ? (
            <div className="flex justify-center py-12"><Spinner size="lg" /></div>
          ) : pendingDevs?.length === 0 ? (
            <div className="p-12 text-center text-gray-400">
              <p className="text-3xl mb-2">🎉</p>
              <p className="text-base font-semibold text-white">No pending developer applications</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="border-b border-game-border bg-game-surface">
                  <tr>
                    <th className="px-4 py-3 text-xs font-semibold text-gray-400 uppercase">Applicant</th>
                    <th className="px-4 py-3 text-xs font-semibold text-gray-400 uppercase">Studio</th>
                    <th className="px-4 py-3 text-xs font-semibold text-gray-400 uppercase">Bio / Portfolio</th>
                    <th className="px-4 py-3 text-xs font-semibold text-gray-400 uppercase text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-game-border">
                  {pendingDevs?.map((u) => (
                    <tr key={u._id} className="hover:bg-game-surface transition-colors">
                      <td className="px-4 py-3">
                        <span className="text-white font-semibold text-sm block">{u.developerProfile?.displayName || u.name}</span>
                        <span className="text-xs text-gray-400">{u.email}</span>
                      </td>
                      <td className="px-4 py-3 text-gray-300 text-sm">{u.developerProfile?.studioName || '—'}</td>
                      <td className="px-4 py-3 text-xs text-gray-400 max-w-xs">
                        <p className="line-clamp-2">{u.developerProfile?.description}</p>
                        {u.developerProfile?.portfolioUrl && (
                          <a href={u.developerProfile.portfolioUrl} target="_blank" rel="noreferrer" className="text-blue-400 hover:underline block mt-1">
                            🌐 Portfolio
                          </a>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right space-x-2">
                        <button
                          onClick={() => handleApproveDev(u._id)}
                          className="px-3 py-1 bg-green-500/20 text-green-400 hover:bg-green-500/30 rounded-lg text-xs font-semibold"
                        >
                          Approve Developer
                        </button>
                        <button
                          onClick={() => handleRejectDev(u._id)}
                          className="px-3 py-1 bg-red-500/20 text-red-400 hover:bg-red-500/30 rounded-lg text-xs font-semibold"
                        >
                          Reject
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Users Table */}
      {tab === 'Users' && (
        <div className="bg-game-card border border-game-border rounded-2xl overflow-hidden">
          {usersLoading ? (
            <div className="flex justify-center py-12"><Spinner size="lg" /></div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="border-b border-game-border bg-game-surface">
                  <tr>
                    {['User', 'Email', 'Role', 'Joined'].map((h) => (
                      <th key={h} className="text-xs font-semibold text-gray-400 font-inter uppercase tracking-wider px-4 py-3">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-game-border">
                  {usersData?.users?.map((user) => (
                    <tr key={user._id} className="hover:bg-game-surface transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-primary-600/20 rounded-full flex items-center justify-center">
                            <span className="text-primary-400 text-sm font-bold font-inter">{user.name?.[0]?.toUpperCase()}</span>
                          </div>
                          <span className="text-white text-sm font-inter font-medium">{user.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-400 text-sm font-inter">{user.email}</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2.5 py-1 rounded-full font-inter font-semibold ${
                          user.role === 'admin'
                            ? 'bg-primary-600/20 text-primary-400'
                            : user.role === 'developer'
                            ? 'bg-green-500/20 text-green-400'
                            : 'bg-gray-500/20 text-gray-400'
                        }`}>
                          {user.role}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-500 text-sm font-inter">{new Date(user.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function GameForm({ game, onClose, onSuccess }) {
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: game ? {
      title: game.title, description: game.description, category: game.category,
      gameUrl: game.gameUrl, developer: game.developer, rating: game.rating,
      status: game.status, isFeatured: game.isFeatured, isTrending: game.isTrending,
      tags: game.tags?.join(', '),
    } : { status: 'active', rating: 0 }
  });

  const createMutation = useMutation({ mutationFn: adminApi.adminCreateGame });
  const updateMutation = useMutation({ mutationFn: ({ id, data }) => adminApi.adminUpdateGame(id, data) });
  const isPending = createMutation.isPending || updateMutation.isPending;

  const onSubmit = async (data) => {
    const formData = new FormData();
    const tags = data.tags ? data.tags.split(',').map((t) => t.trim()).filter(Boolean) : [];
    Object.entries({ ...data, tags: JSON.stringify(tags) }).forEach(([k, v]) => {
      if (k !== 'thumbnail' && k !== 'coverImage') formData.append(k, v);
    });
    if (data.thumbnail?.[0]) formData.append('thumbnail', data.thumbnail[0]);
    if (data.coverImage?.[0]) formData.append('coverImage', data.coverImage[0]);

    if (game) {
      await updateMutation.mutateAsync({ id: game._id, data: formData });
    } else {
      await createMutation.mutateAsync(formData);
    }
    onSuccess();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-game-surface border border-game-border rounded-2xl p-6 mb-6"
    >
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold text-white font-orbitron">{game ? 'Edit Game' : 'Add New Game'}</h3>
        <button onClick={onClose} className="text-gray-500 hover:text-white transition-colors">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input label="Title *" placeholder="Game title" error={errors.title?.message}
          {...register('title', { required: 'Required' })} />
        <Input label="Category *" placeholder="e.g. Action" error={errors.category?.message}
          {...register('category', { required: 'Required' })} />
        <Input label="Game URL *" placeholder="https://..." error={errors.gameUrl?.message}
          {...register('gameUrl', { required: 'Required' })} className="sm:col-span-2" />
        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-gray-300 mb-1.5 font-inter">Description</label>
          <textarea
            {...register('description')}
            rows={3}
            placeholder="Game description..."
            className="input-field resize-none"
          />
        </div>
        <Input label="Developer" placeholder="Developer name" {...register('developer')} />
        <Input label="Rating (0-5)" type="number" step="0.1" min="0" max="5" {...register('rating')} />
        <Input label="Tags (comma separated)" placeholder="puzzle, fun, classic" {...register('tags')} />
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1.5 font-inter">Status</label>
          <select {...register('status')} className="input-field">
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="maintenance">Maintenance</option>
          </select>
        </div>
        <div className="sm:col-span-2 flex gap-6">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" {...register('isFeatured')} className="w-4 h-4 accent-red-600" />
            <span className="text-sm text-gray-300 font-inter">Featured</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" {...register('isTrending')} className="w-4 h-4 accent-red-600" />
            <span className="text-sm text-gray-300 font-inter">Trending</span>
          </label>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1.5 font-inter">Thumbnail</label>
          <input type="file" accept="image/*" {...register('thumbnail')}
            className="w-full text-sm text-gray-400 font-inter file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-primary-600/20 file:text-primary-400 file:font-medium cursor-pointer" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1.5 font-inter">Cover Image</label>
          <input type="file" accept="image/*" {...register('coverImage')}
            className="w-full text-sm text-gray-400 font-inter file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-primary-600/20 file:text-primary-400 file:font-medium cursor-pointer" />
        </div>
        <div className="sm:col-span-2 flex gap-3 justify-end pt-2">
          <Button variant="ghost" type="button" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={isPending}>{game ? 'Update Game' : 'Create Game'}</Button>
        </div>
      </form>
    </motion.div>
  );
}
