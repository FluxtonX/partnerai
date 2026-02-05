import React, { useState, useEffect } from 'react';
import { X, Loader2, AlertCircle, Plus, UserCircle, ArrowLeft } from 'lucide-react';
import { supabase } from '../../utils/supabase';
import { useAuth } from '../../contexts/AuthContext';

const CreateProjectModal = ({ isOpen, onClose, onProjectCreated }) => {
  const { user } = useAuth();
  const [projectName, setProjectName] = useState('');
  const [selectedClient, setSelectedClient] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState('lead');
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingClients, setLoadingClients] = useState(false);
  const [error, setError] = useState(null);
  const [showClientDropdown, setShowClientDropdown] = useState(false);
  const [showAddClientForm, setShowAddClientForm] = useState(false);

  const statuses = [
    { value: 'lead', label: 'Lead', color: 'bg-blue-100 text-blue-700 border-blue-300' },
    { value: 'draft', label: 'Draft', color: 'bg-neutral-100 text-neutral-700 border-neutral-300' },
    { value: 'bidding', label: 'Bidding', color: 'bg-yellow-100 text-yellow-700 border-yellow-300' },
    { value: 'approved', label: 'Approved', color: 'bg-green-100 text-green-700 border-green-300' },
    { value: 'in-progress', label: 'In Progress', color: 'bg-primary-100 text-primary-700 border-primary-300' },
  ];

  useEffect(() => {
    if (isOpen) {
      fetchClients();
      setProjectName('');
      setSelectedClient(null);
      setSelectedStatus('lead');
      setError(null);
      setShowAddClientForm(false);
    }
  }, [isOpen]);

  const fetchClients = async () => {
    try {
      setLoadingClients(true);
      const { data, error: fetchError } = await supabase
        .from('clients')
        .select('*')
        .eq('profile_id', user.id)
        .order('name');

      if (fetchError) throw fetchError;
      setClients(data || []);
    } catch (err) {
      console.error('Error fetching clients:', err);
      setError('Failed to load clients');
    } finally {
      setLoadingClients(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!projectName.trim()) {
      setError('Please enter a project name');
      return;
    }

    if (!selectedClient) {
      setError('Please select a client');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const { data: project, error: projectError } = await supabase
        .from('projects')
        .insert({
          profile_id: user.id,
          name: projectName.trim(),
          status: selectedStatus,
          client_id: selectedClient.id,
          total_amount: 0,
        })
        .select()
        .single();

      if (projectError) throw projectError;

      onProjectCreated(project);
    } catch (err) {
      console.error('Error creating project:', err);
      setError(err.message || 'Failed to create project');
    } finally {
      setLoading(false);
    }
  };

  const handleClientCreated = (newClient) => {
    setClients([...clients, newClient]);
    setSelectedClient(newClient);
    setShowAddClientForm(false);
    setError(null);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="px-8 py-6 border-b border-neutral-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {showAddClientForm && (
              <button
                onClick={() => setShowAddClientForm(false)}
                className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-neutral-100 transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-neutral-600" />
              </button>
            )}
            <div>
              <h2 className="text-2xl font-bold text-neutral-900">
                {showAddClientForm ? 'Add New Client' : 'Create New Project'}
              </h2>
              <p className="text-sm text-neutral-600 mt-1">
                {showAddClientForm 
                  ? 'Fill in the client details below' 
                  : 'Set up your project details to get started'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={loading}
            className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-neutral-100 transition-colors disabled:opacity-50"
          >
            <X className="w-5 h-5 text-neutral-600" />
          </button>
        </div>

        {/* Content */}
        <div className="p-8 space-y-6 overflow-y-auto max-h-[calc(90vh-180px)]">
          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          {showAddClientForm ? (
            <AddClientForm 
              userId={user.id}
              onSuccess={handleClientCreated}
              loading={loading}
              setLoading={setLoading}
              setError={setError}
            />
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Project Name */}
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-neutral-900">
                  Project Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  placeholder="e.g., Kitchen Renovation, Office Build-out"
                  disabled={loading}
                  className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl focus:border-primary-500 focus:outline-none transition-colors disabled:opacity-50 text-base"
                  autoFocus
                />
              </div>

              {/* Client Selection */}
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-neutral-900">
                  Client <span className="text-red-500">*</span>
                </label>
                
                {loadingClients ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="w-6 h-6 text-primary-600 animate-spin" />
                  </div>
                ) : (
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setShowClientDropdown(!showClientDropdown)}
                      disabled={loading}
                      className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl focus:border-primary-500 transition-colors disabled:opacity-50 text-left flex items-center justify-between"
                    >
                      {selectedClient ? (
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-primary-400 to-primary-600 rounded-full flex items-center justify-center text-white font-semibold">
                            {selectedClient.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-medium text-neutral-900">{selectedClient.name}</p>
                            <p className="text-sm text-neutral-600">{selectedClient.email}</p>
                          </div>
                        </div>
                      ) : (
                        <span className="text-neutral-500">Select a client...</span>
                      )}
                      <svg className="w-5 h-5 text-neutral-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>

                    {showClientDropdown && (
                      <>
                        <div
                          className="fixed inset-0 z-10"
                          onClick={() => setShowClientDropdown(false)}
                        />
                        <div className="absolute z-20 w-full mt-2 bg-white border-2 border-neutral-200 rounded-xl shadow-xl max-h-64 overflow-y-auto">
                          {/* Add Client Button */}
                          <button
                            type="button"
                            onClick={() => {
                              setShowClientDropdown(false);
                              setShowAddClientForm(true);
                            }}
                            className="w-full px-4 py-3 text-left hover:bg-primary-50 transition-colors flex items-center gap-3 border-b-2 border-neutral-100 bg-neutral-50"
                          >
                            <div className="w-10 h-10 bg-primary-500 rounded-full flex items-center justify-center text-white">
                              <Plus className="w-5 h-5" />
                            </div>
                            <div>
                              <p className="font-semibold text-primary-600">Add New Client</p>
                              <p className="text-xs text-neutral-600">Create a new client profile</p>
                            </div>
                          </button>

                          {clients.length === 0 ? (
                            <div className="p-8 text-center">
                              <UserCircle className="w-12 h-12 text-neutral-300 mx-auto mb-3" />
                              <p className="text-sm text-neutral-600">No clients yet</p>
                            </div>
                          ) : (
                            clients.map((client) => (
                              <button
                                key={client.id}
                                type="button"
                                onClick={() => {
                                  setSelectedClient(client);
                                  setShowClientDropdown(false);
                                }}
                                className={`w-full px-4 py-3 text-left hover:bg-neutral-50 transition-colors flex items-center gap-3 ${
                                  selectedClient?.id === client.id ? 'bg-primary-50' : ''
                                }`}
                              >
                                <div className="w-10 h-10 bg-gradient-to-br from-primary-400 to-primary-600 rounded-full flex items-center justify-center text-white font-semibold flex-shrink-0">
                                  {client.name.charAt(0).toUpperCase()}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="font-medium text-neutral-900 truncate">{client.name}</p>
                                  <p className="text-sm text-neutral-600 truncate">{client.email}</p>
                                </div>
                              </button>
                            ))
                          )}
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Status Selection */}
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-neutral-900">
                  Project Status
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {statuses.map((status) => (
                    <button
                      key={status.value}
                      type="button"
                      onClick={() => setSelectedStatus(status.value)}
                      disabled={loading}
                      className={`px-4 py-3 rounded-xl text-sm font-semibold transition-all border-2 ${
                        selectedStatus === status.value
                          ? status.color + ' shadow-md scale-105'
                          : 'bg-white text-neutral-600 border-neutral-200 hover:border-neutral-300'
                      } disabled:opacity-50`}
                    >
                      {status.label}
                    </button>
                  ))}
                </div>
              </div>
            </form>
          )}
        </div>

        {/* Footer */}
        <div className="px-8 py-6 bg-neutral-50 border-t border-neutral-200 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="px-6 py-2.5 border-2 border-neutral-200 text-neutral-700 font-semibold rounded-xl hover:bg-white transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          {!showAddClientForm && (
            <button
              onClick={handleSubmit}
              disabled={loading || !projectName.trim() || !selectedClient}
              className="px-6 py-2.5 bg-gradient-to-r from-primary-500 to-primary-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Creating...</span>
                </>
              ) : (
                <>
                  <span>Create & Continue</span>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

// Shared Add Client Form Component
const AddClientForm = ({ userId, onSuccess, loading, setLoading, setError }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    referral_source: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      setError('Client name is required');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const { data, error } = await supabase
        .from('clients')
        .insert([
          {
            ...formData,
            profile_id: userId,
          },
        ])
        .select()
        .single();

      if (error) throw error;

      onSuccess(data);
    } catch (err) {
      console.error('Error creating client:', err);
      setError('Failed to create client');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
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

      {/* Submit Button (inline in form for better UX) */}
      <button
        type="submit"
        disabled={loading || !formData.name.trim()}
        className="w-full px-6 py-3 bg-gradient-to-r from-primary-500 to-primary-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2"
      >
        {loading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Creating Client...</span>
          </>
        ) : (
          <>
            <Plus className="w-4 h-4" />
            <span>Create Client</span>
          </>
        )}
      </button>
    </form>
  );
};

export default CreateProjectModal;