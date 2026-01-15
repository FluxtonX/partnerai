import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Edit2,
  Send,
  Loader2,
  AlertCircle,
  X,
  Save,
  Trash2,
  FileText,
  Calendar,
  User,
  Building2,
  Sparkles,
  MoreVertical,
  Eye,
  Download
} from 'lucide-react';

import { useNavigate, useParams } from '../../utils/router';
import { supabase } from '../../utils/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { useChat } from '../../contexts/ChatContext';

const ProjectDetailsPage = () => {
  const navigate = useNavigate();
  const { id: projectId } = useParams();
  const { user } = useAuth();
  const { openChat } = useChat();

  const [project, setProject] = useState(null);
  const [estimates, setEstimates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editedName, setEditedName] = useState('');
  const [saving, setSaving] = useState(false);
  const [activeEstimateMenu, setActiveEstimateMenu] = useState(null);

  useEffect(() => {
    if (user?.id && projectId) {
      fetchProjectDetails();
    }
  }, [projectId, user?.id]);

  const fetchProjectDetails = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch project with real data
      const { data: projectData, error: projectError } = await supabase
        .from('projects')
        .select('*, clients(id, name, email, phone, address)')
        .eq('id', projectId)
        .eq('profile_id', user.id)
        .single();

      if (projectError) {
        if (projectError.code === 'PGRST116') {
          throw new Error('Project not found');
        }
        throw projectError;
      }
      
      if (!projectData) {
        throw new Error('Project not found');
      }

      setProject(projectData);
      setEditedName(projectData.name);

      // Fetch estimates with real data
      const { data: estimatesData, error: estimatesError } = await supabase
        .from('estimates')
        .select('*')
        .eq('project_id', projectId)
        .eq('profile_id', user.id)
        .order('created_at', { ascending: false });

      if (estimatesError) throw estimatesError;
      setEstimates(estimatesData || []);
    } catch (err) {
      console.error('Error fetching project:', err);
      setError(err.message || 'Failed to load project details');
      setProject(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveName = async () => {
    try {
      setSaving(true);
      setError(null);

      const { error: updateError } = await supabase
        .from('projects')
        .update({ name: editedName.trim() })
        .eq('id', projectId)
        .eq('profile_id', user.id);

      if (updateError) throw updateError;

      setProject({ ...project, name: editedName.trim() });
      setIsEditing(false);
    } catch (err) {
      setError(err.message || 'Failed to update project name');
    } finally {
      setSaving(false);
    }
  };

  const handleSendToClient = () => {
    alert('Send to client functionality would be implemented here');
  };

  const handleEditEstimate = (estimateId) => {
    // Open AI chat panel
    openChat(projectId);
    // Navigate to edit estimate page
    navigate(`/projects/${projectId}/estimates/${estimateId}/edit`);
    setActiveEstimateMenu(null);
  };

  const handleDeleteEstimate = async (estimateId) => {
    if (!window.confirm('Are you sure you want to delete this estimate?')) {
      return;
    }

    try {
      const { error: deleteError } = await supabase
        .from('estimates')
        .delete()
        .eq('id', estimateId)
        .eq('profile_id', user.id);

      if (deleteError) throw deleteError;

      setActiveEstimateMenu(null);
      fetchProjectDetails();
    } catch (err) {
      console.error('Error deleting estimate:', err);
      setError('Failed to delete estimate');
    }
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

  const badgeColor = (status) => {
    const map = {
      lead: 'bg-blue-100 text-blue-700',
      draft: 'bg-neutral-100 text-neutral-700',
      bidding: 'bg-yellow-100 text-yellow-700',
      approved: 'bg-green-100 text-green-700',
      'in-progress': 'bg-primary-100 text-primary-700',
      completed: 'bg-emerald-100 text-emerald-700',
      archived: 'bg-neutral-100 text-neutral-500',
    };
    return map[status] || map.lead;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
      </div>
    );
  }

  if (error && !project) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <p className="text-lg text-neutral-700 mb-4">{error}</p>
          <button
            onClick={() => navigate('/projects')}
            className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
          >
            Back to Projects
          </button>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <p className="text-lg text-neutral-700 mb-4">Project not found</p>
          <button
            onClick={() => navigate('/projects')}
            className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
          >
            Back to Projects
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
          <div className="flex items-center gap-4 flex-1">
            <button
              onClick={() => navigate('/projects')}
              className="w-10 h-10 flex items-center justify-center rounded-lg text-neutral-600 hover:bg-neutral-100 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            
            {isEditing ? (
              <div className="flex items-center gap-2 flex-1">
                <input
                  type="text"
                  value={editedName}
                  onChange={(e) => setEditedName(e.target.value)}
                  className="flex-1 text-xl font-bold text-neutral-900 border-2 border-primary-500 rounded-lg px-3 py-2 focus:outline-none"
                  disabled={saving}
                  autoFocus
                />
                <button
                  onClick={handleSaveName}
                  disabled={saving || !editedName.trim()}
                  className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 flex items-center gap-2"
                >
                  {saving ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  Save
                </button>
                <button
                  onClick={() => {
                    setIsEditing(false);
                    setEditedName(project.name);
                  }}
                  disabled={saving}
                  className="px-4 py-2 bg-neutral-200 text-neutral-700 rounded-lg hover:bg-neutral-300 transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <>
                <h1 className="text-xl font-bold text-neutral-900">{project.name}</h1>
                <button
                  onClick={() => setIsEditing(true)}
                  className="w-8 h-8 flex items-center justify-center rounded-lg text-neutral-600 hover:bg-neutral-100 transition-colors"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
              </>
            )}
          </div>

          <button
            onClick={handleSendToClient}
            className="px-5 py-2.5 bg-gradient-to-r from-primary-500 to-primary-600 text-white font-semibold rounded-xl shadow-primary hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 flex items-center gap-2"
          >
            <Send className="w-4 h-4" />
            Send to Client
          </button>
        </div>
      </div>

      {/* Error Message */}
      {error && project && (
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
          {/* Project Overview Card */}
          <div className="bg-white rounded-2xl border border-neutral-200 p-8">
            <div className="flex items-start justify-between mb-6">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center shadow-soft">
                    <Building2 className="w-8 h-8 text-white" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-neutral-900">{project.name}</h2>
                    <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-semibold mt-2 ${badgeColor(project.status)}`}>
                      <Sparkles className="w-3 h-3" />
                      {project.status?.charAt(0).toUpperCase() + project.status?.slice(1).replace('-', ' ')}
                    </span>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-neutral-600 mb-1">Total Project Value</p>
                <p className="text-3xl font-bold text-primary-600">{formatCurrency(project.total_amount)}</p>
              </div>
            </div>

            {/* Client Information */}
            <div className="border-t border-neutral-200 pt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold text-neutral-900 mb-3 flex items-center gap-2">
                  <User className="w-5 h-5 text-primary-600" />
                  Client Information
                </h3>
                {project.clients ? (
                  <div className="space-y-2 text-sm">
                    <p className="text-neutral-900 font-medium">{project.clients.name}</p>
                    <p className="text-neutral-600">{project.clients.email}</p>
                    <p className="text-neutral-600">{project.clients.phone}</p>
                    {project.clients.address && (
                      <p className="text-neutral-600">{project.clients.address}</p>
                    )}
                  </div>
                ) : (
                  <p className="text-neutral-500 text-sm">No client assigned</p>
                )}
              </div>

              <div>
                <h3 className="font-semibold text-neutral-900 mb-3 flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-primary-600" />
                  Project Details
                </h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-neutral-600">Created:</span>
                    <span className="text-neutral-900 font-medium">{formatDate(project.created_at)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-600">Estimates:</span>
                    <span className="text-neutral-900 font-medium">{estimates.length}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Estimates Section */}
          <div className="bg-white rounded-2xl border border-neutral-200 p-8">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-neutral-900">Estimates ({estimates.length})</h3>
            </div>

            {estimates.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="w-12 h-12 text-neutral-300 mx-auto mb-4" />
                <p className="text-neutral-500 mb-4">No estimates created yet</p>
                <p className="text-neutral-400 text-sm">Create estimates from the project creation flow</p>
              </div>
            ) : (
              <div className="space-y-4">
                {estimates.map((estimate) => (
                  <div
                    key={estimate.id}
                    className="border border-neutral-200 rounded-xl p-6 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h4 className="font-semibold text-neutral-900 text-lg mb-1">{estimate.name}</h4>
                        <p className="text-sm text-neutral-600">
                          Created {formatDate(estimate.created_at)}
                        </p>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="text-2xl font-bold text-primary-600">
                            {formatCurrency(estimate.total_client_cost)}
                          </p>
                          <p className="text-sm text-neutral-600 mt-1">
                            Builder: {formatCurrency(estimate.total_builder_cost)}
                          </p>
                        </div>

                        <div className="relative">
                          <button
                            onClick={() => setActiveEstimateMenu(activeEstimateMenu === estimate.id ? null : estimate.id)}
                            className="p-2 hover:bg-neutral-100 rounded-lg transition-colors"
                          >
                            <MoreVertical className="w-5 h-5 text-neutral-400" />
                          </button>

                          {activeEstimateMenu === estimate.id && (
                            <>
                              <div
                                className="fixed inset-0 z-10"
                                onClick={() => setActiveEstimateMenu(null)}
                              />
                              <div className="absolute right-0 mt-2 w-48 bg-white border-2 border-neutral-200 rounded-xl shadow-xl z-20">
                                <button
                                  onClick={() => handleEditEstimate(estimate.id)}
                                  className="w-full flex items-center gap-3 px-4 py-3 text-sm text-neutral-700 hover:bg-neutral-50 transition-colors"
                                >
                                  <Edit2 className="w-4 h-4" />
                                  Edit Estimate
                                </button>
                                <button
                                  onClick={() => {
                                    navigate(`/projects/${projectId}/estimates/${estimate.id}`);
                                    setActiveEstimateMenu(null);
                                  }}
                                  className="w-full flex items-center gap-3 px-4 py-3 text-sm text-neutral-700 hover:bg-neutral-50 transition-colors"
                                >
                                  <Eye className="w-4 h-4" />
                                  View Details
                                </button>
                                <button
                                  onClick={() => {
                                    alert('Export functionality would be implemented here');
                                    setActiveEstimateMenu(null);
                                  }}
                                  className="w-full flex items-center gap-3 px-4 py-3 text-sm text-neutral-700 hover:bg-neutral-50 transition-colors"
                                >
                                  <Download className="w-4 h-4" />
                                  Export
                                </button>
                                <button
                                  onClick={() => handleDeleteEstimate(estimate.id)}
                                  className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-600 hover:bg-red-50 transition-colors border-t-2 border-neutral-200"
                                >
                                  <Trash2 className="w-4 h-4" />
                                  Delete
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectDetailsPage;