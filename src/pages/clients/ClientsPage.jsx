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
import ClientForm from "../../components/forms/ClientForm"; // Import the shared form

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
        .select(
          `
          *,
          projects (
            id,
            total_amount,
            status
          )
        `
        )
        .eq("profile_id", user.id)
        .order("created_at", { ascending: false });

      if (fetchError) throw fetchError;

      // Calculate project stats for each client
      const clientsWithStats =
        data?.map((client) => ({
          ...client,
          projectCount: client.projects?.length || 0,
          totalValue:
            client.projects?.reduce((sum, p) => sum + (p.total_amount || 0), 0) || 0,
          activeProjects:
            client.projects?.filter((p) =>
              ["lead", "bidding", "approved", "in-progress"].includes(
                p.status?.toLowerCase()
              )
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
    if (
      !window.confirm(
        "Are you sure you want to delete this client? This will not delete their projects."
      )
    ) {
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
  const filteredClients = clients.filter(
    (client) =>
      client.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      client.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      client.phone?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const stats = {
    total: clients.length,
    active: clients.filter((c) => c.activeProjects > 0).length,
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
      <div className="min-h-screen flex items-center justify-center bg-neutral-50">
        <Loader2 className="w-8 h-8 text-primary-600 animate-spin" />
      </div>
    );
  }

  return (
    <>
      <div className="min-h-screen bg-neutral-50 p-6 md:p-8">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Error */}
          {error && (
            <div className="bg-red-50 border-2 border-red-200 rounded-xl p-4 flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
              <p className="text-sm text-red-700 flex-1">{error}</p>
              <button onClick={() => setError(null)} className="ml-auto">
                <X className="w-5 h-5 text-red-600" />
              </button>
            </div>
          )}

          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-neutral-900">Clients</h1>
              <p className="text-neutral-600 mt-1">
                Manage your client relationships
              </p>
            </div>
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
              color="text-primary-600"
            />
            <StatCard
              icon={FileText}
              label="Active Projects"
              value={stats.active}
              color="text-green-600"
            />
            <StatCard
              icon={DollarSign}
              label="Total Value"
              value={formatCurrency(stats.totalValue)}
              color="text-blue-600"
            />
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search clients by name, email, or phone..."
              className="w-full pl-11 pr-4 py-3 border-2 border-neutral-200 rounded-xl focus:border-primary-500 focus:ring-4 focus:ring-primary-100 outline-none transition-all"
            />
          </div>

          {/* Clients Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredClients.map((client) => (
              <div
                key={client.id}
                className="bg-white rounded-xl border-2 border-neutral-200 p-6 hover:border-primary-300 hover:shadow-lg transition-all cursor-pointer group relative"
                onClick={() => navigate(`/clients/${client.id}`)}
              >
                {/* Menu Button */}
                <div
                  className="absolute top-4 right-4 z-10"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveMenu(activeMenu === client.id ? null : client.id);
                    }}
                    className="p-2 hover:bg-neutral-100 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                  >
                    <MoreVertical className="w-5 h-5 text-neutral-600" />
                  </button>

                  {activeMenu === client.id && (
                    <>
                      <div
                        className="fixed inset-0"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveMenu(null);
                        }}
                      />
                      <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border-2 border-neutral-200 py-2 z-20">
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
                          onClick={() => handleDelete(client.id)}
                          danger
                        />
                      </div>
                    </>
                  )}
                </div>

                {/* Client Avatar */}
                <div className="w-16 h-16 bg-gradient-to-br from-primary-400 to-primary-600 rounded-full flex items-center justify-center text-white text-2xl font-bold mb-4">
                  {client.name?.charAt(0)?.toUpperCase() || "?"}
                </div>

                {/* Client Name */}
                <h3 className="text-xl font-bold text-neutral-900 mb-3">
                  {client.name || "Unnamed Client"}
                </h3>

                {/* Contact Info */}
                <div className="space-y-2 mb-4">
                  {client.phone && (
                    <div className="flex items-center gap-2 text-sm text-neutral-600">
                      <Phone className="w-4 h-4" />
                      {client.phone}
                    </div>
                  )}
                  {client.email && (
                    <div className="flex items-center gap-2 text-sm text-neutral-600">
                      <Mail className="w-4 h-4" />
                      {client.email}
                    </div>
                  )}
                  {client.address && (
                    <div className="flex items-center gap-2 text-sm text-neutral-600">
                      <MapPin className="w-4 h-4" />
                      {client.address}
                    </div>
                  )}
                </div>

                {/* Project Stats */}
                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-neutral-200">
                  <div>
                    <p className="text-xs text-neutral-600 mb-1">Projects</p>
                    <p className="text-lg font-bold text-neutral-900">
                      {client.projectCount} ({client.activeProjects} active)
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-neutral-600 mb-1">Total Value</p>
                    <p className="text-lg font-bold text-neutral-900">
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
              <Briefcase className="w-16 h-16 text-neutral-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-neutral-900 mb-2">
                {searchQuery ? "No clients found" : "No clients yet"}
              </h3>
              <p className="text-neutral-600 mb-6">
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
  <div className="bg-white rounded-xl border-2 border-neutral-200 p-6">
    <div className="flex items-center gap-4">
      <div className={`p-3 bg-neutral-50 rounded-lg ${color}`}>
        <Icon className="w-6 h-6" />
      </div>
      <div>
        <p className="text-sm text-neutral-600">{label}</p>
        <p className="text-2xl font-bold text-neutral-900">{value}</p>
      </div>
    </div>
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
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="px-8 py-6 border-b border-neutral-200 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-neutral-900">Add New Client</h2>
            <p className="text-sm text-neutral-600 mt-1">
              Fill in the client details below
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-neutral-100 transition-colors"
          >
            <X className="w-5 h-5 text-neutral-600" />
          </button>
        </div>

        {/* Content */}
        <div className="p-8 overflow-y-auto max-h-[calc(90vh-180px)]">
          <ClientForm
            userId={userId}
            onSuccess={onSuccess}
            onCancel={onClose}
            showCancelButton={true}
          />
        </div>
      </div>
    </div>
  );
};

export default ClientsPage;