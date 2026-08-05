import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { applyForDeveloper } from '../../api/developerApi.js';

export default function DeveloperApplyModal({ isOpen, onClose, onSuccess }) {
  const [formData, setFormData] = useState({
    displayName: '',
    studioName: '',
    portfolioUrl: '',
    description: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await applyForDeveloper(formData);
      if (res.success) {
        if (onSuccess) onSuccess(res.message);
        onClose();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit developer application.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="bg-game-surface border border-game-border rounded-2xl w-full max-w-lg p-6 shadow-2xl relative"
        >
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-400 hover:text-white"
          >
            ✕
          </button>

          <h2 className="text-xl font-bold text-white mb-1 font-inter flex items-center gap-2">
            🚀 Apply as a Developer
          </h2>
          <p className="text-sm text-gray-400 mb-6 font-inter">
            Publish your HTML5 & WebGL browser games to Redence Arena via Cloudflare CDN.
          </p>

          {error && (
            <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">
                Display Name *
              </label>
              <input
                type="text"
                required
                value={formData.displayName}
                onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                placeholder="e.g. Alex Creator"
                className="w-full bg-game-card border border-game-border rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-primary-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">
                Studio / Brand Name (Optional)
              </label>
              <input
                type="text"
                value={formData.studioName}
                onChange={(e) => setFormData({ ...formData, studioName: e.target.value })}
                placeholder="e.g. Pixel Forge Studios"
                className="w-full bg-game-card border border-game-border rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-primary-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">
                Portfolio / Website (Optional)
              </label>
              <input
                type="url"
                value={formData.portfolioUrl}
                onChange={(e) => setFormData({ ...formData, portfolioUrl: e.target.value })}
                placeholder="https://yourportfolio.com"
                className="w-full bg-game-card border border-game-border rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-primary-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">
                Short Description / Bio *
              </label>
              <textarea
                required
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Tell us about the games you build and your experience..."
                className="w-full bg-game-card border border-game-border rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-primary-500"
              />
            </div>

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm text-gray-400 hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2.5 bg-primary-600 hover:bg-primary-500 text-white text-sm font-semibold rounded-xl transition-all shadow-glow disabled:opacity-50"
              >
                {loading ? 'Submitting...' : 'Submit Application'}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
