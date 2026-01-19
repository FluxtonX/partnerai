import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Edit2,
  Download,
  Send,
  Loader2,
  AlertCircle,
  X,
  Trash2,
  FileText,
  Calendar,
  DollarSign,
  Package,
} from 'lucide-react';

import { useNavigate, useParams } from '../../utils/router';
import { supabase } from '../../utils/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { useChat } from '../../contexts/ChatContext';

const EstimateDetailsPage = () => {
  const navigate = useNavigate();
  const { id: projectId, estimateId } = useParams();
  const { user } = useAuth();
  const { openChat } = useChat();

  const [estimate, setEstimate] = useState(null);
  const [items, setItems] = useState([]);
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
    const { setOnEstimateGenerated } = useChat();


  useEffect(() => {
    if (user?.id && projectId && estimateId) {
      fetchEstimateDetails();
    }
  }, [projectId, estimateId, user?.id]);


   useEffect(() => {
    // Register AI callback
    setOnEstimateGenerated((newItems) => {
      console.log("AI generated items:", newItems);
      setItems(newItems); // update the form with AI items
    });
  }, [setOnEstimateGenerated]);

  const fetchEstimateDetails = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch estimate
      const { data: estimateData, error: estimateError } = await supabase
        .from('estimates')
        .select('*')
        .eq('id', estimateId)
        .eq('profile_id', user.id)
        .single();

      if (estimateError) {
        if (estimateError.code === 'PGRST116') {
          throw new Error('Estimate not found');
        }
        throw estimateError;
      }

      if (!estimateData) {
        throw new Error('Estimate not found');
      }

      setEstimate(estimateData);

      // Fetch project
      const { data: projectData, error: projectError } = await supabase
        .from('projects')
        .select('*, clients(id, name, email, phone)')
        .eq('id', projectId)
        .eq('profile_id', user.id)
        .single();

      if (projectError) throw projectError;
      setProject(projectData);

      // Fetch estimate items
      const { data: itemsData, error: itemsError } = await supabase
        .from('estimate_items')
        .select('*')
        .eq('estimate_id', estimateId);

      if (itemsError) throw itemsError;
      setItems(itemsData || []);
    } catch (err) {
      console.error('Error fetching estimate:', err);
      setError(err.message || 'Failed to load estimate details');
      setEstimate(null);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    openChat(projectId);
    navigate(`/projects/${projectId}/estimates/${estimateId}/edit`);
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this estimate? This action cannot be undone.')) {
      return;
    }

    try {
      const { error: deleteError } = await supabase
        .from('estimates')
        .delete()
        .eq('id', estimateId)
        .eq('profile_id', user.id);

      if (deleteError) throw deleteError;

      navigate(`/projects/${projectId}`);
    } catch (err) {
      console.error('Error deleting estimate:', err);
      setError('Failed to delete estimate');
    }
  };

  const handleExport = () => {
    alert('Export functionality would be implemented here');
  };

  const handleSendToClient = () => {
    alert('Send to client functionality would be implemented here');
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(amount || 0);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
      </div>
    );
  }

  if (error && !estimate) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <p className="text-lg text-neutral-700 mb-4">{error}</p>
          <button
            onClick={() => navigate(`/projects/${projectId}`)}
            className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
          >
            Back to Project
          </button>
        </div>
      </div>
    );
  }

  if (!estimate) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <p className="text-lg text-neutral-700 mb-4">Estimate not found</p>
          <button
            onClick={() => navigate(`/projects/${projectId}`)}
            className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
          >
            Back to Project
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50 pb-20">
      {/* Header */}
      <div className="bg-white border-b border-neutral-200 sticky top-0 z-30">
        <div className="px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate(`/projects/${projectId}`)}
              className="w-10 h-10 flex items-center justify-center rounded-lg text-neutral-600 hover:bg-neutral-100 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <p className="text-sm text-neutral-500">Estimate</p>
              <h1 className="text-xl font-bold text-neutral-900">{estimate.name}</h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleExport}
              className="px-4 py-2 bg-white border-2 border-neutral-200 text-neutral-700 font-semibold rounded-xl hover:border-neutral-300 transition-all flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              Export
            </button>
            <button
              onClick={handleEdit}
              className="px-4 py-2 bg-white border-2 border-neutral-200 text-neutral-700 font-semibold rounded-xl hover:border-neutral-300 transition-all flex items-center gap-2"
            >
              <Edit2 className="w-4 h-4" />
              Edit
            </button>
            <button
              onClick={handleSendToClient}
              className="px-5 py-2.5 bg-gradient-to-r from-primary-500 to-primary-600 text-white font-semibold rounded-xl shadow-primary hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 flex items-center gap-2"
            >
              <Send className="w-4 h-4" />
              Send to Client
            </button>
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && estimate && (
        <div className="px-4 sm:px-6 lg:px-8 pt-4">
          <div className="max-w-5xl mx-auto bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
            <p className="text-sm text-red-700 flex-1">{error}</p>
            <button onClick={() => setError(null)} className="text-red-600 hover:text-red-700">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Content */}
      <div className="px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-5xl mx-auto space-y-6">
          {/* Estimate Overview */}
          <div className="bg-white rounded-2xl border border-neutral-200 p-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <FileText className="w-5 h-5 text-primary-600" />
                  <p className="text-sm font-medium text-neutral-600">Estimate Name</p>
                </div>
                <p className="text-lg font-semibold text-neutral-900">{estimate.name}</p>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Calendar className="w-5 h-5 text-primary-600" />
                  <p className="text-sm font-medium text-neutral-600">Created Date</p>
                </div>
                <p className="text-lg font-semibold text-neutral-900">
                  {formatDate(estimate.created_at)}
                </p>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Package className="w-5 h-5 text-primary-600" />
                  <p className="text-sm font-medium text-neutral-600">Total Items</p>
                </div>
                <p className="text-lg font-semibold text-neutral-900">{items.length}</p>
              </div>
            </div>

            {/* Project & Client Info */}
            {project && (
              <div className="border-t border-neutral-200 pt-6">
                <h3 className="font-semibold text-neutral-900 mb-3">Project Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-neutral-600">Project Name</p>
                    <p className="text-neutral-900 font-medium">{project.name}</p>
                  </div>
                  {project.clients && (
                    <>
                      <div>
                        <p className="text-neutral-600">Client Name</p>
                        <p className="text-neutral-900 font-medium">{project.clients.name}</p>
                      </div>
                      <div>
                        <p className="text-neutral-600">Client Email</p>
                        <p className="text-neutral-900 font-medium">{project.clients.email}</p>
                      </div>
                      <div>
                        <p className="text-neutral-600">Client Phone</p>
                        <p className="text-neutral-900 font-medium">{project.clients.phone}</p>
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Cost Summary */}
          <div className="bg-gradient-to-br from-primary-50 to-white border border-primary-200 rounded-2xl p-8">
            <h3 className="font-semibold text-neutral-900 mb-6 flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-primary-600" />
              Cost Summary
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <p className="text-sm text-neutral-600 mb-2">Total Builder Cost</p>
                <p className="text-3xl font-bold text-neutral-900">
                  {formatCurrency(estimate.total_builder_cost)}
                </p>
              </div>
              <div>
                <p className="text-sm text-primary-700 font-medium mb-2">Total Client Cost</p>
                <p className="text-3xl font-bold text-primary-600">
                  {formatCurrency(estimate.total_client_cost)}
                </p>
              </div>
            </div>
          </div>

          {/* Estimate Items */}
          <div className="bg-white rounded-2xl border border-neutral-200 p-8">
            <h3 className="text-xl font-bold text-neutral-900 mb-6">Estimate Items</h3>

            {items.length === 0 ? (
              <div className="text-center py-12">
                <Package className="w-12 h-12 text-neutral-300 mx-auto mb-4" />
                <p className="text-neutral-500">No items in this estimate</p>
              </div>
            ) : (
              <div className="space-y-4">
                {items.map((item, index) => (
                  <div
                    key={item.id}
                    className="border border-neutral-200 rounded-xl p-6"
                  >
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 bg-primary-100 text-primary-700 rounded-lg flex items-center justify-center font-bold flex-shrink-0">
                        {index + 1}
                      </div>

                      <div className="flex-1">
                        <h4 className="font-semibold text-neutral-900 text-lg mb-4">
                          {item.item}
                        </h4>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          <div>
                            <p className="text-xs text-neutral-500 mb-1">Quantity</p>
                            <p className="text-sm font-medium text-neutral-900">
                              {item.quantity} {item.unit}
                            </p>
                          </div>

                          <div>
                            <p className="text-xs text-neutral-500 mb-1">Unit Cost</p>
                            <p className="text-sm font-medium text-neutral-900">
                              {formatCurrency(item.unit_cost)}
                            </p>
                          </div>

                          <div>
                            <p className="text-xs text-neutral-500 mb-1">Cost Type</p>
                            <p className="text-sm font-medium text-neutral-900">
                              {item.cost_type}
                            </p>
                          </div>

                          <div>
                            <p className="text-xs text-neutral-500 mb-1">Markup</p>
                            <p className="text-sm font-medium text-neutral-900">
                              {item.markup}%
                            </p>
                          </div>
                        </div>

                        <div className="mt-4 pt-4 border-t border-neutral-200 grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-xs text-neutral-500 mb-1">Builder Cost</p>
                            <p className="text-lg font-bold text-neutral-900">
                              {formatCurrency(item.builder_cost)}
                            </p>
                          </div>

                          <div>
                            <p className="text-xs text-primary-700 font-medium mb-1">
                              Client Cost
                            </p>
                            <p className="text-lg font-bold text-primary-600">
                              {formatCurrency(item.client_cost)}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="bg-white rounded-2xl border border-neutral-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-neutral-900 mb-1">Delete Estimate</h3>
                <p className="text-sm text-neutral-600">
                  This action cannot be undone. All estimate data will be permanently deleted.
                </p>
              </div>
              <button
                onClick={handleDelete}
                className="px-5 py-2.5 bg-red-50 border-2 border-red-200 text-red-600 font-semibold rounded-xl hover:bg-red-100 transition-all flex items-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                Delete Estimate
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EstimateDetailsPage;