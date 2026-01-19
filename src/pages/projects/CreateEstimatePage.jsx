import React, { useState, useEffect, useCallback } from "react";
import {
  ArrowLeft,
  Plus,
  Trash2,
  Loader2,
  AlertCircle,
  X,
  Save,
} from "lucide-react";
import { useNavigate, useParams } from "../../utils/router";
import { supabase } from "../../utils/supabase";
import { useAuth } from "../../contexts/AuthContext";
import CostTypeDropdown from "../../components/estimate/CostTypeDropdown";
import { useChat } from "../../contexts/ChatContext";
import UnitDropdown from "../../components/estimate/UnitDropdown";

const CreateEstimatePage = () => {
  const navigate = useNavigate();
  const { id: projectId, estimateId } = useParams();
  const { user } = useAuth();
 
  const { openChat, setOnEstimateGenerated } = useChat();
  
  // Determine if we're in edit mode
  const isEditMode = !!estimateId;

  const urlParams = new URLSearchParams(window.location.search);
  const projectName = urlParams.get("projectName") || "Untitled project";

  const [estimateName, setEstimateName] = useState(
    isEditMode ? "" : `${projectName} estimate`
  );
  const [items, setItems] = useState([
    {
      id: 1,
      item: "",
      quantity: 1,
      unit: "EA",
      unitCost: 0,
      costType: "Material",
      builderCost: 0,
      markup: 0,
      clientCost: 0,
    },
  ]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
  console.log("CURRENT ITEMS STATE:", items);
}, [items]);


  // Handler for AI-generated estimates
// Handler for AI-generated estimates - wrapped in useCallback
// const handleAIEstimateGenerated = useCallback((aiItems) => {
//   console.log("RAW AI DATA RECEIVED:", aiItems);

//   if (!Array.isArray(aiItems)) {
//     aiItems = aiItems?.items || aiItems?.estimateItems || [];
//   }

//   if (!Array.isArray(aiItems) || aiItems.length === 0) {
//     setError("AI did not return valid items. Try again.");
//     return;
//   }

//   const formattedItems = aiItems.map((item, index) => {
//     const quantity = Number(item.quantity || item.qty || 0);
//     const unitCost = Number(item.unitCost || item.rate || 0);
//     const markup = Number(item.markup || 0);

//     const builderCost = quantity * unitCost;
//     const clientCost = builderCost * (1 + markup / 100);

//     return {
//       id: Date.now() + index,
//       item: item.item || item.description || "",
//       quantity,
//       unit: item.unit || "EA",
//       unitCost,
//       costType: item.costType || item.type || "Material",
//       builderCost,
//       markup,
//       clientCost,
//     };
//   });

//   setItems(formattedItems);
//   setError(null);

//   console.log("POPULATED FORM ITEMS:", formattedItems);
// }, []); 

// Handler for AI-generated estimates - wrapped in useCallback
const handleAIEstimateGenerated = useCallback((aiItems) => {
  console.log("🔵 CALLBACK TRIGGERED - handleAIEstimateGenerated called");
  console.log("🔵 RAW AI DATA RECEIVED:", aiItems);
  console.log("🔵 Current items state before update:", items);

  if (!Array.isArray(aiItems)) {
    console.log("🟡 Converting aiItems to array from:", aiItems);
    aiItems = aiItems?.items || aiItems?.estimateItems || [];
  }

  if (!Array.isArray(aiItems) || aiItems.length === 0) {
    console.log("🔴 ERROR: Invalid items array:", aiItems);
    setError("AI did not return valid items. Try again.");
    return;
  }

  console.log("🟢 Processing", aiItems.length, "items");

  const formattedItems = aiItems.map((item, index) => {
    const quantity = Number(item.quantity || item.qty || 0);
    const unitCost = Number(item.unitCost || item.rate || 0);
    const markup = Number(item.markup || 0);

    const builderCost = quantity * unitCost;
    const clientCost = builderCost * (1 + markup / 100);

    const formatted = {
      id: Date.now() + index,
      item: item.item || item.description || "",
      quantity,
      unit: item.unit || "EA",
      unitCost,
      costType: item.costType || item.type || "Material",
      builderCost,
      markup,
      clientCost,
    };
    
    console.log("🟢 Formatted item", index + 1, ":", formatted);
    return formatted;
  });

  console.log("🟢 About to call setItems with:", formattedItems);
  setItems(formattedItems);
  setError(null);

  console.log("✅ ITEMS STATE UPDATED - Form should populate now");
}, []); // Empty dependencies since it only uses setItems and setError which are stable
  
// Setup chat when component mounts (only for new estimates)
// Setup chat when component mounts (only for new estimates)
useEffect(() => {
  console.log("🔷 Setup useEffect triggered");
  console.log("🔷 projectId:", projectId, "isEditMode:", isEditMode);
  
  if (projectId && !isEditMode) {
    console.log("🔷 Registering handleAIEstimateGenerated callback");
    console.log("🔷 Callback function:", handleAIEstimateGenerated);
    
    setOnEstimateGenerated(handleAIEstimateGenerated);
    openChat(projectId);
    
    console.log("✅ Callback registered and chat opened");
  }

  return () => {
    console.log("🔷 Cleanup: Unregistering callback");
    setOnEstimateGenerated(null);
  };
}, [projectId, isEditMode, handleAIEstimateGenerated, setOnEstimateGenerated, openChat]);
  useEffect(() => {
    if (!user?.id || !projectId) {
      setLoading(false);
      return;
    }

    if (isEditMode && estimateId) {
      fetchEstimateData();
    } else {
      verifyProject();
    }
  }, [estimateId, projectId, user?.id, isEditMode]);




  const fetchEstimateData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch estimate details
      const { data: estimateData, error: estimateError } = await supabase
        .from("estimates")
        .select("*")
        .eq("id", estimateId)
        .eq("profile_id", user.id)
        .single();

      if (estimateError) {
        if (estimateError.code === "PGRST116") {
          throw new Error("Estimate not found");
        }
        throw estimateError;
      }

      if (!estimateData) {
        throw new Error("Estimate not found");
      }

      setEstimateName(estimateData.name || "Untitled Estimate");

      // Fetch estimate items
      const { data: itemsData, error: itemsError } = await supabase
        .from("estimate_items")
        .select("*")
        .eq("estimate_id", estimateId);

      if (itemsError) throw itemsError;

      // Transform database items to component state format
      if (itemsData && itemsData.length > 0) {
        const formattedItems = itemsData.map((item, index) => ({
          id: item.id || Date.now() + index,
          item: item.item || "",
          quantity: item.quantity || 0,
          unit: item.unit || "EA",
          unitCost: item.unit_cost || 0,
          costType: item.cost_type || "Material",
          builderCost: item.builder_cost || 0,
          markup: item.markup || 0,
          clientCost: item.client_cost || 0,
        }));
        setItems(formattedItems);
      } else {
        // If no items, set default empty item
        setItems([
          {
            id: Date.now(),
            item: "",
            quantity: 1,
            unit: "EA",
            unitCost: 0,
            costType: "Material",
            builderCost: 0,
            markup: 0,
            clientCost: 0,
          },
        ]);
      }
    } catch (err) {
      console.error("Error fetching estimate:", err);
      setError(err.message || "Failed to load estimate");
    } finally {
      setLoading(false);
    }
  };

  const verifyProject = async () => {
    try {
      setLoading(true);
      setError(null);

      const { data, error: fetchError } = await supabase
        .from("projects")
        .select("id, name")
        .eq("id", projectId)
        .eq("profile_id", user.id)
        .single();

      if (fetchError) {
        if (fetchError.code === "PGRST116") {
          throw new Error("Project not found");
        }
        throw fetchError;
      }

      if (!data) {
        throw new Error("Project not found");
      }
    } catch (err) {
      console.error("Error verifying project:", err);
      setError(err.message || "Failed to load project");
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    navigate(`/projects/${projectId}`);
  };

  const handleAddItem = () => {
    const newItem = {
      id: Date.now(),
      item: "",
      quantity: 1,
      unit: "EA",
      unitCost: 0,
      costType: "Material",
      builderCost: 0,
      markup: 0,
      clientCost: 0,
    };
    setItems([...items, newItem]);
  };

  const handleDeleteItem = (id) => {
    if (items.length === 1) {
      setError("You must have at least one item in the estimate");
      return;
    }
    setItems(items.filter((item) => item.id !== id));
  };

  const handleUpdateItem = (id, field, value) => {
    setItems(
      items.map((item) => {
        if (item.id === id) {
          const updatedItem = { ...item, [field]: value };

          if (["quantity", "unitCost", "markup"].includes(field)) {
            const qty = parseFloat(updatedItem.quantity) || 0;
            const cost = parseFloat(updatedItem.unitCost) || 0;
            const markup = parseFloat(updatedItem.markup) || 0;

            updatedItem.builderCost = qty * cost;
            updatedItem.clientCost =
              updatedItem.builderCost * (1 + markup / 100);
          }

          return updatedItem;
        }
        return item;
      })
    );
  };

  const totalBuilderCost = items.reduce(
    (sum, item) => sum + (parseFloat(item.builderCost) || 0),
    0
  );
  const totalClientCost = items.reduce(
    (sum, item) => sum + (parseFloat(item.clientCost) || 0),
    0
  );

  const validateEstimate = () => {
    if (!estimateName.trim()) {
      throw new Error("Please enter an estimate name");
    }

    const hasValidItem = items.some((item) => item.item.trim() !== "");
    if (!hasValidItem) {
      throw new Error("Please add at least one item with a name");
    }

    return true;
  };

  const handleSave = async () => {
    try {
      validateEstimate();

      setSaving(true);
      setError(null);

      if (isEditMode) {
        // UPDATE existing estimate
        const { error: estimateError } = await supabase
          .from("estimates")
          .update({
            name: estimateName.trim(),
            total_builder_cost: totalBuilderCost,
            total_client_cost: totalClientCost,
            updated_at: new Date().toISOString(),
          })
          .eq("id", estimateId)
          .eq("profile_id", user.id);

        if (estimateError) throw estimateError;

        // Delete all existing items
        const { error: deleteError } = await supabase
          .from("estimate_items")
          .delete()
          .eq("estimate_id", estimateId);

        if (deleteError) throw deleteError;

        // Insert updated items
        const itemsToInsert = items
          .filter((item) => item.item.trim() !== "")
          .map((item) => ({
            estimate_id: estimateId,
            item: item.item.trim(),
            quantity: parseFloat(item.quantity) || 0,
            unit: item.unit,
            unit_cost: parseFloat(item.unitCost) || 0,
            cost_type: item.costType,
            builder_cost: parseFloat(item.builderCost) || 0,
            markup: parseFloat(item.markup) || 0,
            client_cost: parseFloat(item.clientCost) || 0,
          }));

        if (itemsToInsert.length > 0) {
          const { error: itemsError } = await supabase
            .from("estimate_items")
            .insert(itemsToInsert);

          if (itemsError) throw itemsError;
        }

        // Update project total
        const { error: updateError } = await supabase
          .from("projects")
          .update({
            total_amount: totalClientCost,
            updated_at: new Date().toISOString(),
          })
          .eq("id", projectId)
          .eq("profile_id", user.id);

        if (updateError) throw updateError;

        navigate(`/projects/${projectId}`);
      } else {
        // CREATE new estimate
        const { data: estimate, error: estimateError } = await supabase
          .from("estimates")
          .insert({
            project_id: projectId,
            profile_id: user.id,
            name: estimateName.trim(),
            total_builder_cost: totalBuilderCost,
            total_client_cost: totalClientCost,
          })
          .select()
          .single();

        if (estimateError) throw estimateError;

        const itemsToInsert = items
          .filter((item) => item.item.trim() !== "")
          .map((item) => ({
            estimate_id: estimate.id,
            item: item.item.trim(),
            quantity: parseFloat(item.quantity) || 0,
            unit: item.unit,
            unit_cost: parseFloat(item.unitCost) || 0,
            cost_type: item.costType,
            builder_cost: parseFloat(item.builderCost) || 0,
            markup: parseFloat(item.markup) || 0,
            client_cost: parseFloat(item.clientCost) || 0,
          }));

        if (itemsToInsert.length > 0) {
          const { error: itemsError } = await supabase
            .from("estimate_items")
            .insert(itemsToInsert);

          if (itemsError) throw itemsError;
        }

        const { error: updateError } = await supabase
          .from("projects")
          .update({
            total_amount: totalClientCost,
            updated_at: new Date().toISOString(),
          })
          .eq("id", projectId)
          .eq("profile_id", user.id);

        if (updateError) throw updateError;

        navigate(`/projects/${projectId}`);
      }
    } catch (err) {
      console.error("Error saving estimate:", err);
      setError(err.message || "Failed to save estimate. Please try again.");
      setSaving(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount || 0);
  };

  // Add this after your existing useEffect for logging items (keep that one too)
useEffect(() => {
  console.log("📋 ITEMS STATE CHANGED:", items);
  console.log("📋 Number of items:", items.length);
  console.log("📋 Items detail:", JSON.stringify(items, null, 2));
}, [items]);



  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 text-primary-600 animate-spin" />
        </div>
      </div>
    );
  }

  if (error && !estimateName) {
    return (
      <div className="space-y-6">
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
          <p className="text-sm text-red-700 flex-1">{error}</p>
          <button
            onClick={handleBack}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
          >
            Back to Project
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20">
      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
          <p className="text-sm text-red-700 flex-1">{error}</p>
          <button
            onClick={() => setError(null)}
            className="text-red-600 hover:text-red-700"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header */}
      <div className="bg-white border border-neutral-200 rounded-2xl p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4 flex-1">
            <button
              onClick={handleBack}
              disabled={saving}
              className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-neutral-100 transition-colors disabled:opacity-50"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="flex-1">
              <label className="block text-sm font-medium text-neutral-600 mb-2">
                {isEditMode ? "Edit Estimate" : "Estimate Name"}
              </label>
              <input
                type="text"
                value={estimateName}
                onChange={(e) => setEstimateName(e.target.value)}
                disabled={saving}
                className="text-2xl font-bold text-neutral-900 border-2 border-transparent hover:border-neutral-200 focus:border-primary-500 rounded-lg px-3 py-2 focus:outline-none transition-colors disabled:opacity-50 w-full"
                placeholder="Estimate name"
              />
            </div>
          </div>

          <div className="flex items-center gap-3 ml-4">
            <button
              onClick={handleBack}
              disabled={saving}
              className="px-5 py-2.5 bg-white border-2 border-neutral-200 text-neutral-700 font-semibold rounded-xl hover:border-neutral-300 transition-all disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-6 py-2.5 bg-gradient-to-r from-primary-500 to-primary-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {saving ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>{isEditMode ? "Updating..." : "Saving..."}</span>
                </>
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  <span>
                    {isEditMode ? "Update Estimate" : "Save Estimate"}
                  </span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Estimate Items */}
      <div className="space-y-4">
        {items.map((item, index) => (
          <div
            key={item.id}
            className="bg-white border border-neutral-200 rounded-2xl p-6 hover:shadow-md transition-shadow"
          >
            <div className="flex items-start gap-4">
              {/* Item Number Badge */}
              <div className="w-10 h-10 bg-primary-100 text-primary-700 rounded-lg flex items-center justify-center font-bold flex-shrink-0 mt-8">
                {index + 1}
              </div>

              {/* Form Fields */}
              <div className="flex-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Item Name - Full Width */}
                <div className="lg:col-span-4">
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    Item Description
                  </label>
                  <input
                    type="text"
                    value={item.item}
                    onChange={(e) =>
                      handleUpdateItem(item.id, "item", e.target.value)
                    }
                    placeholder="e.g., Site Preparation and Clearing"
                    disabled={saving}
                    className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl focus:border-primary-500 focus:outline-none transition-colors disabled:opacity-50"
                  />
                </div>

                {/* Quantity */}
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    Quantity
                  </label>
                  <input
                    type="number"
                    value={item.quantity}
                    onChange={(e) =>
                      handleUpdateItem(item.id, "quantity",Number(e.target.value))
                    }
                    min="0"
                    step="0.01"
                    disabled={saving}
                    className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl focus:border-primary-500 focus:outline-none transition-colors disabled:opacity-50"
                  />
                </div>

                {/* Unit */}
                <UnitDropdown
                  value={item.unit}
                  onChange={(value) => handleUpdateItem(item.id, "unit", value)}
                  disabled={saving}
                />

                {/* Unit Cost */}
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    Unit Cost ($)
                  </label>
                  <input
                    type="number"
                    value={item.unitCost}
                    onChange={(e) =>
                      handleUpdateItem(item.id, "unitCost", e.target.value)
                    }
                    min="0"
                    step="0.01"
                    disabled={saving}
                    className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl focus:border-primary-500 focus:outline-none transition-colors disabled:opacity-50"
                  />
                </div>

                {/* Cost Type */}
                <CostTypeDropdown
                  value={item.costType}
                  onChange={(value) =>
                    handleUpdateItem(item.id, "costType", value)
                  }
                  disabled={saving}
                />

                {/* Builder Cost - Read Only */}
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    Builder Cost
                  </label>
                  <div className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl bg-neutral-50 text-neutral-900 font-semibold">
                    {formatCurrency(item.builderCost)}
                  </div>
                </div>

                {/* Markup */}
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    Markup (%)
                  </label>
                  <input
                    type="number"
                    value={item.markup}
                    onChange={(e) =>
                      handleUpdateItem(item.id, "markup", e.target.value)
                    }
                    min="0"
                    step="1"
                    disabled={saving}
                    className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl focus:border-primary-500 focus:outline-none transition-colors disabled:opacity-50"
                  />
                </div>

                {/* Client Cost - Read Only */}
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    Client Cost
                  </label>
                  <div className="w-full px-4 py-3 border-2 border-primary-200 rounded-xl bg-primary-50 text-primary-700 font-bold">
                    {formatCurrency(item.clientCost)}
                  </div>
                </div>
              </div>

              {/* Delete Button */}
              <button
                onClick={() => handleDeleteItem(item.id)}
                disabled={saving || items.length === 1}
                className="w-10 h-10 flex items-center justify-center rounded-lg text-red-500 hover:bg-red-50 transition-colors disabled:opacity-30 disabled:cursor-not-allowed flex-shrink-0 mt-8"
                title={
                  items.length === 1
                    ? "Cannot delete the last item"
                    : "Delete item"
                }
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          </div>
        ))}

        {/* Add Item Button */}
        <button
          onClick={handleAddItem}
          disabled={saving}
          className="w-full py-4 border-2 border-dashed border-neutral-300 rounded-2xl text-primary-600 hover:bg-primary-50 hover:border-primary-400 transition-all font-medium flex items-center justify-center gap-2 disabled:opacity-50"
        >
          <Plus className="w-5 h-5" />
          <span>Add Another Item</span>
        </button>
      </div>

      {/* Totals Summary */}
      <div className="bg-gradient-to-br from-primary-50 to-white border border-primary-200 rounded-2xl p-8">
        <div className="flex justify-between items-center">
          <div>
            <p className="text-sm text-neutral-600 mb-1">Total Items</p>
            <p className="text-2xl font-bold text-neutral-900">
              {items.length}
            </p>
          </div>

          <div className="text-right">
            <p className="text-sm text-neutral-600 mb-1">Total Builder Cost</p>
            <p className="text-2xl font-bold text-neutral-900">
              {formatCurrency(totalBuilderCost)}
            </p>
          </div>

          <div className="text-right">
            <p className="text-sm text-primary-700 mb-1 font-medium">
              Total Client Cost
            </p>
            <p className="text-4xl font-bold text-primary-600">
              {formatCurrency(totalClientCost)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateEstimatePage;