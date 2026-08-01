import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import * as adminApi from '../api/adminApi.js';
import Input from '../components/ui/Input.jsx';
import Button from '../components/ui/Button.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import Pagination from '../components/ui/Pagination.jsx';

const TABS = ['Games', 'Users', 'Stats'];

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

  const { data: usersData, isLoading: usersLoading } = useQuery({
    queryKey: ['admin-users', page],
    queryFn: () => adminApi.adminGetUsers({ page, limit: 15 }).then((r) => r.data.data),
    enabled: tab === 'Users',
  });

  const deleteMutation = useMutation({
    mutationFn: adminApi.adminDeleteGame,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-games'] }),
  });

  const handleDelete = (id) => {
    if (window.confirm('Delete this game?')) deleteMutation.mutate(id);
  };

  return (
    <div className="page-enter max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-white font-orbitron mb-1">
          Admin <span className="text-gradient">Dashboard</span>
        </h1>
        <p className="text-gray-500 font-inter text-sm">Manage your gaming platform</p>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: 'Total Users', value: stats.totalUsers, icon: '👥' },
            { label: 'Total Games', value: stats.totalGames, icon: '🎮' },
            { label: 'Total Sessions', value: stats.totalSessions, icon: '🕹️' },
          ].map((s) => (
            <div key={s.label} className="bg-game-card border border-game-border rounded-2xl p-5 text-center">
              <div className="text-3xl mb-2">{s.icon}</div>
              <div className="text-3xl font-black text-white font-orbitron">{s.value?.toLocaleString()}</div>
              <div className="text-gray-500 text-sm font-inter">{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => { setTab(t); setPage(1); }}
            className={`px-5 py-2.5 rounded-xl text-sm font-medium font-inter transition-all ${
              tab === t ? 'bg-primary-600 text-white' : 'bg-game-card border border-game-border text-gray-400 hover:text-white'
            }`}
          >
            {t}
          </button>
        ))}
        {tab === 'Games' && (
          <button
            onClick={() => { setEditingGame(null); setShowForm(true); }}
            className="ml-auto btn-primary text-sm py-2 px-5"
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
                <table className="w-full">
                  <thead className="border-b border-game-border">
                    <tr>
                      {['Game', 'Category', 'Rating', 'Plays', 'Status', 'Actions'].map((h) => (
                        <th key={h} className="text-left text-xs font-semibold text-gray-500 font-inter uppercase tracking-wider px-4 py-3">{h}</th>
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
                            <span className="text-white text-sm font-inter font-medium truncate max-w-[150px]">{game.title}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-gray-400 text-sm font-inter">{game.category}</td>
                        <td className="px-4 py-3 text-yellow-400 text-sm font-inter">⭐ {game.rating?.toFixed(1)}</td>
                        <td className="px-4 py-3 text-gray-400 text-sm font-inter">{game.plays?.toLocaleString()}</td>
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

      {/* Users Table */}
      {tab === 'Users' && (
        <div className="bg-game-card border border-game-border rounded-2xl overflow-hidden">
          {usersLoading ? (
            <div className="flex justify-center py-12"><Spinner size="lg" /></div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-game-border">
                  <tr>
                    {['User', 'Email', 'Role', 'Joined'].map((h) => (
                      <th key={h} className="text-left text-xs font-semibold text-gray-500 font-inter uppercase tracking-wider px-4 py-3">{h}</th>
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
                          <span className="text-white text-sm font-inter">{user.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-400 text-sm font-inter">{user.email}</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-1 rounded-full font-inter ${
                          user.role === 'admin' ? 'bg-primary-600/20 text-primary-400' : 'bg-gray-500/20 text-gray-400'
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
