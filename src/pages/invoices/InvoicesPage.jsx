import React, { useState, useEffect } from "react";
import { Search, Plus, Users, MoreVertical, Loader2, AlertCircle } from "lucide-react";
import { useNavigate } from "../../utils/router";
import { supabase } from "../../utils/supabase";
import { useAuth } from "../../contexts/AuthContext";

const InvoicesPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("draft");
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statusCounts, setStatusCounts] = useState({
    draft: 0,
    scheduled: 0,
    sent: 0,
    paid: 0
  });

  useEffect(() => {
    fetchInvoices();
  }, [user]);

  const fetchInvoices = async () => {
    try {
      setLoading(true);
      setError(null);

      const { data, error: fetchError } = await supabase
        .from('invoices')
        .select(`
          *,
          clients (
            id,
            name,
            email
          )
        `)
        .eq('profile_id', user.id)
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;

      setInvoices(data || []);

      // Calculate counts
      const counts = {
        draft: 0,
        scheduled: 0,
        sent: 0,
        paid: 0
      };

      data?.forEach(invoice => {
        const status = invoice.status?.toLowerCase() || 'draft';
        if (counts.hasOwnProperty(status)) {
          counts[status]++;
        }
      });

      setStatusCounts(counts);
    } catch (err) {
      console.error('Error fetching invoices:', err);
      setError('Failed to load invoices');
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: "draft", label: "Draft", count: statusCounts.draft },
    { id: "scheduled", label: "Scheduled", count: statusCounts.scheduled },
    { id: "sent", label: "Sent", count: statusCounts.sent },
    { id: "paid", label: "Paid", count: statusCounts.paid },
  ];

  const filteredInvoices = invoices.filter((inv) => inv.status === activeTab);

  const getStatusBadge = (status) => {
    const styles = {
      draft: "bg-neutral-100 text-neutral-600",
      scheduled: "bg-secondary-100 text-secondary-700",
      sent: "bg-accent-blue/10 text-accent-blue",
      paid: "bg-primary-100 text-primary-700",
    };
    return styles[status] || styles.draft;
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(amount || 0);
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 text-primary-600 animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20 lg:pb-6">
      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-3xl font-bold text-neutral-900">Invoices</h1>
        <div className="flex items-center gap-3">
          <button className="w-10 h-10 flex items-center justify-center rounded-lg text-neutral-600 hover:bg-neutral-100 transition-colors border border-neutral-200">
            <Search className="w-5 h-5" />
          </button>
          <button
            onClick={() => navigate("/invoices/create")}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-primary-500 to-primary-600 text-white font-semibold rounded-xl shadow-primary hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300"
          >
            <Plus className="w-5 h-5" />
            <span className="hidden sm:inline">New</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all duration-200 ${
              activeTab === tab.id
                ? "bg-primary-50 text-primary-700 shadow-sm"
                : "text-neutral-600 hover:bg-neutral-50"
            }`}
          >
            {tab.label}{" "}
            <span className={activeTab === tab.id ? "" : "text-neutral-400"}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Invoices List */}
      <div className="bg-white rounded-2xl border border-neutral-200 overflow-hidden">
        <div className="divide-y divide-neutral-200">
          {filteredInvoices.length > 0 ? (
            filteredInvoices.map((invoice) => (
              <div
                key={invoice.id}
                onClick={() => navigate(`/invoices/${invoice.id}`)}
                className="p-6 hover:bg-neutral-50 transition-colors cursor-pointer group"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-neutral-900 mb-2 group-hover:text-primary-600 transition-colors">
                      {invoice.title || 'Untitled Invoice'}
                    </h3>
                    {invoice.description && (
                      <p className="text-sm text-neutral-500 mb-2 line-clamp-1">
                        {invoice.description}
                      </p>
                    )}
                    <div className="flex items-center gap-2 text-sm text-neutral-600">
                      <Users className="w-4 h-4" />
                      <span>{invoice.clients?.name || 'No client'}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-sm text-neutral-500 mb-1">
                        {formatDate(invoice.issue_date || invoice.created_at)}
                      </p>
                      <p className="text-xl font-bold text-neutral-900">
                        {formatCurrency(invoice.total)}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <span
                        className={`px-3 py-1 rounded-lg text-xs font-semibold ${getStatusBadge(
                          invoice.status
                        )}`}
                      >
                        {invoice.status?.charAt(0).toUpperCase() + invoice.status?.slice(1)}
                      </span>
                      <button 
                        onClick={(e) => e.stopPropagation()}
                        className="w-8 h-8 flex items-center justify-center rounded-lg text-neutral-400 hover:bg-neutral-100 hover:text-neutral-600 transition-colors opacity-0 group-hover:opacity-100"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="p-12 text-center">
              <div className="w-16 h-16 bg-neutral-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Search className="w-8 h-8 text-neutral-400" />
              </div>
              <p className="text-neutral-600 font-medium">
                No {activeTab} invoices
              </p>
              <p className="text-sm text-neutral-500 mt-1">
                Create your first invoice to get started
              </p>
              <button
                onClick={() => navigate("/invoices/create")}
                className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
              >
                <Plus className="w-4 h-4" />
                Create Invoice
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default InvoicesPage;