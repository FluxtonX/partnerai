// import React, { useState } from "react";
// import { useEffect } from "react";
// import {
//   Search,
//   Download,
//   Plus,
//   Phone,
//   MapPin,
//   Mail,
//   MoreVertical,
//   X,
//   ChevronRight,
// } from "lucide-react";
import { useNavigate } from "../../utils/router";
import { supabase } from "../../utils/supabase";
import { useAuth } from "../../contexts/AuthContext";

// const ClientsPage = ({ onClientClick }) => {
//   const [showNewClientModal, setShowNewClientModal] = useState(false);
//   const [searchQuery, setSearchQuery] = useState("");
//   const [clients, setClients] = useState([]);
//   const [loading, setLoading] = useState(true);

//   const [formData, setFormData] = useState({
//     name: "",
//     email: "",
//     phone: "",
//     address: "",
//     referralSource: "",
//     createProject: false,
//   });
  
//   const navigate = useNavigate();
//   const { user } = useAuth();

//   useEffect(() => {
//     const fetchClients = async () => {
//       if (!user) return;
//       setLoading(true);
//       const { data, error } = await supabase
//         .from("clients")
//         .select("*")
//         .eq("profile_id", user.id)
//         .order("created_at", { ascending: false });

//       if (error) {
//         console.error("Error fetching clients:", error);
//         setLoading(false);
//         return;
//       }

//       setClients(
//         data.map((client) => ({
//           ...client,
//           initials: client.name
//             .split(" ")
//             .map((w) => w.charAt(0))
//             .join("")
//             .toUpperCase()
//             .slice(0, 2),
//         }))
//       );
//       setLoading(false);
//     };

//     fetchClients();
//   }, [user]);

//   const referralSources = [
//     "Google Search",
//     "Social Media",
//     "Referral",
//     "Website",
//     "Walk-in",
//     "Advertisement",
//     "Other",
//   ];

//   const handleInputChange = (e) => {
//     const { name, value, type, checked } = e.target;
//     setFormData((prev) => ({
//       ...prev,
//       [name]: type === "checkbox" ? checked : value,
//     }));
//   };

//   const handleCreateClient = async () => {
//     if (!formData.name.trim()) return;

//     const initials = formData.name
//       .split(" ")
//       .map((word) => word.charAt(0))
//       .join("")
//       .toUpperCase()
//       .slice(0, 2);

//     const newClient = {
//       profile_id: user.id,
//       name: formData.name,
//       email: formData.email,
//       phone: formData.phone,
//       address: formData.address,
//       referral_source: formData.referralSource,
//       create_project: formData.createProject,
//     };

//     // Insert into Supabase and return the inserted row
//     const { data, error } = await supabase
//       .from("clients")
//       .insert([newClient])
//       .select()
//       .single();

//     if (error) {
//       console.error("Error creating client:", error);
//       return;
//     }

//     // Add to frontend state with initials
//     setClients((prev) => [
//       { ...data, initials: initials || "NC" },
//       ...prev,
//     ]);

//     // Reset form
//     setFormData({
//       name: "",
//       email: "",
//       phone: "",
//       address: "",
//       referralSource: "",
//       createProject: false,
//     });

//     setShowNewClientModal(false);
//   };

//   const filteredClients = clients.filter(
//     (client) =>
//       client.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
//       (client.phone && client.phone.includes(searchQuery)) ||
//       (client.address && client.address.toLowerCase().includes(searchQuery.toLowerCase()))
//   );

//   const getRandomColor = (index) => {
//     const colors = [
//       "from-primary-400 to-primary-600",
//       "from-secondary-400 to-secondary-600",
//       "from-accent-purple to-accent-blue",
//       "from-accent-orange to-accent-yellow",
//       "from-primary-500 to-secondary-500",
//     ];
//     return colors[index % colors.length];
//   };

//   return (
//     <div className="space-y-6 pb-20 lg:pb-6">
//       {/* Header */}
//       <div className="flex items-center justify-between gap-4">
//         <h1 className="text-3xl font-bold text-neutral-900">Clients</h1>
//         <div className="flex items-center gap-3">
//           <button className="w-10 h-10 flex items-center justify-center rounded-lg text-neutral-600 hover:bg-neutral-100 transition-colors border border-neutral-200">
//             <Search className="w-5 h-5" />
//           </button>
//           <button className="w-10 h-10 flex items-center justify-center rounded-lg text-neutral-600 hover:bg-neutral-100 transition-colors border border-neutral-200">
//             <Download className="w-5 h-5" />
//           </button>
//           <button
//             onClick={() => setShowNewClientModal(true)}
//             className="inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-primary-500 to-primary-600 text-white font-semibold rounded-xl shadow-primary hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300"
//           >
//             <Plus className="w-5 h-5" />
//             <span className="hidden sm:inline">New</span>
//           </button>
//         </div>
//       </div>

//       {/* Search Bar */}
//       <div className="relative">
//         <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
//         <input
//           type="text"
//           placeholder="Search clients..."
//           value={searchQuery}
//           onChange={(e) => setSearchQuery(e.target.value)}
//           className="w-full pl-12 pr-4 py-3 border-2 border-neutral-200 rounded-xl focus:border-primary-500 focus:outline-none transition-colors"
//         />
//       </div>

//       {/* Clients List */}
//       <div className="bg-white rounded-2xl border border-neutral-200 overflow-hidden">
//         {loading ? (
//           <div className="p-12 text-center">
//             <p className="text-neutral-600">Loading clients...</p>
//           </div>
//         ) : (
//           <div className="divide-y divide-neutral-200">
//             {filteredClients.map((client, index) => (
//               <div
//                 key={client.id}
//                 onClick={() => navigate(`/clients/${client.id}`)}
//                 className="p-6 hover:bg-neutral-50 transition-colors cursor-pointer group"
//               >
//                 <div className="flex items-center gap-4">
//                   {/* Avatar */}
//                   <div
//                     className={`w-12 h-12 bg-gradient-to-br ${getRandomColor(
//                       index
//                     )} rounded-full flex items-center justify-center text-white font-bold shadow-soft flex-shrink-0`}
//                   >
//                     {client.initials}
//                   </div>

//                   {/* Client Info */}
//                   <div className="flex-1 min-w-0">
//                     <h3 className="font-semibold text-neutral-900 mb-2 group-hover:text-primary-600 transition-colors">
//                       {client.name}
//                     </h3>
//                     <div className="flex flex-wrap items-center gap-4 text-sm text-neutral-600">
//                       {client.phone && (
//                         <div className="flex items-center gap-2">
//                           <Phone className="w-4 h-4" />
//                           <span>{client.phone}</span>
//                         </div>
//                       )}
//                       {client.address && (
//                         <div className="flex items-center gap-2">
//                           <MapPin className="w-4 h-4" />
//                           <span className="truncate max-w-xs">
//                             {client.address}
//                           </span>
//                         </div>
//                       )}
//                     </div>
//                   </div>

//                   {/* Actions */}
//                   <button className="w-8 h-8 flex items-center justify-center rounded-lg text-neutral-400 hover:bg-neutral-100 hover:text-neutral-600 transition-colors opacity-0 group-hover:opacity-100">
//                     <MoreVertical className="w-4 h-4" />
//                   </button>
//                 </div>
//               </div>
//             ))}
//           </div>
//         )}

//         {!loading && filteredClients.length === 0 && (
//           <div className="p-12 text-center">
//             <div className="w-16 h-16 bg-neutral-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
//               <Search className="w-8 h-8 text-neutral-400" />
//             </div>
//             <p className="text-neutral-600 font-medium">No clients found</p>
//             <p className="text-sm text-neutral-500 mt-1">
//               Try adjusting your search
//             </p>
//           </div>
//         )}
//       </div>

//       {/* New Client Modal */}
//       {showNewClientModal && (
//         <>
//           {/* Backdrop */}
//           <div
//             className="fixed inset-0 bg-neutral-900/50 backdrop-blur-sm z-50 animate-fade-in"
//             onClick={() => setShowNewClientModal(false)}
//           />

//           {/* Modal */}
//           <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
//             <div
//               className="bg-white rounded-2xl shadow-2xl w-full max-w-md pointer-events-auto animate-scale-in"
//               onClick={(e) => e.stopPropagation()}
//             >
//               {/* Modal Header */}
//               <div className="flex items-center justify-between p-6 border-b border-neutral-200">
//                 <h2 className="text-2xl font-bold text-neutral-900">
//                   New Client
//                 </h2>
//                 <button
//                   onClick={() => setShowNewClientModal(false)}
//                   className="w-8 h-8 flex items-center justify-center rounded-lg text-neutral-400 hover:bg-neutral-100 hover:text-neutral-600 transition-colors"
//                 >
//                   <X className="w-5 h-5" />
//                 </button>
//               </div>

//               {/* Modal Body */}
//               <div className="p-6 space-y-4">
//                 {/* Name Input */}
//                 <div>
//                   <input
//                     type="text"
//                     name="name"
//                     placeholder="Name"
//                     value={formData.name}
//                     onChange={handleInputChange}
//                     className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl focus:border-primary-500 focus:outline-none transition-colors"
//                   />
//                 </div>

//                 {/* Email Input */}
//                 <div>
//                   <input
//                     type="email"
//                     name="email"
//                     placeholder="Email"
//                     value={formData.email}
//                     onChange={handleInputChange}
//                     className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl focus:border-primary-500 focus:outline-none transition-colors"
//                   />
//                 </div>

//                 {/* Phone Input */}
//                 <div>
//                   <input
//                     type="tel"
//                     name="phone"
//                     placeholder="Phone number"
//                     value={formData.phone}
//                     onChange={handleInputChange}
//                     className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl focus:border-primary-500 focus:outline-none transition-colors"
//                   />
//                 </div>

//                 {/* Address Input */}
//                 <div>
//                   <input
//                     type="text"
//                     name="address"
//                     placeholder="Add address"
//                     value={formData.address}
//                     onChange={handleInputChange}
//                     className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl focus:border-primary-500 focus:outline-none transition-colors"
//                   />
//                 </div>

//                 {/* Referral Source Dropdown */}
//                 <div>
//                   <select
//                     name="referralSource"
//                     value={formData.referralSource}
//                     onChange={handleInputChange}
//                     className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl focus:border-primary-500 focus:outline-none transition-colors appearance-none bg-white text-neutral-400"
//                     style={{
//                       backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='%23a3a3a3' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E")`,
//                       backgroundRepeat: "no-repeat",
//                       backgroundPosition: "right 1rem center",
//                       backgroundSize: "1.25rem",
//                     }}
//                   >
//                     <option value="">Referral source</option>
//                     {referralSources.map((source) => (
//                       <option
//                         key={source}
//                         value={source}
//                         className="text-neutral-900"
//                       >
//                         {source}
//                       </option>
//                     ))}
//                   </select>
//                 </div>

//                 {/* Create Project Toggle */}
//                 <div className="flex items-center gap-3 py-2">
//                   <label className="relative inline-flex items-center cursor-pointer">
//                     <input
//                       type="checkbox"
//                       name="createProject"
//                       checked={formData.createProject}
//                       onChange={handleInputChange}
//                       className="sr-only peer"
//                     />
//                     <div className="w-11 h-6 bg-neutral-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-gradient-to-r peer-checked:from-primary-500 peer-checked:to-primary-600"></div>
//                   </label>
//                   <span className="text-neutral-900 font-medium">
//                     Also create new project
//                   </span>
//                 </div>

//                 {/* Submit Button */}
//                 <button
//                   onClick={handleCreateClient}
//                   className="w-full py-3 bg-gradient-to-r from-primary-500 to-primary-600 text-white font-semibold rounded-xl shadow-primary hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 mt-6"
//                 >
//                   Create client
//                 </button>
//               </div>
//             </div>
//           </div>
//         </>
//       )}
//     </div>
//   );
// };

// export default ClientsPage;


import React, { useState, useEffect } from "react";
import {
  Search,
  Download,
  Plus,
  Phone,
  MapPin,
  Mail,
  MoreVertical,
  X,
  Edit2,
  Trash2,
  Eye,
  Users,
  TrendingUp,
  Sparkles,
  AlertCircle,
  Loader2,
} from "lucide-react";

const ClientsPage = () => {
  const [showNewClientModal, setShowNewClientModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeMenu, setActiveMenu] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [error, setError] = useState(null);
  const [editingClient, setEditingClient] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    referralSource: "",
    createProject: false,
  });
  const navigate = useNavigate();
const { user } = useAuth();

  // Mock data for demonstration
useEffect(() => {
  const fetchClients = async () => {
    if (!user) return;

    try {
      setLoading(true);

      const { data, error } = await supabase
        .from("clients")
        .select("*")
        .eq("profile_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;

      setClients(
        data.map((client) => ({
          ...client,
          initials: client.name
            .split(" ")
            .map((w) => w[0])
            .join("")
            .toUpperCase()
            .slice(0, 2),
        }))
      );
    } catch (err) {
      console.error(err);
      setError("Failed to load clients");
    } finally {
      setLoading(false);
    }
  };

  fetchClients();
}, [user]);


  const referralSources = [
    "Google Search",
    "Social Media",
    "Referral",
    "Website",
    "Walk-in",
    "Advertisement",
    "Other",
  ];

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

const handleCreateClient = async () => {
  if (!formData.name.trim()) return;

  try {
    const { data, error } = await supabase
      .from("clients")
      .insert([
        {
          profile_id: user.id,
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          address: formData.address,
          referral_source: formData.referralSource,
        },
      ])
      .select()
      .single();

    if (error) throw error;

    const initials = data.name
      .split(" ")
      .map((w) => w[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);

    setClients((prev) => [{ ...data, initials }, ...prev]);

    setShowNewClientModal(false);
    setFormData({
      name: "",
      email: "",
      phone: "",
      address: "",
      referralSource: "",
      createProject: false,
    });
  } catch (err) {
    console.error(err);
    setError("Failed to create client");
  }
};


  const handleEditClient = (client) => {
    setEditingClient(client);
    setFormData({
      name: client.name,
      email: client.email || "",
      phone: client.phone || "",
      address: client.address || "",
      referralSource: client.referral_source || "",
      createProject: false,
    });
    setShowEditModal(true);
    setActiveMenu(null);
  };

 const handleUpdateClient = async () => {
  if (!formData.name.trim()) return;

  try {
    const { error } = await supabase
      .from("clients")
      .update({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        address: formData.address,
        referral_source: formData.referralSource,
      })
      .eq("id", editingClient.id);

    if (error) throw error;

    setClients((prev) =>
      prev.map((c) =>
        c.id === editingClient.id
          ? {
              ...c,
              ...formData,
              referral_source: formData.referralSource,
              initials: formData.name
                .split(" ")
                .map((w) => w[0])
                .join("")
                .toUpperCase()
                .slice(0, 2),
            }
          : c
      )
    );

    setShowEditModal(false);
    setEditingClient(null);
  } catch (err) {
    console.error(err);
    setError("Failed to update client");
  }
};


const handleDeleteClient = async (clientId) => {
  try {
    const { error } = await supabase
      .from("clients")
      .delete()
      .eq("id", clientId);

    if (error) throw error;

    setClients((prev) => prev.filter((c) => c.id !== clientId));
    setDeleteConfirm(null);
  } catch (err) {
    console.error(err);
    setError("Failed to delete client");
  }
};


  const handleViewClient = (clientId) => {
    // Navigate to client details page
navigate(`/clients/${clientId}`);
    // In your actual implementation: navigate(`/clients/${clientId}`);
  };

  const handleClientClick = (clientId) => {
    // Navigate to client details page when clicking on client row
 navigate(`/clients/${clientId}`);
    // In your actual implementation: navigate(`/clients/${clientId}`);
  };

  const filteredClients = clients.filter(
    (client) =>
      client.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (client.phone && client.phone.includes(searchQuery)) ||
      (client.address &&
        client.address.toLowerCase().includes(searchQuery.toLowerCase()))
  );


  

  const getRandomColor = (index) => {
    const colors = [
      "from-primary-400 to-primary-600",
      "from-secondary-400 to-secondary-600",
      "from-purple-400 to-purple-600",
      "from-orange-400 to-orange-600",
      "from-green-400 to-green-600",
    ];
    return colors[index % colors.length];
  };

  return (
    <div className="space-y-6 pb-20 lg:pb-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
            <p className="text-sm text-red-700">{error}</p>
            <button
              onClick={() => setError(null)}
              className="ml-auto text-red-600 hover:text-red-700"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {deleteConfirm && (
          <>
            <div
              className="fixed inset-0 bg-neutral-900/50 backdrop-blur-sm z-40"
              onClick={() => setDeleteConfirm(null)}
            />
            <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                    <Trash2 className="w-6 h-6 text-red-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-neutral-900">
                      Delete Client
                    </h3>
                    <p className="text-sm text-neutral-600">
                      This action cannot be undone
                    </p>
                  </div>
                </div>
                <p className="text-neutral-700 mb-6">
                  Are you sure you want to delete{" "}
                  <strong>{deleteConfirm.name}</strong>? All associated projects
                  and data will be affected.
                </p>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setDeleteConfirm(null)}
                    className="flex-1 px-4 py-2 border-2 border-neutral-200 text-neutral-700 font-semibold rounded-xl hover:bg-neutral-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => handleDeleteClient(deleteConfirm.id)}
                    className="flex-1 px-4 py-2 bg-red-600 text-white font-semibold rounded-xl hover:bg-red-700 transition-colors"
                  >
                    Delete Client
                  </button>
                </div>
              </div>
            </div>
          </>
        )}

        {/* Header */}
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-3xl font-bold text-neutral-900">Clients</h1>
          <div className="flex items-center gap-3">
            <button className="w-10 h-10 flex items-center justify-center rounded-lg text-neutral-600 hover:bg-white transition-colors border border-neutral-200">
              <Search className="w-5 h-5" />
            </button>
            <button className="w-10 h-10 flex items-center justify-center rounded-lg text-neutral-600 hover:bg-white transition-colors border border-neutral-200">
              <Download className="w-5 h-5" />
            </button>
            <button
              onClick={() => setShowNewClientModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-primary-500 to-primary-600 text-white font-semibold rounded-xl shadow-primary hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300"
            >
              <Plus className="w-5 h-5" />
              <span className="hidden sm:inline">New</span>
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
          <input
            type="text"
            placeholder="Search clients..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 border-2 border-neutral-200 rounded-xl focus:border-primary-500 focus:outline-none transition-colors bg-white"
          />
        </div>

        {/* Clients List */}
        <div className="bg-white rounded-2xl border border-neutral-200 overflow-hidden">
          {loading ? (
            <div className="p-12 text-center">
              <Loader2 className="w-8 h-8 text-primary-600 animate-spin mx-auto" />
              <p className="text-neutral-600 mt-4">Loading clients...</p>
            </div>
          ) : (
            <div className="divide-y divide-neutral-200">
              {filteredClients.map((client, index) => (
                <div
                  key={client.id}
                  className="p-6 hover:bg-neutral-50 transition-colors group"
                >
                  <div className="flex items-center gap-4">
                    {/* Avatar */}
                    <div
                      onClick={() => handleClientClick(client.id)}
                      className={`w-12 h-12 bg-gradient-to-br ${getRandomColor(
                        index
                      )} rounded-full flex items-center justify-center text-white font-bold shadow-soft flex-shrink-0 cursor-pointer`}
                    >
                      {client.initials}
                    </div>

                    {/* Client Info */}
                    <div 
                      className="flex-1 min-w-0 cursor-pointer"
                      onClick={() => handleClientClick(client.id)}
                    >
                      <h3 className="font-semibold text-neutral-900 mb-2 group-hover:text-primary-600 transition-colors">
                        {client.name}
                      </h3>
                      <div className="flex flex-wrap items-center gap-4 text-sm text-neutral-600">
                        {client.phone && (
                          <div className="flex items-center gap-2">
                            <Phone className="w-4 h-4" />
                            <span>{client.phone}</span>
                          </div>
                        )}
                        {client.address && (
                          <div className="flex items-center gap-2">
                            <MapPin className="w-4 h-4" />
                            <span className="truncate max-w-xs">
                              {client.address}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Actions Menu */}
                    <div className="relative">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveMenu(
                            activeMenu === client.id ? null : client.id
                          );
                        }}
                        className="w-8 h-8 flex items-center justify-center rounded-lg text-neutral-400 hover:bg-neutral-100 hover:text-neutral-600 transition-colors"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>

                      {activeMenu === client.id && (
                        <>
                          <div
                            className="fixed inset-0"
                            style={{ zIndex: 9998 }}
                            onClick={() => setActiveMenu(null)}
                          />
                          <div
                            className="absolute right-0 top-full mt-2 w-56 bg-white rounded-xl shadow-2xl border border-neutral-200 py-2"
                            style={{ zIndex: 9999 }}
                          >
                            <button
                              onClick={() => handleViewClient(client.id)}
                              className="w-full px-4 py-2.5 text-left text-neutral-700 hover:bg-neutral-50 transition-colors flex items-center gap-3 text-sm"
                            >
                              <Eye className="w-4 h-4" />
                              View Details
                            </button>
                            <button
                              onClick={() => handleEditClient(client)}
                              className="w-full px-4 py-2.5 text-left text-neutral-700 hover:bg-neutral-50 transition-colors flex items-center gap-3 text-sm"
                            >
                              <Edit2 className="w-4 h-4" />
                              Edit Client
                            </button>
                            <div className="border-t border-neutral-200 my-1" />
                            <button
                              onClick={() => {
                                setActiveMenu(null);
                                setDeleteConfirm(client);
                              }}
                              className="w-full px-4 py-2.5 text-left text-red-600 hover:bg-red-50 transition-colors flex items-center gap-3 text-sm font-medium"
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
              ))}
            </div>
          )}

          {!loading && filteredClients.length === 0 && (
            <div className="p-12 text-center">
              <div className="w-16 h-16 bg-neutral-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Search className="w-8 h-8 text-neutral-400" />
              </div>
              <p className="text-neutral-600 font-medium">No clients found</p>
              <p className="text-sm text-neutral-500 mt-1">
                Try adjusting your search
              </p>
            </div>
          )}
        </div>

        {/* Stats Footer */}
        {clients.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white rounded-xl border border-neutral-200 p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                  <Users className="w-5 h-5 text-primary-600" />
                </div>
                <div>
                  <p className="text-sm text-neutral-600">Total Clients</p>
                  <p className="text-xl font-bold text-neutral-900">
                    {clients.length}
                  </p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl border border-neutral-200 p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-secondary-100 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-secondary-600" />
                </div>
                <div>
                  <p className="text-sm text-neutral-600">Active Projects</p>
                  <p className="text-xl font-bold text-neutral-900">12</p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl border border-neutral-200 p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm text-neutral-600">Total Revenue</p>
                  <p className="text-xl font-bold text-neutral-900">$1.2M</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* New Client Modal */}
        {showNewClientModal && (
          <>
            <div
              className="fixed inset-0 bg-neutral-900/50 backdrop-blur-sm z-50"
              onClick={() => setShowNewClientModal(false)}
            />

            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
              <div
                className="bg-white rounded-2xl shadow-2xl w-full max-w-md pointer-events-auto"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between p-6 border-b border-neutral-200">
                  <h2 className="text-2xl font-bold text-neutral-900">
                    New Client
                  </h2>
                  <button
                    onClick={() => setShowNewClientModal(false)}
                    className="w-8 h-8 flex items-center justify-center rounded-lg text-neutral-400 hover:bg-neutral-100 hover:text-neutral-600 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="p-6 space-y-4">
                  <input
                    type="text"
                    name="name"
                    placeholder="Name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl focus:border-primary-500 focus:outline-none transition-colors"
                  />

                  <input
                    type="email"
                    name="email"
                    placeholder="Email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl focus:border-primary-500 focus:outline-none transition-colors"
                  />

                  <input
                    type="tel"
                    name="phone"
                    placeholder="Phone number"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl focus:border-primary-500 focus:outline-none transition-colors"
                  />

                  <input
                    type="text"
                    name="address"
                    placeholder="Add address"
                    value={formData.address}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl focus:border-primary-500 focus:outline-none transition-colors"
                  />

                  <select
                    name="referralSource"
                    value={formData.referralSource}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl focus:border-primary-500 focus:outline-none transition-colors appearance-none bg-white text-neutral-400"
                  >
                    <option value="">Referral source</option>
                    {referralSources.map((source) => (
                      <option
                        key={source}
                        value={source}
                        className="text-neutral-900"
                      >
                        {source}
                      </option>
                    ))}
                  </select>

                  <div className="flex items-center gap-3 py-2">
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        name="createProject"
                        checked={formData.createProject}
                        onChange={handleInputChange}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-neutral-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-gradient-to-r peer-checked:from-primary-500 peer-checked:to-primary-600"></div>
                    </label>
                    <span className="text-neutral-900 font-medium">
                      Also create new project
                    </span>
                  </div>

                  <button
                    onClick={handleCreateClient}
                    className="w-full py-3 bg-gradient-to-r from-primary-500 to-primary-600 text-white font-semibold rounded-xl shadow-primary hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 mt-6"
                  >
                    Create client
                  </button>
                </div>
              </div>
            </div>
          </>
        )}

        {/* Edit Client Modal */}
        {showEditModal && (
          <>
            <div
              className="fixed inset-0 bg-neutral-900/50 backdrop-blur-sm z-50"
              onClick={() => {
                setShowEditModal(false);
                setEditingClient(null);
              }}
            />

            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
              <div
                className="bg-white rounded-2xl shadow-2xl w-full max-w-md pointer-events-auto"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between p-6 border-b border-neutral-200">
                  <h2 className="text-2xl font-bold text-neutral-900">
                    Edit Client
                  </h2>
                  <button
                    onClick={() => {
                      setShowEditModal(false);
                      setEditingClient(null);
                    }}
                    className="w-8 h-8 flex items-center justify-center rounded-lg text-neutral-400 hover:bg-neutral-100 hover:text-neutral-600 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="p-6 space-y-4">
                  <input
                    type="text"
                    name="name"
                    placeholder="Name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl focus:border-primary-500 focus:outline-none transition-colors"
                  />

                  <input
                    type="email"
                    name="email"
                    placeholder="Email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl focus:border-primary-500 focus:outline-none transition-colors"
                  />

                  <input
                    type="tel"
                    name="phone"
                    placeholder="Phone number"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl focus:border-primary-500 focus:outline-none transition-colors"
                  />

                  <input
                    type="text"
                    name="address"
                    placeholder="Add address"
                    value={formData.address}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl focus:border-primary-500 focus:outline-none transition-colors"
                  />

                  <select
                    name="referralSource"
                    value={formData.referralSource}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl focus:border-primary-500 focus:outline-none transition-colors appearance-none bg-white text-neutral-400"
                  >
                    <option value="">Referral source</option>
                    {referralSources.map((source) => (
                      <option
                        key={source}
                        value={source}
                        className="text-neutral-900"
                      >
                        {source}
                      </option>
                    ))}
                  </select>

                  <button
                    onClick={handleUpdateClient}
                    className="w-full py-3 bg-gradient-to-r from-primary-500 to-primary-600 text-white font-semibold rounded-xl shadow-primary hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 mt-6"
                  >
                    Update client
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ClientsPage;