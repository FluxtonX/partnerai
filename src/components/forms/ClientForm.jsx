import React, { useState } from 'react';
import { Loader2, Plus } from 'lucide-react';
import { supabase } from '../../utils/supabase';

/**
 * Reusable Client Form Component
 * Can be used in modals, pages, or anywhere you need to create a client
 * 
 * @param {string} userId - The current user's ID
 * @param {function} onSuccess - Callback when client is created successfully (receives created client data)
 * @param {function} onCancel - Optional callback for cancel button
 * @param {boolean} showCancelButton - Whether to show a cancel button
 * @param {string} submitButtonText - Custom text for submit button
 */
const ClientForm = ({ 
  userId, 
  onSuccess, 
  onCancel,
  showCancelButton = false,
  submitButtonText = 'Create Client'
}) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    referral_source: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      setError('Client name is required');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const { data, error: createError } = await supabase
        .from('clients')
        .insert([
          {
            ...formData,
            profile_id: userId,
          },
        ])
        .select()
        .single();

      if (createError) throw createError;

      // Reset form
      setFormData({
        name: '',
        email: '',
        phone: '',
        address: '',
        referral_source: '',
      });

      onSuccess(data);
    } catch (err) {
      console.error('Error creating client:', err);
      setError(err.message || 'Failed to create client');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      {/* Client Name */}
      <div className="space-y-2">
        <label className="block text-sm font-semibold text-neutral-900">
          Client Name <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="John Doe"
          disabled={loading}
          className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl focus:border-primary-500 focus:ring-4 focus:ring-primary-100 outline-none transition-all disabled:opacity-50"
          required
          autoFocus
        />
      </div>

      {/* Email */}
      <div className="space-y-2">
        <label className="block text-sm font-semibold text-neutral-900">
          Email
        </label>
        <input
          type="email"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          placeholder="john@example.com"
          disabled={loading}
          className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl focus:border-primary-500 focus:ring-4 focus:ring-primary-100 outline-none transition-all disabled:opacity-50"
        />
      </div>

      {/* Phone */}
      <div className="space-y-2">
        <label className="block text-sm font-semibold text-neutral-900">
          Phone
        </label>
        <input
          type="tel"
          value={formData.phone}
          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          placeholder="(555) 123-4567"
          disabled={loading}
          className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl focus:border-primary-500 focus:ring-4 focus:ring-primary-100 outline-none transition-all disabled:opacity-50"
        />
      </div>

      {/* Address */}
      <div className="space-y-2">
        <label className="block text-sm font-semibold text-neutral-900">
          Address
        </label>
        <input
          type="text"
          value={formData.address}
          onChange={(e) => setFormData({ ...formData, address: e.target.value })}
          placeholder="123 Main St, City, State"
          disabled={loading}
          className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl focus:border-primary-500 focus:ring-4 focus:ring-primary-100 outline-none transition-all disabled:opacity-50"
        />
      </div>

      {/* Referral Source */}
      <div className="space-y-2">
        <label className="block text-sm font-semibold text-neutral-900">
          Referral Source
        </label>
        <input
          type="text"
          value={formData.referral_source}
          onChange={(e) => setFormData({ ...formData, referral_source: e.target.value })}
          placeholder="Google, Friend, etc."
          disabled={loading}
          className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl focus:border-primary-500 focus:ring-4 focus:ring-primary-100 outline-none transition-all disabled:opacity-50"
        />
      </div>

      {/* Buttons */}
      <div className="flex items-center gap-3">
        {showCancelButton && onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="flex-1 px-6 py-3 border-2 border-neutral-200 text-neutral-700 font-semibold rounded-xl hover:bg-white transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={loading || !formData.name.trim()}
          className={`${showCancelButton ? 'flex-1' : 'w-full'} px-6 py-3 bg-gradient-to-r from-primary-500 to-primary-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2`}
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Creating...</span>
            </>
          ) : (
            <>
              <Plus className="w-4 h-4" />
              <span>{submitButtonText}</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
};

export default ClientForm;