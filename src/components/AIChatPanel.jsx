// import React, { useState, useEffect, useRef } from 'react';
// import { Send, Sparkles, X, Loader2, User, Bot, Minimize2 } from 'lucide-react';

// const AIChatPanel = ({ user, onClose }) => {
//   const [messages, setMessages] = useState([
//     {
//       id: 1,
//       role: 'assistant',
//       content: "Hi! I'm your AI assistant. How can I help you today?",
//       timestamp: new Date()
//     }
//   ]);
//   const [inputValue, setInputValue] = useState('');
//   const [isLoading, setIsLoading] = useState(false);
//   const messagesEndRef = useRef(null);

//   const scrollToBottom = () => {
//     messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
//   };

//   useEffect(() => {
//     scrollToBottom();
//   }, [messages]);

//   const handleSend = async () => {
//     if (!inputValue.trim() || isLoading) return;

//     const userMessage = {
//       id: messages.length + 1,
//       role: 'user',
//       content: inputValue.trim(),
//       timestamp: new Date()
//     };

//     setMessages(prev => [...prev, userMessage]);
//     setInputValue('');
//     setIsLoading(true);

//     // Simulate AI response
//     setTimeout(() => {
//       const aiMessage = {
//         id: messages.length + 2,
//         role: 'assistant',
//         content: getAIResponse(inputValue.trim()),
//         timestamp: new Date()
//       };
//       setMessages(prev => [...prev, aiMessage]);
//       setIsLoading(false);
//     }, 1500);
//   };

//   const getAIResponse = (question) => {
//     const lowerQuestion = question.toLowerCase();
    
//     if (lowerQuestion.includes('estimate') || lowerQuestion.includes('quote')) {
//       return "I can help you create an estimate! To get started, I'll need:\n\n1. Project type\n2. Square footage\n3. Client name\n4. Materials needed\n\nShall we begin?";
//     } else if (lowerQuestion.includes('project')) {
//       return "I can help with projects! You can:\n\n• Create new projects\n• View project details\n• Update project status\n• Add team members\n\nWhat would you like to do?";
//     } else {
//       return "I'm here to help! I can assist with:\n\n• Creating estimates\n• Managing projects\n• Client communication\n• Invoice generation\n\nWhat do you need help with?";
//     }
//   };

//   const handleKeyPress = (e) => {
//     if (e.key === 'Enter' && !e.shiftKey) {
//       e.preventDefault();
//       handleSend();
//     }
//   };

//   const quickPrompts = [
//     { text: 'Create an estimate', icon: '📝' },
//     { text: 'Show my projects', icon: '📊' },
//     { text: 'Add a client', icon: '👤' },
//     { text: 'Generate invoice', icon: '💳' }
//   ];

//   const formatTime = (date) => {
//     return new Date(date).toLocaleTimeString('en-US', { 
//       hour: 'numeric', 
//       minute: '2-digit',
//       hour12: true 
//     });
//   };

//   return (
//     <div className="w-96 bg-white border-r border-neutral-200 flex flex-col h-screen sticky top-0">
//       {/* Chat Header */}
//       <div className="px-4 py-4 border-b border-neutral-200 flex items-center justify-between bg-gradient-to-r from-primary-50 to-white">
//         <div className="flex items-center gap-3">
//           <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center shadow-soft">
//             <Sparkles className="w-5 h-5 text-white" strokeWidth={2} />
//           </div>
//           <div>
//             <h3 className="font-bold text-neutral-900 text-sm">AI Assistant</h3>
//             <p className="text-xs text-neutral-600">Always here to help</p>
//           </div>
//         </div>
//         <button
//           onClick={onClose}
//           className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-neutral-100 transition-colors"
//         >
//           <X className="w-4 h-4 text-neutral-600" />
//         </button>
//       </div>

//       {/* Messages Area */}
//       <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
//         {messages.length === 1 && (
//           <div className="text-center space-y-4 pt-4">
//             <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-600 rounded-2xl flex items-center justify-center shadow-large mx-auto">
//               <Sparkles className="w-8 h-8 text-white" strokeWidth={2} />
//             </div>
//             <h4 className="text-lg font-bold text-neutral-900">How can I help?</h4>
//             <p className="text-sm text-neutral-600">Ask me anything about your construction business.</p>
            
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
//             className={`flex gap-2 ${message.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
//           >
//             <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
//               message.role === 'user' 
//                 ? 'bg-gradient-to-br from-secondary-400 to-secondary-600' 
//                 : 'bg-gradient-to-br from-primary-500 to-primary-600'
//             }`}>
//               {message.role === 'user' ? (
//                 <User className="w-4 h-4 text-white" strokeWidth={2} />
//               ) : (
//                 <Bot className="w-4 h-4 text-white" strokeWidth={2} />
//               )}
//             </div>
            
//             <div className={`flex-1 ${message.role === 'user' ? 'flex flex-col items-end' : ''}`}>
//               <div className={`rounded-xl px-3 py-2 ${
//                 message.role === 'user'
//                   ? 'bg-gradient-to-br from-primary-500 to-primary-600 text-white'
//                   : 'bg-neutral-100 text-neutral-900'
//               }`}>
//                 <p className="text-sm leading-relaxed whitespace-pre-line">{message.content}</p>
//               </div>
//               <p className="text-xs text-neutral-500 mt-1 px-1">{formatTime(message.timestamp)}</p>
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
//               <span className="text-sm text-neutral-600">Thinking...</span>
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
//             placeholder="Ask me anything..."
//             className="flex-1 px-3 py-2 border-2 border-neutral-200 rounded-xl focus:border-primary-500 focus:outline-none resize-none text-sm"
//             rows="2"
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
//           AI can make mistakes. Verify important info.
//         </p>
//       </div>
//     </div>
//   );
// };

// export default AIChatPanel;






import React, { useState, useEffect, useRef } from 'react';
import { Send, Sparkles, X, Loader2, User, Bot, AlertCircle, CheckCircle } from 'lucide-react';
import { supabase } from '../utils/supabase';

const AIChatPanel = ({ user, onClose, projectId }) => {
  const [messages, setMessages] = useState([
    {
      id: 1,
      role: 'assistant',
      content: "Hi! I'm your AI assistant. I can help you create detailed estimates using AI. Just tell me about your project!",
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [collectingInfo, setCollectingInfo] = useState(false);
  const [projectData, setProjectData] = useState({
    projectType: '',
    plotSize: '',
    floors: '',
    materialsQuality: '',
    location: '',
    additionalRequirements: ''
  });
  const [collectionStep, setCollectionStep] = useState(0);
  const messagesEndRef = useRef(null);

  const collectionSteps = [
    { key: 'projectType', question: 'What type of project? (e.g., residential, commercial, renovation)' },
    { key: 'plotSize', question: 'What is the plot size in square feet?' },
    { key: 'floors', question: 'How many floors?' },
    { key: 'materialsQuality', question: 'Materials quality? (economy/standard/premium)' },
    { key: 'location', question: 'Project location?' },
    { key: 'additionalRequirements', question: 'Any additional requirements? (basement, parking, special features)' }
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Call Grok Edge Function
// CHANGE THIS:


// const callGrokEstimate = async (data) => {
//   try {
//     const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    
//     if (sessionError || !session) {
//       throw new Error('No active session. Please log in again.');
//     }

//     const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
//     const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

//     console.log('Calling Edge Function...');
//     console.log('URL:', `${supabaseUrl}/functions/v1/ai-estimate`);

//     const response = await fetch(`${supabaseUrl}/functions/v1/ai-estimate`, {
//       method: 'POST',
//       headers: {
//         'Content-Type': 'application/json',
//         'Authorization': `Bearer ${session.access_token}`,
//         'apikey': anonKey  // ← CRITICAL: This is required
//       },
//       body: JSON.stringify({
//         projectData: data
//       })
//     });

//     console.log('Response status:', response.status);

//     if (!response.ok) {
//       const errorText = await response.text();
//       console.error('Edge Function Error:', errorText);
//       throw new Error(`Edge Function failed: ${response.status} - ${errorText}`);
//     }

//     const result = await response.json();
//     console.log('Edge Function result:', result);
    
//     if (!result.success) {
//       throw new Error(result.error || 'Failed to generate estimate');
//     }

//     return result; // Return full result object
//   } catch (err) {
//     console.error('Error calling Edge Function:', err);
//     throw err;
//   }
// };

// const callGrokEstimate = async (data) => {
//   try {
//     const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    
//     if (sessionError || !session) {
//       throw new Error('No active session. Please log in again.');
//     }

//     const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
//     const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

//     // DEBUG: Log to check if env vars are loaded
//     console.log('=== DEBUG INFO ===');
//     console.log('Supabase URL:', supabaseUrl);
//     console.log('Anon Key exists:', !!anonKey);
//     console.log('Anon Key length:', anonKey?.length);
//     console.log('Session exists:', !!session);
//     console.log('Access Token exists:', !!session?.access_token);
//     console.log('==================');

//     if (!supabaseUrl || !anonKey) {
//       throw new Error('Missing Supabase environment variables. Check your .env file.');
//     }

//     const response = await fetch(`${supabaseUrl}/functions/v1/ai-estimate`, {
//       method: 'POST',
//       headers: {
//         'Content-Type': 'application/json',
//         'Authorization': `Bearer ${session.access_token}`,
//         'apikey': anonKey
//       },
//       body: JSON.stringify({
//         projectData: data
//       })
//     });

//     console.log('Response status:', response.status);

//     if (!response.ok) {
//       const errorText = await response.text();
//       console.error('Edge Function Error Response:', errorText);
//       throw new Error(`Edge Function failed: ${response.status} - ${errorText}`);
//     }

//     const result = await response.json();
//     console.log('Edge Function Success:', result);
    
//     if (!result.success) {
//       throw new Error(result.error || 'Failed to generate estimate');
//     }

//     return result;
//   } catch (err) {
//     console.error('=== Error Details ===');
//     console.error('Error name:', err.name);
//     console.error('Error message:', err.message);
//     console.error('Error stack:', err.stack);
//     console.error('====================');
//     throw err;
//   }
// };


const callGrokEstimate = async (data) => {
  try {
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

    console.log('Calling Edge Function with prompt:', data.prompt);

    const response = await fetch(`${supabaseUrl}/functions/v1/ai-estimate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${anonKey}`,
        'apikey': anonKey
      },
      body: JSON.stringify({
        prompt: data.prompt  // Send simple prompt instead of structured data
      })
    });

    console.log('Response status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Edge Function Error:', errorText);
      throw new Error(`Edge Function failed: ${response.status} - ${errorText}`);
    }

    const result = await response.json();
    console.log('Edge Function result:', result);
    
    if (!result.success) {
      throw new Error(result.error || 'Failed to generate estimate');
    }

    return result;
  } catch (err) {
    console.error('Error calling Edge Function:', err);
    throw err;
  }
};

  // Save estimate to database
  const saveEstimateToDatabase = async (estimate, projectId) => {
    try {
      // 1. Create the estimate
      const { data: newEstimate, error: estimateError } = await supabase
        .from('estimates')
        .insert({
          project_id: projectId,
          profile_id: user.id,
          name: estimate.projectName || 'AI Generated Estimate',
          total_builder_cost: estimate.phases?.reduce((sum, phase) => sum + (phase.builderCost || 0), 0) || 0,
          total_client_cost: estimate.totalCost || 0
        })
        .select()
        .single();

      if (estimateError) throw estimateError;

      // 2. Create estimate items from phases
      if (estimate.phases && estimate.phases.length > 0) {
        const items = estimate.phases.map(phase => ({
          estimate_id: newEstimate.id,
          item: phase.name || 'Unnamed Phase',
          quantity: phase.quantity || 1,
          unit: phase.unit || 'LS',
          unit_cost: phase.materialsCost || 0,
          cost_type: 'Labor + Material',
          builder_cost: phase.builderCost || 0,
          markup: phase.markup || 0,
          client_cost: phase.clientCost || 0
        }));

        const { error: itemsError } = await supabase
          .from('estimate_items')
          .insert(items);

        if (itemsError) throw itemsError;
      }

      // 3. Update project total
      const { error: updateError } = await supabase
        .from('projects')
        .update({ 
          total_amount: estimate.totalCost || 0,
          updated_at: new Date().toISOString()
        })
        .eq('id', projectId)
        .eq('profile_id', user.id);

      if (updateError) throw updateError;

      return newEstimate;
    } catch (err) {
      console.error('Error saving estimate:', err);
      throw err;
    }
  };

// const handleSend = async () => {
//   if (!inputValue.trim() || isLoading) return;

//   const userMessage = {
//     id: messages.length + 1,
//     role: 'user',
//     content: inputValue.trim(),
//     timestamp: new Date()
//   };

//   setMessages(prev => [...prev, userMessage]);
//   const currentInput = inputValue.trim(); // Store input before clearing
//   setInputValue('');
//   setIsLoading(true);
//   setError(null);

//   try {
//     const lowerInput = currentInput.toLowerCase();

//     // Check if user wants to create estimate
//     if ((lowerInput.includes('estimate') || lowerInput.includes('quote') || lowerInput.includes('cost')) && !collectingInfo) {
//       // Start collecting project information
//       setCollectingInfo(true);
//       setCollectionStep(0);
      
//       const aiMessage = {
//         id: messages.length + 2,
//         role: 'assistant',
//         content: "Great! I'll help you create an AI-powered estimate. Let me ask you a few questions about your project.\n\n" + collectionSteps[0].question,
//         timestamp: new Date()
//       };
//       setMessages(prev => [...prev, aiMessage]);
//       setIsLoading(false); // ← ADD THIS
//       return; // ← ADD THIS
//     }

//     // If collecting info
//     if (collectingInfo) {
//       const currentStep = collectionSteps[collectionStep];
//       const updatedData = { ...projectData, [currentStep.key]: currentInput };
//       setProjectData(updatedData);

//       if (collectionStep < collectionSteps.length - 1) {
//         // Move to next question
//         const nextStep = collectionStep + 1;
//         setCollectionStep(nextStep);
        
//         const aiMessage = {
//           id: messages.length + 2,
//           role: 'assistant',
//           content: collectionSteps[nextStep].question,
//           timestamp: new Date()
//         };
//         setMessages(prev => [...prev, aiMessage]);
//         setIsLoading(false); // ← ADD THIS
//       } else {
//         // All data collected - generate estimate
//         const aiMessage = {
//           id: messages.length + 2,
//           role: 'assistant',
//           content: "Perfect! I have all the information. Generating your detailed estimate using AI... This may take a moment.",
//           timestamp: new Date()
//         };
//         setMessages(prev => [...prev, aiMessage]);

//         try {
//           // Call Grok Edge Function
//           const response = await callGrokEstimate(updatedData);
//           const estimate = response.estimate;

//           // Save to database if we have a project ID
//           if (projectId) {
//             await saveEstimateToDatabase(estimate, projectId);
//           }

//           // Format the estimate response (without markdown)
//           const estimateText = `✅ Estimate Generated Successfully!

// Project: ${estimate.projectName || 'Construction Project'}
// Total Cost: $${(estimate.totalCost || 0).toLocaleString()}
// Duration: ${estimate.totalDuration || 'N/A'}

// Breakdown:
// ${estimate.phases?.map((phase, idx) => 
//   `${idx + 1}. ${phase.name}
//    - Materials: $${(phase.materialsCost || 0).toLocaleString()}
//    - Labor: $${(phase.laborCost || 0).toLocaleString()}
//    - Client Cost: $${(phase.clientCost || 0).toLocaleString()}
//    - Duration: ${phase.duration || 'N/A'}`
// ).join('\n\n') || 'No phases available'}

// ${projectId ? '✨ This estimate has been saved to your project!' : ''}`;

//           const successMessage = {
//             id: messages.length + 3,
//             role: 'assistant',
//             content: estimateText,
//             timestamp: new Date()
//           };
//           setMessages(prev => [...prev, successMessage]);

//           // Reset collection state
//           setCollectingInfo(false);
//           setCollectionStep(0);
//           setProjectData({
//             projectType: '',
//             plotSize: '',
//             floors: '',
//             materialsQuality: '',
//             location: '',
//             additionalRequirements: ''
//           });
//         } catch (error) {
//           console.error('Error generating estimate:', error);
//           setError('Failed to generate estimate. Please try again.');
          
//           const errorMessage = {
//             id: messages.length + 3,
//             role: 'assistant',
//             content: `I encountered an error while generating the estimate: ${error.message}. Would you like to try again or create an estimate manually?`,
//             timestamp: new Date()
//           };
//           setMessages(prev => [...prev, errorMessage]);
          
//           // Reset collection state
//           setCollectingInfo(false);
//           setCollectionStep(0);
//         }
        
//         setIsLoading(false); // ← ADD THIS
//       }
//     } else {
//       // Regular conversation
//       const aiMessage = {
//         id: messages.length + 2,
//         role: 'assistant',
//         content: getAIResponse(currentInput),
//         timestamp: new Date()
//       };
//       setMessages(prev => [...prev, aiMessage]);
//       setIsLoading(false); // ← ADD THIS
//     }
//   } catch (err) {
//     console.error('Error in handleSend:', err);
//     setError('Something went wrong. Please try again.');
//     setIsLoading(false); // ← ADD THIS
//   }
// };
  const handleSend = async () => {
  if (!inputValue.trim() || isLoading) return;

  const userMessage = {
    id: messages.length + 1,
    role: 'user',
    content: inputValue.trim(),
    timestamp: new Date()
  };

  setMessages(prev => [...prev, userMessage]);
  const currentInput = inputValue.trim();
  setInputValue('');
  setIsLoading(true);
  setError(null);

  try {
    const lowerInput = currentInput.toLowerCase();

    // Check if user wants to create estimate (simple prompt)
    if (lowerInput.includes('estimate') || lowerInput.includes('quote') || lowerInput.includes('house') || lowerInput.includes('building') || lowerInput.includes('marla')) {
      
      const aiMessage = {
        id: messages.length + 2,
        role: 'assistant',
        content: "Perfect! Generating your detailed estimate using AI... This may take a moment.",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, aiMessage]);

      try {
        // Call Grok Edge Function with the user's simple prompt
        const response = await callGrokEstimate({ prompt: currentInput });
        const estimate = response.estimate;

        // Save to database if we have a project ID
        if (projectId) {
          await saveEstimateToDatabase(estimate, projectId);
        }

        // Format the estimate response
        const estimateText = `✅ Estimate Generated Successfully!

Project: ${estimate.projectName || 'Construction Project'}
Total Cost: $${(estimate.totalCost || 0).toLocaleString()}
Duration: ${estimate.totalDuration || 'N/A'}

Generated ${estimate.phases?.length || 0} items. Click "View Estimate" to see details and edit.

${projectId ? '✨ This estimate has been saved to your project!' : ''}`;

        const successMessage = {
          id: messages.length + 3,
          role: 'assistant',
          content: estimateText,
          timestamp: new Date()
        };
        setMessages(prev => [...prev, successMessage]);

      } catch (error) {
        console.error('Error generating estimate:', error);
        setError('Failed to generate estimate. Please try again.');
        
        const errorMessage = {
          id: messages.length + 3,
          role: 'assistant',
          content: `I encountered an error while generating the estimate: ${error.message}. Would you like to try again?`,
          timestamp: new Date()
        };
        setMessages(prev => [...prev, errorMessage]);
      }
      
      setIsLoading(false);
    } else {
      // Regular conversation
      const aiMessage = {
        id: messages.length + 2,
        role: 'assistant',
        content: getAIResponse(currentInput),
        timestamp: new Date()
      };
      setMessages(prev => [...prev, aiMessage]);
      setIsLoading(false);
    }
  } catch (err) {
    console.error('Error in handleSend:', err);
    setError('Something went wrong. Please try again.');
    setIsLoading(false);
  }
};


const getAIResponse = (question) => {
    const lowerQuestion = question.toLowerCase();
    
    if (lowerQuestion.includes('project')) {
      return "I can help with projects! You can:\n\n• Create new projects\n• View project details\n• Update project status\n• Add team members\n\nWhat would you like to do?";
    } else {
      return "I'm here to help! I can assist with:\n\n• Creating AI-powered estimates\n• Managing projects\n• Client communication\n• Invoice generation\n\nWhat do you need help with?";
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const quickPrompts = [
    { text: 'Create AI estimate', icon: '🤖' },
    { text: 'Show my projects', icon: '📊' },
    { text: 'Add a client', icon: '👤' },
    { text: 'Generate invoice', icon: '💳' }
  ];

  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    });
  };

  return (
    <div className="w-96 bg-white border-r border-neutral-200 flex flex-col h-screen sticky top-0">
      {/* Chat Header */}
      <div className="px-4 py-4 border-b border-neutral-200 flex items-center justify-between bg-gradient-to-r from-primary-50 to-white">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center shadow-soft">
            <Sparkles className="w-5 h-5 text-white" strokeWidth={2} />
          </div>
          <div>
            <h3 className="font-bold text-neutral-900 text-sm">AI Assistant</h3>
            <p className="text-xs text-neutral-600">Powered by Grok</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-neutral-100 transition-colors"
        >
          <X className="w-4 h-4 text-neutral-600" />
        </button>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="mx-4 mt-4 bg-red-50 border border-red-200 rounded-xl p-3 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
          <p className="text-xs text-red-700">{error}</p>
          <button onClick={() => setError(null)} className="ml-auto text-red-600">
            <X className="w-3 h-3" />
          </button>
        </div>
      )}

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {messages.length === 1 && (
          <div className="text-center space-y-4 pt-4">
            <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-600 rounded-2xl flex items-center justify-center shadow-large mx-auto">
              <Sparkles className="w-8 h-8 text-white" strokeWidth={2} />
            </div>
            <h4 className="text-lg font-bold text-neutral-900">How can I help?</h4>
            <p className="text-sm text-neutral-600">Ask me anything about your construction business.</p>
            
            <div className="grid grid-cols-2 gap-2 mt-6">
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
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex gap-2 ${message.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
          >
            <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
              message.role === 'user' 
                ? 'bg-gradient-to-br from-secondary-400 to-secondary-600' 
                : 'bg-gradient-to-br from-primary-500 to-primary-600'
            }`}>
              {message.role === 'user' ? (
                <User className="w-4 h-4 text-white" strokeWidth={2} />
              ) : (
                <Bot className="w-4 h-4 text-white" strokeWidth={2} />
              )}
            </div>
            
            <div className={`flex-1 ${message.role === 'user' ? 'flex flex-col items-end' : ''}`}>
              <div className={`rounded-xl px-3 py-2 ${
                message.role === 'user'
                  ? 'bg-gradient-to-br from-primary-500 to-primary-600 text-white'
                  : 'bg-neutral-100 text-neutral-900'
              }`}>
                <p className="text-sm leading-relaxed whitespace-pre-line">{message.content}</p>
              </div>
              <p className="text-xs text-neutral-500 mt-1 px-1">{formatTime(message.timestamp)}</p>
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

      {/* Collection Progress */}
      {collectingInfo && (
        <div className="px-4 pb-2">
          <div className="bg-primary-50 rounded-lg p-2 flex items-center gap-2">
            <Loader2 className="w-4 h-4 text-primary-600 animate-spin" />
            <span className="text-xs text-primary-700">
              Collecting project info... ({collectionStep + 1}/{collectionSteps.length})
            </span>
          </div>
        </div>
      )}

      {/* Input Area */}
      <div className="border-t border-neutral-200 p-3 bg-white">
        <div className="flex gap-2">
          <textarea
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder={collectingInfo ? "Type your answer..." : "Ask me anything..."}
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
          AI-powered by Grok. Verify important info.
        </p>
      </div>
    </div>
  );
};

export default AIChatPanel;