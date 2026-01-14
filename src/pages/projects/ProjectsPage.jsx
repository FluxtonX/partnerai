import React, { useEffect, useState } from "react";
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
  Copy,
  Sparkles,
} from "lucide-react";

import { useNavigate } from "../../utils/router";
import { supabase } from "../../utils/supabase";
import { useAuth } from "../../contexts/AuthContext";
import { useChat } from "../../contexts/ChatContext";
import CreateProjectModal from "../../components/modals/CreateProjectModal";

const ProjectsPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { openChat } = useChat();

  const [projects, setProjects] = useState([]);
  const [activeTab, setActiveTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeMenu, setActiveMenu] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  /* -------------------------------- Fetch -------------------------------- */

  useEffect(() => {
    if (user?.id) fetchProjects();
    else setLoading(false);
  }, [user?.id]);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("projects")
        .select("*, clients(id,name)")
        .eq("profile_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setProjects(data || []);
    } catch (err) {
      setError("Failed to load projects");
    } finally {
      setLoading(false);
    }
  };

  /* -------------------------------- Actions -------------------------------- */

  const handleCreateProject = () => {
    setShowCreateModal(true);
  };

  const handleProjectCreated = (project) => {
    // Open chat panel automatically
    openChat(project.id);
    setShowCreateModal(false);
    // Navigate to create estimate page for the new project
    navigate(`/projects/${project.id}/estimates/create?projectName=${encodeURIComponent(project.name)}`);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this project? This action cannot be undone.')) {
      return;
    }
    
    await supabase.from("projects").delete().eq("id", id);
    setActiveMenu(null);
    fetchProjects();
  };

  const handleDuplicate = async (project) => {
    await supabase.from("projects").insert({
      profile_id: user.id,
      name: `${project.name} (Copy)`,
      status: project.status,
      total_amount: project.total_amount,
      client_id: project.client_id,
    });
    setActiveMenu(null);
    fetchProjects();
  };

  const handleArchive = async (id) => {
    await supabase
      .from("projects")
      .update({ status: "archived" })
      .eq("id", id);
    setActiveMenu(null);
    fetchProjects();
  };

  /* -------------------------------- Helpers -------------------------------- */

  const filteredProjects = projects.filter((p) => {
    const matchSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.clients?.name?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchTab =
      activeTab === "all" || p.status?.toLowerCase() === activeTab;

    return matchSearch && matchTab;
  });

  const stats = {
    active: projects.filter((p) =>
      ["lead", "bidding", "approved", "in-progress"].includes(
        p.status?.toLowerCase()
      )
    ).length,
    completed: projects.filter(
      (p) => p.status?.toLowerCase() === "completed"
    ).length,
    value: projects.reduce((sum, p) => sum + (p.total_amount || 0), 0),
  };

  const formatCurrency = (v) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(v || 0);

  const badgeColor = (status) => {
    const map = {
      lead: "bg-blue-100 text-blue-700",
      draft: "bg-neutral-100 text-neutral-700",
      bidding: "bg-yellow-100 text-yellow-700",
      approved: "bg-green-100 text-green-700",
      "in-progress": "bg-primary-100 text-primary-700",
      completed: "bg-emerald-100 text-emerald-700",
      archived: "bg-neutral-100 text-neutral-500",
    };
    return map[status] || map.lead;
  };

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
      <div className="max-w-6xl w-full space-y-8">

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 p-4 rounded-xl flex items-center gap-3">
            <AlertCircle className="text-red-600 w-5 h-5" />
            <p className="text-red-700 text-sm">{error}</p>
            <button onClick={() => setError(null)} className="ml-auto">
              <X className="w-4 h-4 text-red-600" />
            </button>
          </div>
        )}

        {/* Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-neutral-900">Projects</h1>
          <button
            onClick={handleCreateProject}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-xl font-semibold shadow-primary hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300"
          >
            <Plus className="w-5 h-5" />
            New Project
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <StatCard title="Active Projects" value={stats.active} />
          <StatCard title="Completed" value={stats.completed} />
          <StatCard title="Total Value" value={formatCurrency(stats.value)} />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search projects..."
              className="pl-9 pr-4 py-2 border-2 border-neutral-200 rounded-xl focus:border-primary-500 outline-none"
            />
          </div>

          {["all", "lead", "bidding", "approved", "in-progress", "completed", "archived"].map(
            (t) => (
              <button
                key={t}
                onClick={() => setActiveTab(t)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  activeTab === t
                    ? "bg-primary-100 text-primary-700"
                    : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
                }`}
              >
                {t.charAt(0).toUpperCase() + t.slice(1).replace('-', ' ')}
              </button>
            )
          )}
        </div>

        {/* Projects Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredProjects.map((p) => (
            <div
              key={p.id}
              className="bg-white border border-neutral-200 rounded-2xl p-5 hover:shadow-lg transition-all cursor-pointer"
              onClick={() => navigate(`/projects/${p.id}`)}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="font-semibold text-neutral-900 text-lg">{p.name}</h3>
                  <p className="text-sm text-neutral-500 mt-1">
                    {p.clients?.name || "No client"}
                  </p>
                </div>

                <div className="relative" onClick={(e) => e.stopPropagation()}>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveMenu(activeMenu === p.id ? null : p.id);
                    }}
                    className="p-2 hover:bg-neutral-100 rounded-lg transition-colors"
                  >
                    <MoreVertical className="w-5 h-5 text-neutral-400" />
                  </button>

                  {activeMenu === p.id && (
                    <>
                      <div
                        className="fixed inset-0 z-10"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveMenu(null);
                        }}
                      />
                      <div className="absolute right-0 mt-2 w-48 bg-white border border-neutral-200 rounded-xl shadow-xl z-20">
                        <MenuItem icon={Eye} label="View" onClick={() => navigate(`/projects/${p.id}`)} />
                        <MenuItem icon={Edit2} label="Edit" onClick={() => navigate(`/projects/${p.id}`)} />
                        <MenuItem icon={Copy} label="Duplicate" onClick={() => handleDuplicate(p)} />
                        <MenuItem icon={Archive} label="Archive" onClick={() => handleArchive(p.id)} />
                        <MenuItem
                          icon={Trash2}
                          label="Delete"
                          danger
                          onClick={() => handleDelete(p.id)}
                        />
                      </div>
                    </>
                  )}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between">
                <span
                  className={`px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 ${badgeColor(
                    p.status
                  )}`}
                >
                  <Sparkles className="w-3 h-3" />
                  {p.status?.charAt(0).toUpperCase() + p.status?.slice(1).replace('-', ' ')}
                </span>
                <span className="text-lg font-bold text-neutral-900">
                  {formatCurrency(p.total_amount)}
                </span>
              </div>
            </div>
          ))}
        </div>

        {filteredProjects.length === 0 && (
          <div className="text-center py-16">
            <div className="w-16 h-16 bg-neutral-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-neutral-400" />
            </div>
            <p className="text-neutral-500 text-lg">No projects found</p>
            <p className="text-neutral-400 text-sm mt-2">Try adjusting your search or filters</p>
          </div>
        )}
      </div>

      {/* Create Project Modal */}
      <CreateProjectModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onProjectCreated={handleProjectCreated}
      />
    </>
  );
};

/* ------------------------------ Components ------------------------------ */

const StatCard = ({ title, value }) => (
  <div className="bg-white border border-neutral-200 rounded-xl p-6 hover:shadow-md transition-shadow">
    <p className="text-sm text-neutral-600 mb-1">{title}</p>
    <p className="text-3xl font-bold text-neutral-900">{value}</p>
  </div>
);

const MenuItem = ({ icon: Icon, label, onClick, danger }) => (
  <button
    onClick={(e) => {
      e.stopPropagation();
      onClick();
    }}
    className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors ${
      danger
        ? "text-red-600 hover:bg-red-50"
        : "text-neutral-700 hover:bg-neutral-50"
    }`}
  >
    <Icon className="w-4 h-4" />
    {label}
  </button>
);

export default ProjectsPage;