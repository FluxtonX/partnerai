import React, { useState, useEffect } from 'react';
import { X, Search, Plus, User, Check } from 'lucide-react';
import { supabase } from '../../utils/supabase';
import { useAuth } from '../../contexts/AuthContext';

const ClientSelectorModal = ({ isOpen, onClose, projectId, onClientSelected }) => {
  const { user } = useAuth();
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedClientId, setSelectedClientId] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchClients();
    }
  }, [isOpen, user]);

  const fetchClients = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('clients')
        .select('*')
        .eq('profile_id', user.id)
        .order('name');

      if (error) throw error;
      setClients(data || []);
    } catch (err) {
      console.error('Error fetching clients:', err);
    } finally {
      setLoading(false);
    }
  };

 const handleSelectClient = async () => {
    if (!selectedClientId) return;

    try {
      setSaving(true);

      // Only update project if projectId is provided
      if (projectId) {
        const { error } = await supabase
          .from('projects')
          .update({ 
            client_id: selectedClientId,
            updated_at: new Date().toISOString()
          })
          .eq('id', projectId)
          .eq('profile_id', user.id);

        if (error) throw error;
      }

      // Find selected client
      const selectedClient = clients.find(c => c.id === selectedClientId);
      
      onClientSelected(selectedClient);
      onClose();
    } catch (err) {
      console.error('Error linking client:', err);
      alert('Failed to link client. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const filteredClients = clients.filter(client =>
    client.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    client.email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-neutral-900/50 backdrop-blur-sm z-40"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[600px] flex flex-col">
          {/* Header */}
          <div className="px-6 py-4 border-b border-neutral-200 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-neutral-900">Select Client</h2>
              <p className="text-sm text-neutral-600 mt-1">
                Link this project to a client
              </p>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-neutral-100 transition-colors"
            >
              <X className="w-5 h-5 text-neutral-600" />
            </button>
          </div>

          {/* Search */}
          <div className="px-6 py-4 border-b border-neutral-200">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
              <input
                type="text"
                placeholder="Search clients..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-neutral-200 rounded-lg focus:border-primary-500 focus:outline-none transition-colors"
              />
            </div>
          </div>

          {/* Clients List */}
          <div className="flex-1 overflow-y-auto px-6 py-4">
            {loading ? (
              <div className="text-center py-8 text-neutral-600">
                Loading clients...
              </div>
            ) : filteredClients.length === 0 ? (
              <div className="text-center py-8">
                <User className="w-12 h-12 text-neutral-300 mx-auto mb-3" />
                <p className="text-neutral-600 mb-4">
                  {searchQuery ? 'No clients found' : 'No clients yet'}
                </p>
                <button
                  onClick={() => {
                    onClose();
                    window.location.href = '/clients';
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add New Client</span>
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                {filteredClients.map((client) => (
                  <button
                    key={client.id}
                    onClick={() => setSelectedClientId(client.id)}
                    className={`w-full p-4 rounded-xl border-2 transition-all text-left ${
                      selectedClientId === client.id
                        ? 'border-primary-500 bg-primary-50'
                        : 'border-neutral-200 hover:border-neutral-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h4 className="font-semibold text-neutral-900">
                          {client.name}
                        </h4>
                        {client.email && (
                          <p className="text-sm text-neutral-600 mt-1">
                            {client.email}
                          </p>
                        )}
                        {client.phone && (
                          <p className="text-sm text-neutral-500 mt-0.5">
                            {client.phone}
                          </p>
                        )}
                      </div>
                      {selectedClientId === client.id && (
                        <div className="w-6 h-6 bg-primary-600 rounded-full flex items-center justify-center">
                          <Check className="w-4 h-4 text-white" />
                        </div>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-neutral-200 flex items-center justify-between">
            <button
              onClick={() => {
                onClose();
                window.location.href = '/clients';
              }}
              className="text-primary-600 font-semibold hover:text-primary-700 transition-colors"
            >
              + Create New Client
            </button>
            <div className="flex items-center gap-3">
              <button
                onClick={onClose}
                disabled={saving}
                className="px-4 py-2 text-neutral-700 font-semibold rounded-lg hover:bg-neutral-100 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSelectClient}
                disabled={!selectedClientId || saving}
                className="px-6 py-2 bg-gradient-to-r from-primary-500 to-primary-600 text-white font-semibold rounded-lg shadow-primary hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {saving ? 'Linking...' : 'Link Client'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ClientSelectorModal;