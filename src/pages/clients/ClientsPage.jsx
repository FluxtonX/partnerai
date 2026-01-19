import React, { useState, useEffect } from "react";
import {
  Plus,
  Search,
  MoreVertical,
  Loader2,
  AlertCircle,
  X,
  Eye,
  Edit2,
  Trash2,
  Archive,
  Phone,
  Mail,
  MapPin,
  Briefcase,
  DollarSign,
  FileText,
} from "lucide-react";
import { useNavigate } from "../../utils/router";
import { supabase } from "../../utils/supabase";
import { useAuth } from "../../contexts/AuthContext";

const ClientsPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [clients, setClients] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeMenu, setActiveMenu] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);

  /* -------------------------------- Fetch -------------------------------- */

  useEffect(() => {
    if (user?.id) fetchClients();
    else setLoading(false);
  }, [user?.id]);

  const fetchClients = async () => {
    try {
      setLoading(true);
      setError(null);

      const { data, error: fetchError } = await supabase
        .from("clients")
        .select(`
          *,
          projects (
            id,
            total_amount,
            status
          )
        `)
        .eq("profile_id", user.id)
        .order("created_at", { ascending: false });

      if (fetchError) throw fetchError;

      // Calculate project stats for each client
      const clientsWithStats = data?.map(client => ({
        ...client,
        projectCount: client.projects?.length || 0,
        totalValue: client.projects?.reduce((sum, p) => sum + (p.total_amount || 0), 0) || 0,
        activeProjects: client.projects?.filter(p => 
          ["lead", "bidding", "approved", "in-progress"].includes(p.status?.toLowerCase())
        ).length || 0,
      })) || [];

      setClients(clientsWithStats);
    } catch (err) {
      console.error("Error fetching clients:", err);
      setError("Failed to load clients");
    } finally {
      setLoading(false);
    }
  };

  /* -------------------------------- Actions -------------------------------- */

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this client? This will not delete their projects.")) {
      return;
    }

    try {
      const { error } = await supabase.from("clients").delete().eq("id", id);
      if (error) throw error;
      
      setActiveMenu(null);
      fetchClients();
    } catch (err) {
      console.error("Error deleting client:", err);
      alert("Failed to delete client");
    }
  };

  const handleArchive = async (id) => {
    try {
      // You can add an 'archived' field to your clients table if needed
      // For now, we'll just close the menu
      setActiveMenu(null);
      alert("Archive functionality can be added to your database schema");
    } catch (err) {
      console.error("Error archiving client:", err);
    }
  };

  /* -------------------------------- Helpers -------------------------------- */

  const filteredClients = clients.filter((client) =>
    client.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    client.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    client.phone?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const stats = {
    total: clients.length,
    active: clients.filter(c => c.activeProjects > 0).length,
    totalValue: clients.reduce((sum, c) => sum + (c.totalValue || 0), 0),
  };

  const formatCurrency = (value) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value || 0);

  /* -------------------------------- UI -------------------------------- */

  if (loading) {
    return (
      <div className="h-64 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
      </div>
    );
  }

  return (
    <>
      <div className="space-y-6 pb-20 lg:pb-6">
        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 p-4 rounded-xl flex items-center gap-3">
            <AlertCircle className="text-red-600 w-5 h-5 flex-shrink-0" />
            <p className="text-red-700 text-sm">{error}</p>
            <button onClick={() => setError(null)} className="ml-auto">
              <X className="w-4 h-4 text-red-600" />
            </button>
          </div>
        )}

        {/* Header */}
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-3xl font-bold text-neutral-900">Clients</h1>
          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-xl font-semibold shadow-primary hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300"
          >
            <Plus className="w-5 h-5" />
            Add Client
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <StatCard
            icon={Briefcase}
            label="Total Clients"
            value={stats.total}
            color="from-primary-500 to-primary-600"
          />
          <StatCard
            icon={FileText}
            label="Active Clients"
            value={stats.active}
            color="from-secondary-500 to-secondary-600"
          />
          <StatCard
            icon={DollarSign}
            label="Total Project Value"
            value={formatCurrency(stats.totalValue)}
            color="from-accent-purple to-accent-blue"
          />
        </div>

        {/* Search */}
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search clients by name, email, or phone..."
            className="w-full pl-11 pr-4 py-3 border-2 border-neutral-200 rounded-xl focus:border-primary-500 focus:ring-4 focus:ring-primary-100 outline-none transition-all"
          />
        </div>

        {/* Clients Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredClients.map((client) => (
            <div
              key={client.id}
              className="bg-white border border-neutral-200 rounded-2xl p-6 hover:shadow-lg hover:border-primary-200 transition-all cursor-pointer group relative"
              onClick={() => navigate(`/clients/${client.id}`)}
            >
              {/* Menu Button */}
              <div className="absolute top-4 right-4" onClick={(e) => e.stopPropagation()}>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveMenu(activeMenu === client.id ? null : client.id);
                  }}
                  className="p-2 hover:bg-neutral-100 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                >
                  <MoreVertical className="w-5 h-5 text-neutral-400" />
                </button>

                {activeMenu === client.id && (
                  <>
                    <div
                      className="fixed inset-0 z-10"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveMenu(null);
                      }}
                    />
                    <div className="absolute right-0 mt-2 w-48 bg-white border border-neutral-200 rounded-xl shadow-xl z-20">
                      <MenuItem
                        icon={Eye}
                        label="View Details"
                        onClick={() => navigate(`/clients/${client.id}`)}
                      />
                      <MenuItem
                        icon={Edit2}
                        label="Edit Client"
                        onClick={() => alert("Edit modal coming soon")}
                      />
                      <MenuItem
                        icon={Archive}
                        label="Archive"
                        onClick={() => handleArchive(client.id)}
                      />
                      <MenuItem
                        icon={Trash2}
                        label="Delete"
                        danger
                        onClick={() => handleDelete(client.id)}
                      />
                    </div>
                  </>
                )}
              </div>

              {/* Client Avatar */}
              <div className="w-14 h-14 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center mb-4 shadow-soft">
                <span className="text-white font-bold text-xl">
                  {client.name?.charAt(0)?.toUpperCase() || "?"}
                </span>
              </div>

              {/* Client Name */}
              <h3 className="font-bold text-neutral-900 text-lg mb-3 group-hover:text-primary-600 transition-colors">
                {client.name || "Unnamed Client"}
              </h3>

              {/* Contact Info */}
              <div className="space-y-2 mb-4">
                {client.phone && (
                  <div className="flex items-center gap-2 text-sm text-neutral-600">
                    <Phone className="w-4 h-4 flex-shrink-0" />
                    <span className="truncate">{client.phone}</span>
                  </div>
                )}
                {client.email && (
                  <div className="flex items-center gap-2 text-sm text-neutral-600">
                    <Mail className="w-4 h-4 flex-shrink-0" />
                    <span className="truncate">{client.email}</span>
                  </div>
                )}
                {client.address && (
                  <div className="flex items-center gap-2 text-sm text-neutral-600">
                    <MapPin className="w-4 h-4 flex-shrink-0" />
                    <span className="truncate">{client.address}</span>
                  </div>
                )}
              </div>

              {/* Project Stats */}
              <div className="pt-4 border-t border-neutral-200 flex items-center justify-between">
                <div>
                  <p className="text-xs text-neutral-500 mb-1">Projects</p>
                  <p className="font-semibold text-neutral-900">
                    {client.projectCount} ({client.activeProjects} active)
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-neutral-500 mb-1">Total Value</p>
                  <p className="font-bold text-primary-600">
                    {formatCurrency(client.totalValue)}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {filteredClients.length === 0 && !loading && (
          <div className="text-center py-16">
            <div className="w-16 h-16 bg-neutral-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Briefcase className="w-8 h-8 text-neutral-400" />
            </div>
            <p className="text-neutral-600 text-lg font-medium">
              {searchQuery ? "No clients found" : "No clients yet"}
            </p>
            <p className="text-sm text-neutral-500 mt-2">
              {searchQuery
                ? "Try adjusting your search"
                : "Add your first client to get started"}
            </p>
            {!searchQuery && (
              <button
                onClick={() => setShowAddModal(true)}
                className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
              >
                <Plus className="w-4 h-4" />
                Add Client
              </button>
            )}
          </div>
        )}
      </div>

      {/* Add Client Modal */}
      {showAddModal && (
        <AddClientModal
          onClose={() => setShowAddModal(false)}
          onSuccess={() => {
            setShowAddModal(false);
            fetchClients();
          }}
          userId={user.id}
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

const MenuItem = ({ icon: Icon, label, onClick, danger }) => (
  <button
    onClick={(e) => {
      e.stopPropagation();
      onClick();
    }}
    className={`w-full flex items-center gap-3 px-4 py-3 text-sm transition-colors ${
      danger
        ? "text-red-600 hover:bg-red-50"
        : "text-neutral-700 hover:bg-neutral-50"
    }`}
  >
    <Icon className="w-4 h-4" />
    {label}
  </button>
);

const AddClientModal = ({ onClose, onSuccess, userId }) => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    referral_source: "",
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
      const { error } = await supabase.from("clients").insert([
        {
          ...formData,
          profile_id: userId,
        },
      ]);

      if (error) throw error;
      onSuccess();
    } catch (err) {
      console.error("Error creating client:", err);
      alert("Failed to create client");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-md w-full p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-neutral-900">Add New Client</h2>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-neutral-400 hover:bg-neutral-100 transition-colors"
          >
            <X className="w-5 h-5" />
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
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="John Doe"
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
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="john@example.com"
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
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              placeholder="(555) 123-4567"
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
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              placeholder="123 Main St, City, State"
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
              placeholder="Google, Friend, etc."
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
              {saving ? "Creating..." : "Create Client"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ClientsPage;