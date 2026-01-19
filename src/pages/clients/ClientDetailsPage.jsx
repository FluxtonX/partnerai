import { useState, useEffect } from "react";
import { useNavigate, useParams } from "../../utils/router";
import { supabase } from "../../utils/supabase";
import { useAuth } from "../../contexts/AuthContext";
import {
  ArrowLeft,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  FileText,
  Activity,
  MoreVertical,
  Edit2,
  Trash2,
  Plus,
  DollarSign,
  Clock,
  CheckCircle,
  Loader2,
  AlertCircle,
  TrendingUp,
} from "lucide-react";

const ClientDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [client, setClient] = useState(null);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);

  const handleBack = () => {
    navigate("/clients");
  };

  useEffect(() => {
    if (user && id) {
      fetchClientDetails();
    }
  }, [user, id]);

  const fetchClientDetails = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch client
      const { data: clientData, error: clientError } = await supabase
        .from("clients")
        .select("*")
        .eq("id", id)
        .eq("profile_id", user.id)
        .single();

      if (clientError) throw clientError;
      if (!clientData) {
        setError("Client not found");
        setLoading(false);
        return;
      }

      setClient(clientData);

      // Fetch projects for this client
      const { data: projectsData, error: projectsError } = await supabase
        .from("projects")
        .select("*")
        .eq("client_id", id)
        .eq("profile_id", user.id)
        .order("created_at", { ascending: false });

      if (projectsError) throw projectsError;
      setProjects(projectsData || []);

      setLoading(false);
    } catch (err) {
      console.error("Error fetching client details:", err);
      setError(err.message);
      setLoading(false);
    }
  };

  const handleDeleteClient = async () => {
    if (!window.confirm(
      "Are you sure you want to delete this client? Their projects will remain but won't be linked to a client."
    )) {
      return;
    }

    try {
      const { error } = await supabase.from("clients").delete().eq("id", id);
      if (error) throw error;
      navigate("/clients");
    } catch (err) {
      console.error("Error deleting client:", err);
      alert("Failed to delete client");
    }
  };

  // Calculate stats
  const stats = {
    totalProjects: projects.length,
    activeProjects: projects.filter((p) =>
      ["lead", "bidding", "approved", "in-progress"].includes(p.status?.toLowerCase())
    ).length,
    completedProjects: projects.filter(
      (p) => p.status?.toLowerCase() === "completed"
    ).length,
    totalValue: projects.reduce((sum, p) => sum + (p.total_amount || 0), 0),
  };

  const formatCurrency = (value) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
    }).format(value || 0);

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const getStatusBadge = (status) => {
    const styles = {
      lead: "bg-blue-100 text-blue-700",
      draft: "bg-neutral-100 text-neutral-700",
      bidding: "bg-yellow-100 text-yellow-700",
      approved: "bg-green-100 text-green-700",
      "in-progress": "bg-primary-100 text-primary-700",
      completed: "bg-emerald-100 text-emerald-700",
      archived: "bg-neutral-100 text-neutral-500",
    };
    return styles[status?.toLowerCase()] || styles.lead;
  };

  // Loading state
  if (loading) {
    return (
      <div className="h-64 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary-600 animate-spin" />
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="p-6 text-center">
        <AlertCircle className="w-12 h-12 text-red-600 mx-auto mb-4" />
        <p className="text-red-600 font-medium mb-4">Error: {error}</p>
        <button
          onClick={handleBack}
          className="px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600"
        >
          Back to Clients
        </button>
      </div>
    );
  }

  // Not found state
  if (!client) {
    return (
      <div className="p-6 text-center">
        <AlertCircle className="w-12 h-12 text-neutral-400 mx-auto mb-4" />
        <p className="text-neutral-600 font-medium mb-4">Client not found</p>
        <button
          onClick={handleBack}
          className="px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600"
        >
          Back to Clients
        </button>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-6 pb-20 lg:pb-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <button
              onClick={handleBack}
              className="w-10 h-10 flex items-center justify-center rounded-lg text-neutral-600 hover:bg-neutral-100 transition-colors border border-neutral-200"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-4">
              {/* Client Avatar */}
              <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center shadow-soft">
                <span className="text-white font-bold text-2xl">
                  {client.name?.charAt(0)?.toUpperCase() || "?"}
                </span>
              </div>

              <div>
                <h1 className="text-3xl font-bold text-neutral-900">
                  {client.name}
                </h1>
                <p className="text-neutral-500 mt-1">
                  Member since {formatDate(client.created_at)}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowEditModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-white text-neutral-700 font-semibold rounded-xl border-2 border-neutral-200 hover:border-primary-500 hover:text-primary-600 transition-all duration-300"
            >
              <Edit2 className="w-5 h-5" />
              <span>Edit</span>
            </button>

            <button
              onClick={handleDeleteClient}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-white text-red-600 font-semibold rounded-xl border-2 border-neutral-200 hover:border-red-500 hover:bg-red-50 transition-all duration-300"
            >
              <Trash2 className="w-5 h-5" />
              <span>Delete</span>
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            icon={Briefcase}
            label="Total Projects"
            value={stats.totalProjects}
            color="from-primary-500 to-primary-600"
          />
          <StatCard
            icon={Clock}
            label="Active Projects"
            value={stats.activeProjects}
            color="from-secondary-500 to-secondary-600"
          />
          <StatCard
            icon={CheckCircle}
            label="Completed"
            value={stats.completedProjects}
            color="from-emerald-500 to-emerald-600"
          />
          <StatCard
            icon={DollarSign}
            label="Total Value"
            value={formatCurrency(stats.totalValue)}
            color="from-accent-purple to-accent-blue"
          />
        </div>

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Client Information Card */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl border border-neutral-200 overflow-hidden">
              <div className="p-6 border-b border-neutral-200">
                <h3 className="font-bold text-neutral-900 text-lg">
                  Contact Information
                </h3>
              </div>

              <div className="p-6 space-y-4">
                {/* Phone */}
                {client.phone && (
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-primary-50 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Phone className="w-5 h-5 text-primary-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs text-neutral-500 mb-1">Phone</p>
                      <p className="text-neutral-900 font-medium">
                        {client.phone}
                      </p>
                    </div>
                  </div>
                )}

                {/* Email */}
                {client.email && (
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-primary-50 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Mail className="w-5 h-5 text-primary-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs text-neutral-500 mb-1">Email</p>
                      <p className="text-neutral-900 font-medium break-all">
                        {client.email}
                      </p>
                    </div>
                  </div>
                )}

                {/* Address */}
                {client.address && (
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-primary-50 rounded-lg flex items-center justify-center flex-shrink-0">
                      <MapPin className="w-5 h-5 text-primary-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs text-neutral-500 mb-1">Address</p>
                      <p className="text-neutral-900 font-medium">
                        {client.address}
                      </p>
                    </div>
                  </div>
                )}

                {/* Referral Source */}
                {client.referral_source && (
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-primary-50 rounded-lg flex items-center justify-center flex-shrink-0">
                      <TrendingUp className="w-5 h-5 text-primary-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs text-neutral-500 mb-1">
                        Referral Source
                      </p>
                      <p className="text-neutral-900 font-medium">
                        {client.referral_source}
                      </p>
                    </div>
                  </div>
                )}

                {/* Show message if no contact info */}
                {!client.phone && !client.email && !client.address && (
                  <div className="text-center py-8">
                    <p className="text-neutral-500 text-sm">
                      No contact information available
                    </p>
                    <button
                      onClick={() => setShowEditModal(true)}
                      className="mt-3 text-primary-600 font-semibold hover:text-primary-700 transition-colors text-sm"
                    >
                      Add contact details
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Projects List */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl border border-neutral-200 overflow-hidden">
              <div className="p-6 border-b border-neutral-200 flex items-center justify-between">
                <h3 className="font-bold text-neutral-900 text-lg">
                  Projects ({projects.length})
                </h3>
                <button
                  onClick={() => navigate("/projects/create")}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  New Project
                </button>
              </div>

              <div className="divide-y divide-neutral-200">
                {projects.length > 0 ? (
                  projects.map((project) => (
                    <div
                      key={project.id}
                      onClick={() => navigate(`/projects/${project.id}`)}
                      className="p-6 hover:bg-neutral-50 transition-colors cursor-pointer group"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <h4 className="font-semibold text-neutral-900 mb-2 group-hover:text-primary-600 transition-colors">
                            {project.name}
                          </h4>
                          <div className="flex items-center gap-3 flex-wrap">
                            <span
                              className={`px-3 py-1 rounded-lg text-xs font-semibold ${getStatusBadge(
                                project.status
                              )}`}
                            >
                              {project.status
                                ?.charAt(0)
                                .toUpperCase() +
                                project.status?.slice(1).replace("-", " ")}
                            </span>
                            <span className="text-sm text-neutral-500">
                              {formatDate(project.created_at)}
                            </span>
                          </div>
                        </div>

                        <div className="text-right">
                          <p className="text-xl font-bold text-neutral-900">
                            {formatCurrency(project.total_amount)}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-12 text-center">
                    <div className="w-16 h-16 bg-neutral-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                      <FileText className="w-8 h-8 text-neutral-400" />
                    </div>
                    <p className="text-neutral-600 font-medium">
                      No projects yet
                    </p>
                    <p className="text-sm text-neutral-500 mt-1 mb-4">
                      Create a project for this client to get started
                    </p>
                    <button
                      onClick={() => navigate("/projects/create")}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                      Create Project
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Client Modal */}
      {showEditModal && (
        <EditClientModal
          client={client}
          onClose={() => setShowEditModal(false)}
          onSuccess={() => {
            setShowEditModal(false);
            fetchClientDetails();
          }}
        />
      )}
    </>
  );
};

/* ------------------------------ Components ------------------------------ */

const StatCard = ({ icon: Icon, label, value, color }) => (
  <div className="bg-white border border-neutral-200 rounded-xl p-6 hover:shadow-md transition-shadow">
    <div className="flex items-start justify-between mb-3">
      <div
        className={`w-12 h-12 bg-gradient-to-br ${color} rounded-xl flex items-center justify-center shadow-soft`}
      >
        <Icon className="w-6 h-6 text-white" />
      </div>
    </div>
    <p className="text-sm text-neutral-600 mb-1">{label}</p>
    <p className="text-2xl font-bold text-neutral-900">{value}</p>
  </div>
);

const EditClientModal = ({ client, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    name: client.name || "",
    email: client.email || "",
    phone: client.phone || "",
    address: client.address || "",
    referral_source: client.referral_source || "",
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      alert("Client name is required");
      return;
    }

    setSaving(true);
    try {
      const { error } = await supabase
        .from("clients")
        .update(formData)
        .eq("id", client.id);

      if (error) throw error;
      onSuccess();
    } catch (err) {
      console.error("Error updating client:", err);
      alert("Failed to update client");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-md w-full p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-neutral-900">Edit Client</h2>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-neutral-400 hover:bg-neutral-100 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-neutral-700 mb-2">
              Client Name *
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl focus:border-primary-500 focus:ring-4 focus:ring-primary-100 outline-none transition-all"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-neutral-700 mb-2">
              Email
            </label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl focus:border-primary-500 focus:ring-4 focus:ring-primary-100 outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-neutral-700 mb-2">
              Phone
            </label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) =>
                setFormData({ ...formData, phone: e.target.value })
              }
              className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl focus:border-primary-500 focus:ring-4 focus:ring-primary-100 outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-neutral-700 mb-2">
              Address
            </label>
            <input
              type="text"
              value={formData.address}
              onChange={(e) =>
                setFormData({ ...formData, address: e.target.value })
              }
              className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl focus:border-primary-500 focus:ring-4 focus:ring-primary-100 outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-neutral-700 mb-2">
              Referral Source
            </label>
            <input
              type="text"
              value={formData.referral_source}
              onChange={(e) =>
                setFormData({ ...formData, referral_source: e.target.value })
              }
              className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl focus:border-primary-500 focus:ring-4 focus:ring-primary-100 outline-none transition-all"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 px-4 border-2 border-neutral-200 rounded-xl text-neutral-700 font-semibold hover:bg-neutral-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 py-3 px-4 bg-gradient-to-r from-primary-500 to-primary-600 text-white font-semibold rounded-xl shadow-primary hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ClientDetailsPage;