// // src/components/AIChatPanel.jsx
// import React, { useState, useEffect, useRef } from "react";
// import {
//   Send,
//   Sparkles,
//   X,
//   Loader2,
//   User,
//   Bot,
//   AlertCircle,
//   History,
//   Trash2,
// } from "lucide-react";
// import ReactMarkdown from "react-markdown";
// import remarkGfm from "remark-gfm";
// import { useChat } from "../contexts/ChatContext";

// const AIChatPanel = ({ user, projectId }) => {
// const { closeChat, getHistory, addMessage, clearHistory, callEstimateGenerated } = useChat();

//   const [showHistory, setShowHistory] = useState(false);
//   const [inputValue, setInputValue] = useState("");
//   const [isLoading, setIsLoading] = useState(false);
//   const [error, setError] = useState(null);
//   const messagesEndRef = useRef(null);

//   // Load chat history for this project
//   const messages = getHistory(projectId);

//   const scrollToBottom = () => {
//     messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
//   };

//   useEffect(() => {
//     scrollToBottom();
//   }, [messages]);

//   // Initialize with welcome message if no history
//   useEffect(() => {
//     if (messages.length === 0 && projectId) {
//       const welcomeMessage = {
//         id: Date.now(),
//         role: "assistant",
//         content: "Hi! I'm your AI assistant. I can help you create detailed estimates. Just tell me about your project, and I'll generate the items directly in your estimate form!",
//         timestamp: new Date(),
//       };
//       addMessage(projectId, welcomeMessage);
//     }
//   }, [projectId]);

 
// const callGrokEstimate = async (prompt) => {
//   const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
//   const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

//   // Add instruction to limit items
//   const enhancedPrompt = `${prompt}

// IMPORTANT: Generate a maximum of 20-25 items. Focus on the most important and common construction items.`;

//   const response = await fetch(`${supabaseUrl}/functions/v1/ai-estimate`, {
//     method: "POST",
//     headers: {
//       "Content-Type": "application/json",
//       Authorization: `Bearer ${anonKey}`,
//       apikey: anonKey,
//     },
//     body: JSON.stringify({ prompt: enhancedPrompt }),
//   });

//   const result = await response.json();
//   console.log("🔵 Raw API response:", result);
  
//   if (!result.success) throw new Error(result.error);

//   const fullReply = result.reply;
//   console.log("🔵 Full reply length:", fullReply.length);

//   // Try to parse JSON - with error recovery for truncated JSON
//   try {
//     // Method 1: Look for JSON in code blocks
//     const jsonBlockMatch = fullReply.match(/```json\s*([\s\S]*?)\s*```/);
//     if (jsonBlockMatch) {
//       console.log("🟢 Found JSON in code block");
//       const estimateData = JSON.parse(jsonBlockMatch[1]);
//       if (estimateData.type === "estimate" && estimateData.items) {
//         return { type: "estimate", data: estimateData };
//       }
//     }

//     // Method 2: Try to find and fix incomplete JSON
//     const jsonMatch = fullReply.match(/\{[\s\S]*"type"\s*:\s*"estimate"[\s\S]*\}/);
//     if (jsonMatch) {
//       let jsonStr = jsonMatch[0];
      
//       try {
//         // Try parsing as-is first
//         const estimateData = JSON.parse(jsonStr);
//         if (estimateData.type === "estimate" && estimateData.items) {
//           console.log("🟢 Successfully parsed complete JSON");
//           return { type: "estimate", data: estimateData };
//         }
//       } catch (parseError) {
//         console.log("🟡 JSON incomplete, attempting to fix...");
        
//         // Try to fix incomplete JSON by finding the last complete item
//         // Find the last complete item object
//         const lastCompleteItemMatch = jsonStr.lastIndexOf('}, {');
//         if (lastCompleteItemMatch !== -1) {
//           // Find the position of the items array start
//           const itemsStartMatch = jsonStr.indexOf('"items": [');
//           if (itemsStartMatch !== -1) {
//             // Reconstruct valid JSON with only complete items
//             const itemsStart = jsonStr.substring(0, lastCompleteItemMatch + 1);
//             const fixedJson = itemsStart + ' ] }';
            
//             console.log("🟡 Attempting to parse fixed JSON...");
//             try {
//               const estimateData = JSON.parse(fixedJson);
//               if (estimateData.type === "estimate" && estimateData.items && estimateData.items.length > 0) {
//                 console.log(`🟢 Successfully recovered ${estimateData.items.length} items from truncated JSON`);
//                 return { type: "estimate", data: estimateData };
//               }
//             } catch (fixError) {
//               console.log("🔴 Failed to fix JSON:", fixError.message);
//             }
//           }
//         }
//       }
//     }

//     // Method 3: Try parsing entire reply
//     const estimateData = JSON.parse(fullReply);
//     if (estimateData.type === "estimate" && estimateData.items) {
//       console.log("🟢 Entire reply is valid JSON");
//       return { type: "estimate", data: estimateData };
//     }
//   } catch (e) {
//     console.log("🟡 All JSON parsing attempts failed:", e.message);
//     console.log("🟡 Treating as regular message");
//   }

//   return { type: "message", data: fullReply };
// };

// const handleSend = async () => {
//   if (!inputValue.trim() || isLoading) return;

//   const currentInput = inputValue.trim();

//   // Add user message to chat
//   const userMessage = {
//     id: Date.now(),
//     role: "user",
//     content: currentInput,
//     timestamp: new Date(),
//   };
//   addMessage(projectId, userMessage);
//   setInputValue("");
//   setIsLoading(true);
//   setError(null);

//   try {
//     const result = await callGrokEstimate(currentInput);
    
//     console.log("🟢 AIChatPanel: Got result from Grok:", result);

//     // Check if result.data is a string that contains JSON
//     let parsedData = result.data;
//     if (typeof result.data === 'string') {
//       try {
//         console.log("🟡 AIChatPanel: Attempting to parse string data");
//         parsedData = JSON.parse(result.data);
//         console.log("🟡 AIChatPanel: Parsed data:", parsedData);
//       } catch (e) {
//         console.log("🟡 AIChatPanel: Not JSON, treating as regular message");
//         parsedData = result.data;
//       }
//     }

//     // Check if it's an estimate (either result.type or parsedData.type)
//     const isEstimate = result.type === "estimate" || parsedData?.type === "estimate";
    
//     if (isEstimate) {
//       console.log("🟢 AIChatPanel: Estimate type response detected");
      
//       // Get items from either location
//       const items = result.data?.items || parsedData?.items || [];
      
//       console.log("🟢 AIChatPanel: Items to pass:", items);
      
//       if (items.length > 0) {
//         // ✅ Pass estimate items to CreateEstimatePage through context callback
//         console.log("🟢 AIChatPanel: Calling callEstimateGenerated");
//         callEstimateGenerated(items);
//         console.log("✅ AIChatPanel: callEstimateGenerated completed");

//         // Add success message to chat
//         const successMessage = {
//           id: Date.now() + 1,
//           role: "assistant",
//           content: `✅ **Estimate Generated Successfully!**

// 📊 I've generated **${items.length} items** and populated them in your estimate form.

// You can now:
// - Review each item in the form on the right
// - Adjust quantities, costs, or markups as needed
// - Add or remove items
// - Click "Save Estimate" when you're ready

// The estimate is **not saved yet** - you have full control to modify it before saving!`,
//           timestamp: new Date(),
//         };
//         addMessage(projectId, successMessage);
//       } else {
//         console.error("🔴 AIChatPanel: No items found in estimate");
//       }
//     } else {
//       console.log("🟢 AIChatPanel: Regular message response");
//       // Regular AI message
//       const aiMessage = {
//         id: Date.now() + 1,
//         role: "assistant",
//         content: typeof result.data === 'string' ? result.data : JSON.stringify(result.data),
//         timestamp: new Date(),
//       };
//       addMessage(projectId, aiMessage);
//     }
//   } catch (err) {
//     console.error("🔴 AIChatPanel: Error in handleSend:", err);
//     setError(err.message || "AI failed");

//     const errorMessage = {
//       id: Date.now() + 1,
//       role: "assistant",
//       content:
//         "Sorry, I encountered an error generating your estimate. Please try again with a different description or be more specific about your project requirements.",
//       timestamp: new Date(),
//     };
//     addMessage(projectId, errorMessage);
//   } finally {
//     setIsLoading(false);
//   }
// };




//   const handleKeyPress = (e) => {
//     if (e.key === "Enter" && !e.shiftKey) {
//       e.preventDefault();
//       handleSend();
//     }
//   };

//   const handleClearHistory = () => {
//     if (window.confirm("Are you sure you want to clear the chat history for this project?")) {
//       clearHistory(projectId);
//     }
//   };

//   const quickPrompts = [
//     { text: "Create estimate for 5 marla house", icon: "🏠" },
//     { text: "Create estimate for 10 marla house", icon: "🏘️" },
//     { text: "Create commercial building estimate", icon: "🏢" },
//     { text: "Create renovation estimate", icon: "🔨" },
//   ];

//   const formatTime = (date) => {
//     return new Date(date).toLocaleTimeString("en-US", {
//       hour: "numeric",
//       minute: "2-digit",
//       hour12: true,
//     });
//   };

//   return (
//     <div className="w-96 bg-white border-r border-neutral-200 flex flex-col h-screen sticky top-0">
//       {/* Chat Header */}
//       <div className="px-4 py-4 border-b border-neutral-200 bg-gradient-to-r from-primary-50 to-white">
//         <div className="flex items-center justify-between mb-3">
//           <div className="flex items-center gap-3">
//             <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center shadow-soft">
//               <Sparkles className="w-5 h-5 text-white" strokeWidth={2} />
//             </div>
//             <div>
//               <h3 className="font-bold text-neutral-900 text-sm">AI Assistant</h3>
//               <p className="text-xs text-neutral-600">Powered by Grok</p>
//             </div>
//           </div>
//           <button
//             onClick={closeChat}
//             className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-neutral-100 transition-colors"
//           >
//             <X className="w-4 h-4 text-neutral-600" />
//           </button>
//         </div>

//         {/* History Toggle */}
//         <div className="flex items-center justify-between">
//           <button
//             onClick={() => setShowHistory(!showHistory)}
//             className="flex items-center gap-2 px-3 py-1.5 bg-white border border-neutral-200 rounded-lg hover:bg-neutral-50 transition-colors text-xs font-medium text-neutral-700"
//           >
//             <History className="w-3.5 h-3.5" />
//             <span>Chat History ({messages.length})</span>
//           </button>
          
//           {messages.length > 1 && (
//             <button
//               onClick={handleClearHistory}
//               className="p-1.5 text-neutral-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
//               title="Clear chat history"
//             >
//               <Trash2 className="w-3.5 h-3.5" />
//             </button>
//           )}
//         </div>
//       </div>

//       {/* Error Banner */}
//       {error && (
//         <div className="mx-4 mt-4 bg-red-50 border border-red-200 rounded-xl p-3 flex items-center gap-2">
//           <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
//           <p className="text-xs text-red-700">{error}</p>
//           <button
//             onClick={() => setError(null)}
//             className="ml-auto text-red-600"
//           >
//             <X className="w-3 h-3" />
//           </button>
//         </div>
//       )}

//       {/* Messages Area */}
//       <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
//         {messages.length <= 1 && (
//           <div className="text-center space-y-4 pt-4">
//             <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-600 rounded-2xl flex items-center justify-center shadow-large mx-auto">
//               <Sparkles className="w-8 h-8 text-white" strokeWidth={2} />
//             </div>
//             <h4 className="text-lg font-bold text-neutral-900">
//               How can I help?
//             </h4>
//             <p className="text-sm text-neutral-600">
//               Describe your project and I'll generate estimate items in the form.
//             </p>

//             <div className="grid grid-cols-2 gap-2 mt-6">
//               {quickPrompts.map((prompt, index) => (
//                 <button
//                   key={index}
//                   onClick={() => setInputValue(prompt.text)}
//                   className="p-3 bg-neutral-50 border border-neutral-200 rounded-xl text-left hover:border-primary-500 hover:bg-primary-50 transition-all group"
//                 >
//                   <div className="text-xl mb-1">{prompt.icon}</div>
//                   <p className="text-xs font-medium text-neutral-900 group-hover:text-primary-600">
//                     {prompt.text}
//                   </p>
//                 </button>
//               ))}
//             </div>
//           </div>
//         )}

//         {messages.map((message) => (
//           <div
//             key={message.id}
//             className={`flex gap-2 ${
//               message.role === "user" ? "flex-row-reverse" : "flex-row"
//             }`}
//           >
//             <div
//               className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
//                 message.role === "user"
//                   ? "bg-gradient-to-br from-secondary-400 to-secondary-600"
//                   : "bg-gradient-to-br from-primary-500 to-primary-600"
//               }`}
//             >
//               {message.role === "user" ? (
//                 <User className="w-4 h-4 text-white" strokeWidth={2} />
//               ) : (
//                 <Bot className="w-4 h-4 text-white" strokeWidth={2} />
//               )}
//             </div>

//             <div
//               className={`flex-1 ${
//                 message.role === "user" ? "flex flex-col items-end" : ""
//               }`}
//             >
//               <div
//                 className={`rounded-xl px-3 py-2 max-w-[85%] ${
//                   message.role === "user"
//                     ? "bg-gradient-to-br from-primary-500 to-primary-600 text-white"
//                     : "bg-neutral-100 text-neutral-900"
//                 }`}
//               >
//                 <div className="prose prose-sm max-w-none">
//                   <ReactMarkdown remarkPlugins={[remarkGfm]}>
//                     {message.content}
//                   </ReactMarkdown>
//                 </div>
//               </div>
//               <p className="text-xs text-neutral-500 mt-1 px-1">
//                 {formatTime(message.timestamp)}
//               </p>
//             </div>
//           </div>
//         ))}

//         {isLoading && (
//           <div className="flex gap-2">
//             <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-primary-600 rounded-full flex items-center justify-center flex-shrink-0">
//               <Bot className="w-4 h-4 text-white" strokeWidth={2} />
//             </div>
//             <div className="bg-neutral-100 rounded-xl px-3 py-2 flex items-center gap-2">
//               <Loader2 className="w-4 h-4 text-primary-600 animate-spin" />
//               <span className="text-sm text-neutral-600">Generating your estimate...</span>
//             </div>
//           </div>
//         )}

//         <div ref={messagesEndRef} />
//       </div>

//       {/* Input Area */}
//       <div className="border-t border-neutral-200 p-3 bg-white">
//         <div className="flex gap-2">
//           <textarea
//             value={inputValue}
//             onChange={(e) => setInputValue(e.target.value)}
//             onKeyPress={handleKeyPress}
//             placeholder="Describe your project to generate estimate items..."
//             className="flex-1 px-3 py-2 border-2 border-neutral-200 rounded-xl focus:border-primary-500 focus:outline-none resize-none text-sm"
//             rows="2"
//             disabled={isLoading}
//           />
//           <button
//             onClick={handleSend}
//             disabled={!inputValue.trim() || isLoading}
//             className="w-10 h-10 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-xl flex items-center justify-center hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:hover:shadow-none flex-shrink-0"
//           >
//             {isLoading ? (
//               <Loader2 className="w-4 h-4 animate-spin" />
//             ) : (
//               <Send className="w-4 h-4" strokeWidth={2} />
//             )}
//           </button>
//         </div>
//         <p className="text-xs text-neutral-500 mt-2 text-center">
//           AI-powered by Grok. Items will appear in the form. Verify before saving.
//         </p>
//       </div>
//     </div>
//   );
// };

// export default AIChatPanel;


// src/components/AIChatPanel.jsx
import React, { useState, useEffect, useRef } from "react";
import {
  Send,
  Sparkles,
  X,
  Loader2,
  User,
  Bot,
  AlertCircle,
  History,
  Trash2,
  ChevronDown,
  MessageCircle,
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useChat } from "../contexts/ChatContext";

const AIChatPanel = ({ user, projectId }) => {
  const { closeChat, getHistory, addMessage, clearHistory, callEstimateGenerated } = useChat();

  const [showHistory, setShowHistory] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isMobileExpanded, setIsMobileExpanded] = useState(false);
  const messagesEndRef = useRef(null);

  // Load chat history for this project
  const messages = getHistory(projectId);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Initialize with welcome message if no history
  useEffect(() => {
    if (messages.length === 0 && projectId) {
      const welcomeMessage = {
        id: Date.now(),
        role: "assistant",
        content: `Hi! 👋 I'm your AI construction estimator assistant.

I can help you create detailed construction estimates by asking you questions about your project.

**Just tell me:**
- What type of project? (house, commercial, renovation)
- What size? (5 marla, 10 marla, etc.)
- Any specific requirements?

Let's start! What kind of construction project are you planning?`,
        timestamp: new Date(),
      };
      addMessage(projectId, welcomeMessage);
    }
  }, [projectId]);

  const callGrokEstimate = async (prompt) => {
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

    const response = await fetch(`${supabaseUrl}/functions/v1/ai-estimate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${anonKey}`,
        apikey: anonKey,
      },
      body: JSON.stringify({ 
        prompt,
        conversationHistory: messages.slice(-6).map(m => ({
          role: m.role,
          content: m.content
        }))
      }),
    });

    const result = await response.json();
    console.log("🔵 Raw API response:", result);
    
    if (!result.success) throw new Error(result.error);

    const fullReply = result.reply;
    console.log("🔵 Full reply length:", fullReply.length);

    // Try to parse JSON response
    try {
      // Method 1: Look for JSON in code blocks
      const jsonBlockMatch = fullReply.match(/```json\s*([\s\S]*?)\s*```/);
      if (jsonBlockMatch) {
        console.log("🟢 Found JSON in code block");
        const estimateData = JSON.parse(jsonBlockMatch[1]);
        if (estimateData.type === "estimate" && estimateData.items) {
          return { type: "estimate", data: estimateData };
        }
      }

      // Method 2: Try to find and fix incomplete JSON
      const jsonMatch = fullReply.match(/\{[\s\S]*"type"\s*:\s*"estimate"[\s\S]*\}/);
      if (jsonMatch) {
        let jsonStr = jsonMatch[0];
        
        try {
          const estimateData = JSON.parse(jsonStr);
          if (estimateData.type === "estimate" && estimateData.items) {
            console.log("🟢 Successfully parsed complete JSON");
            return { type: "estimate", data: estimateData };
          }
        } catch (parseError) {
          console.log("🟡 JSON incomplete, attempting to fix...");
          
          const lastCompleteItemMatch = jsonStr.lastIndexOf('}, {');
          if (lastCompleteItemMatch !== -1) {
            const itemsStartMatch = jsonStr.indexOf('"items": [');
            if (itemsStartMatch !== -1) {
              const itemsStart = jsonStr.substring(0, lastCompleteItemMatch + 1);
              const fixedJson = itemsStart + ' ] }';
              
              try {
                const estimateData = JSON.parse(fixedJson);
                if (estimateData.type === "estimate" && estimateData.items && estimateData.items.length > 0) {
                  console.log(`🟢 Successfully recovered ${estimateData.items.length} items from truncated JSON`);
                  return { type: "estimate", data: estimateData };
                }
              } catch (fixError) {
                console.log("🔴 Failed to fix JSON:", fixError.message);
              }
            }
          }
        }
      }

      // Method 3: Try parsing entire reply
      const estimateData = JSON.parse(fullReply);
      if (estimateData.type === "estimate" && estimateData.items) {
        console.log("🟢 Entire reply is valid JSON");
        return { type: "estimate", data: estimateData };
      }
    } catch (e) {
      console.log("🟡 All JSON parsing attempts failed:", e.message);
      console.log("🟡 Treating as regular message");
    }

    return { type: "message", data: fullReply };
  };

  const handleSend = async () => {
    if (!inputValue.trim() || isLoading) return;

    const currentInput = inputValue.trim();

    // Add user message to chat
    const userMessage = {
      id: Date.now(),
      role: "user",
      content: currentInput,
      timestamp: new Date(),
    };
    addMessage(projectId, userMessage);
    setInputValue("");
    setIsLoading(true);
    setError(null);

    try {
      const result = await callGrokEstimate(currentInput);
      
      console.log("🟢 AIChatPanel: Got result from Grok:", result);

      let parsedData = result.data;
      if (typeof result.data === 'string') {
        try {
          parsedData = JSON.parse(result.data);
        } catch (e) {
          parsedData = result.data;
        }
      }

      const isEstimate = result.type === "estimate" || parsedData?.type === "estimate";
      
      if (isEstimate) {
        console.log("🟢 AIChatPanel: Estimate type response detected");
        
        const items = result.data?.items || parsedData?.items || [];
        
        if (items.length > 0) {
          callEstimateGenerated(items);

          const successMessage = {
            id: Date.now() + 1,
            role: "assistant",
            content: `✅ **Estimate Generated Successfully!**

📊 I've generated **${items.length} items** and populated them in your estimate form.

You can now:
- Review each item in the form on the right (or below on mobile)
- Adjust quantities, costs, or markups as needed
- Add or remove items
- Click "Save Estimate" when you're ready

The estimate is **not saved yet** - you have full control to modify it before saving!`,
            timestamp: new Date(),
          };
          addMessage(projectId, successMessage);
        }
      } else {
        console.log("🟢 AIChatPanel: Regular message response");
        const aiMessage = {
          id: Date.now() + 1,
          role: "assistant",
          content: typeof result.data === 'string' ? result.data : JSON.stringify(result.data),
          timestamp: new Date(),
        };
        addMessage(projectId, aiMessage);
      }
    } catch (err) {
      console.error("🔴 AIChatPanel: Error in handleSend:", err);
      setError(err.message || "AI failed");

      const errorMessage = {
        id: Date.now() + 1,
        role: "assistant",
        content: "Sorry, I encountered an error. Please try again or rephrase your question.",
        timestamp: new Date(),
      };
      addMessage(projectId, errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleClearHistory = () => {
    if (window.confirm("Are you sure you want to clear the chat history for this project?")) {
      clearHistory(projectId);
    }
  };

  const quickPrompts = [
    { text: "5 marla house estimate", icon: "🏠", description: "Residential construction" },
    { text: "10 marla house estimate", icon: "🏘️", description: "Medium-sized house" },
    { text: "Commercial building estimate", icon: "🏢", description: "Office/shop space" },
    { text: "Home renovation estimate", icon: "🔨", description: "Remodeling work" },
  ];

  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  return (
    <>
      {/* Mobile Toggle Button - Fixed at bottom */}
      <button
        onClick={() => setIsMobileExpanded(!isMobileExpanded)}
        className="lg:hidden fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-full shadow-2xl flex items-center justify-center z-50 hover:scale-110 transition-transform"
      >
        {isMobileExpanded ? <X className="w-6 h-6" /> : <MessageCircle className="w-6 h-6" />}
      </button>

      {/* Chat Panel */}
      <div className={`
        lg:w-96 lg:static lg:translate-x-0 lg:h-screen
        fixed inset-0 z-40
        ${isMobileExpanded ? 'translate-x-0' : 'translate-x-full'}
        transition-transform duration-300
        bg-white border-r border-neutral-200 flex flex-col
        lg:sticky lg:top-0
      `}>
        {/* Chat Header */}
        <div className="px-4 py-4 border-b border-neutral-200 bg-gradient-to-r from-primary-50 to-white flex-shrink-0">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center shadow-soft">
                <Sparkles className="w-5 h-5 text-white" strokeWidth={2} />
              </div>
              <div>
                <h3 className="font-bold text-neutral-900 text-sm">AI Assistant</h3>
                <p className="text-xs text-neutral-600">Construction Estimator</p>
              </div>
            </div>
            <button
              onClick={() => {
                closeChat();
                setIsMobileExpanded(false);
              }}
              className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-neutral-100 transition-colors"
            >
              <X className="w-4 h-4 text-neutral-600" />
            </button>
          </div>

          {/* History Toggle */}
          <div className="flex items-center justify-between">
            <button
              onClick={() => setShowHistory(!showHistory)}
              className="flex items-center gap-2 px-3 py-1.5 bg-white border border-neutral-200 rounded-lg hover:bg-neutral-50 transition-colors text-xs font-medium text-neutral-700"
            >
              <History className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Chat History ({messages.length})</span>
              <span className="sm:hidden">History</span>
            </button>
            
            {messages.length > 1 && (
              <button
                onClick={handleClearHistory}
                className="p-1.5 text-neutral-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                title="Clear chat history"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Error Banner */}
        {error && (
          <div className="mx-4 mt-4 bg-red-50 border border-red-200 rounded-xl p-3 flex items-center gap-2 flex-shrink-0">
            <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
            <p className="text-xs text-red-700 flex-1">{error}</p>
            <button onClick={() => setError(null)} className="text-red-600">
              <X className="w-3 h-3" />
            </button>
          </div>
        )}

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
          {messages.length <= 1 && (
            <div className="text-center space-y-4 pt-4">
              <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-600 rounded-2xl flex items-center justify-center shadow-large mx-auto">
                <Sparkles className="w-8 h-8 text-white" strokeWidth={2} />
              </div>
              <h4 className="text-lg font-bold text-neutral-900">
                Ready to create an estimate?
              </h4>
              <p className="text-sm text-neutral-600 px-4">
                I'll ask you questions to understand your project and generate a detailed estimate.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-6">
                {quickPrompts.map((prompt, index) => (
                  <button
                    key={index}
                    onClick={() => setInputValue(prompt.text)}
                    className="p-3 bg-neutral-50 border border-neutral-200 rounded-xl text-left hover:border-primary-500 hover:bg-primary-50 transition-all group"
                  >
                    <div className="text-xl mb-1">{prompt.icon}</div>
                    <p className="text-xs font-medium text-neutral-900 group-hover:text-primary-600">
                      {prompt.text}
                    </p>
                    <p className="text-xs text-neutral-500 mt-0.5">{prompt.description}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex gap-2 ${
                message.role === "user" ? "flex-row-reverse" : "flex-row"
              }`}
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                  message.role === "user"
                    ? "bg-gradient-to-br from-secondary-400 to-secondary-600"
                    : "bg-gradient-to-br from-primary-500 to-primary-600"
                }`}
              >
                {message.role === "user" ? (
                  <User className="w-4 h-4 text-white" strokeWidth={2} />
                ) : (
                  <Bot className="w-4 h-4 text-white" strokeWidth={2} />
                )}
              </div>

              <div
                className={`flex-1 ${
                  message.role === "user" ? "flex flex-col items-end" : ""
                }`}
              >
                <div
                  className={`rounded-xl px-3 py-2 max-w-[85%] ${
                    message.role === "user"
                      ? "bg-gradient-to-br from-primary-500 to-primary-600 text-white"
                      : "bg-neutral-100 text-neutral-900"
                  }`}
                >
                  <div className="prose prose-sm max-w-none [&>*]:text-inherit [&_strong]:font-semibold [&_p]:mb-2 [&_p:last-child]:mb-0">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {message.content}
                    </ReactMarkdown>
                  </div>
                </div>
                <p className="text-xs text-neutral-500 mt-1 px-1">
                  {formatTime(message.timestamp)}
                </p>
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-primary-600 rounded-full flex items-center justify-center flex-shrink-0">
                <Bot className="w-4 h-4 text-white" strokeWidth={2} />
              </div>
              <div className="bg-neutral-100 rounded-xl px-3 py-2 flex items-center gap-2">
                <Loader2 className="w-4 h-4 text-primary-600 animate-spin" />
                <span className="text-sm text-neutral-600">Thinking...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="border-t border-neutral-200 p-3 bg-white flex-shrink-0">
          <div className="flex gap-2">
            <textarea
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Describe your project or answer the question..."
              className="flex-1 px-3 py-2 border-2 border-neutral-200 rounded-xl focus:border-primary-500 focus:outline-none resize-none text-sm"
              rows="2"
              disabled={isLoading}
            />
            <button
              onClick={handleSend}
              disabled={!inputValue.trim() || isLoading}
              className="w-10 h-10 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-xl flex items-center justify-center hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:hover:shadow-none flex-shrink-0"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" strokeWidth={2} />
              )}
            </button>
          </div>
          <p className="text-xs text-neutral-500 mt-2 text-center">
            AI-powered estimator. Items will appear in the form.
          </p>
        </div>
      </div>

      {/* Mobile Backdrop */}
      {isMobileExpanded && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 backdrop-blur-sm z-30"
          onClick={() => setIsMobileExpanded(false)}
        />
      )}
    </>
  );
};

export default AIChatPanel;