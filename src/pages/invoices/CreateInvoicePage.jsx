import React, { useState, useEffect } from 'react';
import { ArrowLeft, MoreVertical, Plus, X, Bold, Italic, List, Upload, Trash2, UserPlus, Loader2, AlertCircle } from 'lucide-react';
import { useNavigate } from '../../utils/router';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../utils/supabase';
import ClientSelectorModal from '../../components/modals/ClientSelectorModal';

const CreateInvoicePage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [viewMode, setViewMode] = useState('invoice');
  const [showClientSelector, setShowClientSelector] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  
  const [invoiceData, setInvoiceData] = useState({
    title: '',
    description: '',
    client: null,
    clientId: null,
    projectId: null,
    dueDate: 'on-completion',
    items: [{ id: 1, name: 'First Item', quantity: 1, unit: 'EA', unitCost: 0, total: 0 }],
    subtotal: 0,
    discount: 0,
    taxRate: 6,
    taxAmount: 0,
    total: 0,
    coverTransactionFees: false,
    termsAndConditions: ''
  });

  const dueDateOptions = [
    { value: 'on-completion', label: 'On completion' },
    { value: 'upon-receipt', label: 'Upon receipt' },
    { value: 'net-15', label: 'Net 15' },
    { value: 'net-30', label: 'Net 30' },
    { value: 'net-60', label: 'Net 60' },
    { value: 'custom', label: 'Custom date' }
  ];

  const addItem = () => {
    const newItem = {
      id: Date.now(),
      name: `Item ${invoiceData.items.length + 1}`,
      quantity: 1,
      unit: 'EA',
      unitCost: 0,
      total: 0
    };
    setInvoiceData(prev => ({
      ...prev,
      items: [...prev.items, newItem]
    }));
  };

  const removeItem = (id) => {
    if (invoiceData.items.length === 1) return;
    setInvoiceData(prev => ({
      ...prev,
      items: prev.items.filter(item => item.id !== id)
    }));
  };

  const updateItem = (id, field, value) => {
    setInvoiceData(prev => {
      const updatedItems = prev.items.map(item => {
        if (item.id === id) {
          const updated = { ...item, [field]: value };
          if (field === 'quantity' || field === 'unitCost') {
            updated.total = parseFloat(updated.quantity) * parseFloat(updated.unitCost);
          }
          return updated;
        }
        return item;
      });

      const subtotal = updatedItems.reduce((sum, item) => sum + (item.total || 0), 0);
      const taxAmount = (subtotal * prev.taxRate) / 100;
      const total = subtotal + taxAmount - (prev.discount || 0);

      return {
        ...prev,
        items: updatedItems,
        subtotal,
        taxAmount,
        total
      };
    });
  };

  const handleClientSelected = (client) => {
    setInvoiceData(prev => ({
      ...prev,
      client: client,
      clientId: client.id
    }));
    setShowClientSelector(false);
  };

  const handleSaveInvoice = async () => {
    try {
      // Validation
      if (!invoiceData.clientId) {
        setError('Please select a client');
        return;
      }

      if (!invoiceData.title.trim()) {
        setError('Please enter an invoice title');
        return;
      }

      if (invoiceData.items.some(item => !item.name.trim())) {
        setError('Please fill in all item names');
        return;
      }

      setSaving(true);
      setError(null);

      // Create invoice
      const { data: invoice, error: invoiceError } = await supabase
        .from('invoices')
        .insert({
          profile_id: user.id,
          client_id: invoiceData.clientId,
          project_id: invoiceData.projectId,
          title: invoiceData.title.trim(),
          description: invoiceData.description.trim(),
          subtotal: invoiceData.subtotal,
          discount: invoiceData.discount,
          tax_rate: invoiceData.taxRate,
          tax_amount: invoiceData.taxAmount,
          total: invoiceData.total,
          amount_paid: 0,
          amount_due: invoiceData.total,
          status: 'draft',
          due_date_type: invoiceData.dueDate,
          cover_transaction_fees: invoiceData.coverTransactionFees,
          terms_and_conditions: invoiceData.termsAndConditions,
          issue_date: new Date().toISOString().split('T')[0]
        })
        .select()
        .single();

      if (invoiceError) throw invoiceError;

      // Create invoice items
      const itemsToInsert = invoiceData.items
        .filter(item => item.name.trim())
        .map((item, index) => ({
          invoice_id: invoice.id,
          name: item.name.trim(),
          quantity: parseFloat(item.quantity) || 0,
          unit: item.unit,
          unit_cost: parseFloat(item.unitCost) || 0,
          total: parseFloat(item.total) || 0,
          sort_order: index
        }));

      if (itemsToInsert.length > 0) {
        const { error: itemsError } = await supabase
          .from('invoice_items')
          .insert(itemsToInsert);

        if (itemsError) throw itemsError;
      }

      // Navigate to invoice details
      navigate(`/invoices/${invoice.id}`);
    } catch (err) {
      console.error('Error saving invoice:', err);
      setError(err.message || 'Failed to save invoice');
      setSaving(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(amount || 0);
  };

  return (
    <>
      <div className="min-h-screen bg-neutral-50 pb-20 lg:pb-6">
        {/* Header */}
        <div className="bg-white border-b border-neutral-200 sticky top-0 z-30">
          <div className="px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/invoices')}
                disabled={saving}
                className="w-10 h-10 flex items-center justify-center rounded-lg text-neutral-600 hover:bg-neutral-100 transition-colors disabled:opacity-50"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h1 className="text-xl font-bold text-neutral-900">New Invoice</h1>
            </div>

            <div className="flex items-center gap-3">
              {/* View Toggle */}
              <div className="flex items-center gap-2 bg-neutral-100 rounded-lg p-1">
                <button
                  onClick={() => setViewMode('invoice')}
                  className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
                    viewMode === 'invoice'
                      ? 'bg-white text-neutral-900 shadow-sm'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  Invoice
                </button>
                <button
                  onClick={() => setViewMode('client')}
                  className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
                    viewMode === 'client'
                      ? 'bg-white text-neutral-900 shadow-sm'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  Client view
                </button>
              </div>

              <button 
                onClick={handleSaveInvoice}
                disabled={saving}
                className="inline-flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-primary-500 to-primary-600 text-white font-semibold rounded-xl shadow-primary hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  'Save Draft'
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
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
          <div className="max-w-5xl mx-auto">
            <div className="bg-white rounded-2xl border border-neutral-200 overflow-hidden">
              {viewMode === 'invoice' ? (
                <div className="p-8 space-y-8">
                  {/* Business Info & Client Selector */}
                  <div className="flex items-start justify-between gap-8">
                    {/* Business Info */}
                    <div className="flex items-start gap-4">
                      <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center shadow-soft flex-shrink-0">
                        <span className="text-white font-bold text-2xl">
                          {user?.businessName?.charAt(0) || 'P'}
                        </span>
                      </div>
                      <div>
                        <h3 className="font-bold text-neutral-900 text-lg">{user?.businessName || 'Your Business'}</h3>
                        <p className="text-neutral-600 text-sm">{user?.email}</p>
                      </div>
                    </div>

                    {/* Client Selector */}
                    {invoiceData.client ? (
                      <div className="flex-1 max-w-md p-6 border-2 border-primary-300 rounded-xl bg-primary-50">
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="text-sm font-semibold text-neutral-600 mb-2">Bill To:</p>
                            <h4 className="font-bold text-neutral-900 mb-1">{invoiceData.client.name}</h4>
                            {invoiceData.client.email && (
                              <p className="text-sm text-neutral-600">{invoiceData.client.email}</p>
                            )}
                            {invoiceData.client.phone && (
                              <p className="text-sm text-neutral-600">{invoiceData.client.phone}</p>
                            )}
                          </div>
                          <button
                            onClick={() => setShowClientSelector(true)}
                            className="text-primary-600 hover:text-primary-700 text-sm font-semibold"
                          >
                            Change
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => setShowClientSelector(true)}
                        className="flex-1 max-w-md min-h-32 border-2 border-dashed border-primary-300 rounded-xl hover:border-primary-500 hover:bg-primary-50 transition-all duration-300 flex items-center justify-center group"
                      >
                        <div className="text-center">
                          <UserPlus className="w-8 h-8 text-primary-600 mx-auto mb-2 group-hover:scale-110 transition-transform" />
                          <span className="text-primary-600 font-semibold">Add Client</span>
                        </div>
                      </button>
                    )}
                  </div>

                  {/* Payment Details */}
                  <div className="space-y-4">
                    <h3 className="font-bold text-neutral-900">Payment details</h3>
                    
                    <input
                      type="text"
                      placeholder="Invoice title (e.g., Kitchen Renovation)"
                      value={invoiceData.title}
                      onChange={(e) => setInvoiceData(prev => ({ ...prev, title: e.target.value }))}
                      className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl focus:border-primary-500 focus:outline-none transition-colors"
                    />

                    <textarea
                      placeholder="Description (optional)"
                      value={invoiceData.description}
                      onChange={(e) => setInvoiceData(prev => ({ ...prev, description: e.target.value }))}
                      className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl focus:border-primary-500 focus:outline-none resize-none transition-colors"
                      rows="3"
                    />

                    {/* Due Date */}
                    <div>
                      <label className="text-sm text-neutral-600 mb-2 block">Due date</label>
                      <select
                        value={invoiceData.dueDate}
                        onChange={(e) => setInvoiceData(prev => ({ ...prev, dueDate: e.target.value }))}
                        className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl focus:border-primary-500 focus:outline-none transition-colors"
                      >
                        {dueDateOptions.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Items Table */}
                  <div className="border-2 border-neutral-200 rounded-xl overflow-hidden">
                    <table className="w-full">
                      <thead className="bg-neutral-50">
                        <tr>
                          <th className="text-left px-4 py-3 text-sm font-semibold text-neutral-600">Item</th>
                          <th className="text-center px-4 py-3 text-sm font-semibold text-neutral-600">Quantity</th>
                          <th className="text-center px-4 py-3 text-sm font-semibold text-neutral-600">Unit cost</th>
                          <th className="text-right px-4 py-3 text-sm font-semibold text-neutral-600">Total</th>
                          <th className="w-10"></th>
                        </tr>
                      </thead>
                      <tbody>
                        {invoiceData.items.map((item, index) => (
                          <tr key={item.id} className="border-t border-neutral-200">
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2">
                                <span className="text-neutral-400 text-sm">{index + 1}</span>
                                <input
                                  type="text"
                                  value={item.name}
                                  onChange={(e) => updateItem(item.id, 'name', e.target.value)}
                                  placeholder="Item name"
                                  className="flex-1 px-2 py-1 border border-neutral-200 rounded focus:border-primary-500 focus:outline-none"
                                />
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2 justify-center">
                                <input
                                  type="number"
                                  value={item.quantity}
                                  onChange={(e) => updateItem(item.id, 'quantity', e.target.value)}
                                  className="w-16 px-2 py-1 border border-neutral-200 rounded text-center focus:border-primary-500 focus:outline-none"
                                  min="0"
                                  step="0.01"
                                />
                                <select
                                  value={item.unit}
                                  onChange={(e) => updateItem(item.id, 'unit', e.target.value)}
                                  className="px-2 py-1 border border-neutral-200 rounded focus:border-primary-500 focus:outline-none"
                                >
                                  <option>EA</option>
                                  <option>HR</option>
                                  <option>SQ FT</option>
                                  <option>LF</option>
                                  <option>DAY</option>
                                </select>
                              </div>
                            </td>
                            <td className="px-4 py-3 text-center">
                              <input
                                type="number"
                                value={item.unitCost}
                                onChange={(e) => updateItem(item.id, 'unitCost', e.target.value)}
                                className="w-24 px-2 py-1 border border-neutral-200 rounded text-center focus:border-primary-500 focus:outline-none"
                                min="0"
                                step="0.01"
                              />
                            </td>
                            <td className="px-4 py-3 text-right font-semibold">
                              {formatCurrency(item.total)}
                            </td>
                            <td className="px-4 py-3">
                              {invoiceData.items.length > 1 && (
                                <button
                                  onClick={() => removeItem(item.id)}
                                  className="w-8 h-8 flex items-center justify-center rounded hover:bg-red-50 hover:text-red-600 transition-colors"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <div className="border-t border-neutral-200 p-4">
                      <button
                        onClick={addItem}
                        className="flex items-center gap-2 text-primary-600 hover:text-primary-700 font-medium"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Add item</span>
                      </button>
                    </div>
                  </div>

                  {/* Totals */}
                  <div className="flex justify-end">
                    <div className="w-full max-w-sm space-y-3">
                      <div className="flex items-center justify-between text-neutral-600">
                        <span>Subtotal</span>
                        <span className="font-semibold">{formatCurrency(invoiceData.subtotal)}</span>
                      </div>
                      <div className="flex items-center justify-between text-neutral-600">
                        <span>Tax ({invoiceData.taxRate}%)</span>
                        <span className="font-semibold">{formatCurrency(invoiceData.taxAmount)}</span>
                      </div>
                      <div className="flex items-center justify-between text-xl font-bold text-neutral-900 pt-3 border-t-2 border-neutral-200">
                        <span>Total</span>
                        <span>{formatCurrency(invoiceData.total)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                /* Client View */
                <div className="p-8 space-y-6 bg-neutral-50">
                  <div className="bg-white rounded-xl p-8 shadow-sm">
                    <div className="text-center mb-8">
                      <h2 className="text-2xl font-bold text-neutral-900 mb-2">Invoice Preview</h2>
                      <p className="text-neutral-600">This is how your client will see the invoice</p>
                    </div>

                    <div className="space-y-6">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center shadow-soft mb-4">
                            <span className="text-white font-bold text-2xl">
                              {user?.businessName?.charAt(0) || 'P'}
                            </span>
                          </div>
                          <h3 className="font-bold text-neutral-900">{user?.businessName || 'Your Business'}</h3>
                          <p className="text-neutral-600 text-sm">{user?.email}</p>
                        </div>
                        {invoiceData.client && (
                          <div className="text-right">
                            <p className="font-semibold text-neutral-900 mb-1">Bill To:</p>
                            <p className="text-neutral-600">{invoiceData.client.name}</p>
                          </div>
                        )}
                      </div>

                      {invoiceData.title && (
                        <h3 className="text-xl font-bold text-neutral-900">{invoiceData.title}</h3>
                      )}

                      <div className="border-t-2 border-neutral-200 pt-4">
                        <div className="flex justify-between text-neutral-600 mb-2">
                          <span>Subtotal</span>
                          <span className="font-semibold">{formatCurrency(invoiceData.subtotal)}</span>
                        </div>
                        <div className="flex justify-between text-neutral-600 mb-4">
                          <span>Tax ({invoiceData.taxRate}%)</span>
                          <span className="font-semibold">{formatCurrency(invoiceData.taxAmount)}</span>
                        </div>
                        <div className="flex justify-between text-2xl font-bold text-neutral-900 pt-4 border-t-2 border-neutral-200">
                          <span>Total</span>
                          <span>{formatCurrency(invoiceData.total)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Client Selector Modal */}
      <ClientSelectorModal
        isOpen={showClientSelector}
        onClose={() => setShowClientSelector(false)}
        onClientSelected={handleClientSelected}
      />
    </>
  );
};

export default CreateInvoicePage;