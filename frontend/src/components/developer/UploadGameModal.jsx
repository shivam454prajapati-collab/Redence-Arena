import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { uploadGame } from '../../api/developerApi.js';

const CATEGORIES = ['Action', 'Adventure', 'Arcade', 'Puzzle', 'Racing', 'Sports', 'Strategy', 'Casual', 'RPG'];

export default function UploadGameModal({ isOpen, onClose, onSuccess }) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Action',
    tags: '',
    version: '1.0.0',
    trailerUrl: '',
    website: '',
    supportEmail: '',
    changelog: '',
  });

  const [zipFile, setZipFile] = useState(null);
  const [thumbnail, setThumbnail] = useState(null);
  const [coverImage, setCoverImage] = useState(null);
  const [screenshots, setScreenshots] = useState([]);

  const [uploadProgress, setUploadProgress] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!zipFile) {
      setError('Please select a HTML5/WebGL game build ZIP file.');
      return;
    }

    if (!zipFile.name.toLowerCase().endsWith('.zip')) {
      setError('Game build must be a .zip file.');
      return;
    }

    setLoading(true);
    setUploadProgress(0);

    const data = new FormData();
    data.append('title', formData.title);
    data.append('description', formData.description);
    data.append('category', formData.category);
    data.append('tags', formData.tags);
    data.append('version', formData.version);
    data.append('trailerUrl', formData.trailerUrl);
    data.append('website', formData.website);
    data.append('supportEmail', formData.supportEmail);
    data.append('changelog', formData.changelog);

    data.append('zipFile', zipFile);
    if (thumbnail) data.append('thumbnail', thumbnail);
    if (coverImage) data.append('coverImage', coverImage);
    screenshots.forEach((file) => data.append('screenshots', file));

    try {
      const res = await uploadGame(data, (progressEvent) => {
        const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        setUploadProgress(percent);
      });

      if (res.success) {
        if (onSuccess) onSuccess(res.data);
        onClose();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload game build.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="bg-game-surface border border-game-border rounded-2xl w-full max-w-2xl p-6 shadow-2xl relative my-8"
        >
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-400 hover:text-white"
          >
            ✕
          </button>

          <h2 className="text-xl font-bold text-white mb-1 font-inter flex items-center gap-2">
            📦 Upload New Game Build
          </h2>
          <p className="text-xs text-gray-400 mb-6 font-inter">
            Upload your ZIP build (must contain <code className="text-primary-400">index.html</code>). Your assets will be processed and deployed to Cloudflare R2 CDN.
          </p>

          {error && (
            <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Title & Version */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">
                  Game Title *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Cyber Runner 2077"
                  className="w-full bg-game-card border border-game-border rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-primary-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">
                  Version *
                </label>
                <input
                  type="text"
                  required
                  value={formData.version}
                  onChange={(e) => setFormData({ ...formData, version: e.target.value })}
                  placeholder="1.0.0"
                  className="w-full bg-game-card border border-game-border rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-primary-500"
                />
              </div>
            </div>

            {/* Category & Tags */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">
                  Category *
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full bg-game-card border border-game-border rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-primary-500"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">
                  Tags (comma separated)
                </label>
                <input
                  type="text"
                  value={formData.tags}
                  onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                  placeholder="action, 3d, webgl, runner"
                  className="w-full bg-game-card border border-game-border rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-primary-500"
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">
                Description
              </label>
              <textarea
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Game overview, controls, and gameplay details..."
                className="w-full bg-game-card border border-game-border rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-primary-500"
              />
            </div>

            {/* HTML5 / WebGL ZIP File */}
            <div className="p-4 bg-game-card border border-dashed border-primary-500/40 rounded-xl">
              <label className="block text-xs font-bold text-primary-400 uppercase tracking-wider mb-1">
                HTML5 / WebGL Build (.zip) * (Max 500 MB)
              </label>
              <input
                type="file"
                accept=".zip"
                required
                onChange={(e) => setZipFile(e.target.files[0])}
                className="w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-primary-600 file:text-white hover:file:bg-primary-500 cursor-pointer"
              />
              {zipFile && (
                <p className="mt-2 text-xs text-green-400">
                  Selected: {zipFile.name} ({(zipFile.size / (1024 * 1024)).toFixed(2)} MB)
                </p>
              )}
            </div>

            {/* Images */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">
                  Thumbnail Image (Aspect 16:9)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setThumbnail(e.target.files[0])}
                  className="w-full text-xs text-gray-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:bg-gray-800 file:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">
                  Cover Banner Image
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setCoverImage(e.target.files[0])}
                  className="w-full text-xs text-gray-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:bg-gray-800 file:text-white"
                />
              </div>
            </div>

            {/* Optional Links */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">
                  Trailer / Gameplay Video URL (Optional)
                </label>
                <input
                  type="url"
                  value={formData.trailerUrl}
                  onChange={(e) => setFormData({ ...formData, trailerUrl: e.target.value })}
                  placeholder="https://youtube.com/..."
                  className="w-full bg-game-card border border-game-border rounded-xl px-4 py-2 text-white text-sm focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">
                  Support Email (Optional)
                </label>
                <input
                  type="email"
                  value={formData.supportEmail}
                  onChange={(e) => setFormData({ ...formData, supportEmail: e.target.value })}
                  placeholder="support@studio.com"
                  className="w-full bg-game-card border border-game-border rounded-xl px-4 py-2 text-white text-sm focus:outline-none"
                />
              </div>
            </div>

            {/* Upload Progress Bar */}
            {loading && (
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-gray-400">
                  <span>Processing and uploading to Cloudflare R2...</span>
                  <span>{uploadProgress}%</span>
                </div>
                <div className="w-full h-2 bg-game-card rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary-600 transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="pt-4 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="px-4 py-2 text-sm text-gray-400 hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2.5 bg-primary-600 hover:bg-primary-500 text-white text-sm font-semibold rounded-xl transition-all shadow-glow disabled:opacity-50"
              >
                {loading ? 'Uploading Build...' : 'Upload & Submit for Review'}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
