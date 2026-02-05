



// import React, { createContext, useContext, useState, useRef } from "react";

// const ChatContext = createContext();

// export const ChatProvider = ({ children }) => {
//   const [isChatOpen, setIsChatOpen] = useState(false);
//   const [currentProjectId, setCurrentProjectId] = useState(null);
//   const [chatHistories, setChatHistories] = useState({});

//   const onEstimateGeneratedRef = useRef(null);

//   const openChat = (projectId = null) => {
//     setCurrentProjectId(projectId);
//     setIsChatOpen(true);
//   };

//   const closeChat = () => setIsChatOpen(false);

//   const addMessage = (projectId, message) => {
//     setChatHistories((prev) => ({
//       ...prev,
//       [projectId]: [...(prev[projectId] || []), message],
//     }));
//   };

//   const clearHistory = (projectId) => {
//     setChatHistories((prev) => ({ ...prev, [projectId]: [] }));
//   };

//   const getHistory = (projectId) => chatHistories[projectId] || [];

//   const setOnEstimateGenerated = (fn) => {
//     console.log("REGISTER CALLBACK IN CONTEXT:", fn);
//     onEstimateGeneratedRef.current = fn;
//   };

//  const callEstimateGenerated = (items) => {
//   console.log("🟣 ChatContext: callEstimateGenerated called with items:", items);
//   console.log("🟣 ChatContext: Current callback ref:", onEstimateGeneratedRef.current);
//   console.log("🟣 ChatContext: Callback type:", typeof onEstimateGeneratedRef.current);
  
//   if (typeof onEstimateGeneratedRef.current === "function") {
//     console.log("🟣 ChatContext: Calling registered callback");
//     try {
//       onEstimateGeneratedRef.current(items);
//       console.log("✅ ChatContext: Callback executed successfully");
//     } catch (e) {
//       console.error("🔴 ChatContext: CALLBACK FAILED:", e);
//       console.error("🔴 Stack trace:", e.stack);
//     }
//   } else {
//     console.warn("🟠 ChatContext: onEstimateGenerated NOT REGISTERED");
//     console.warn("🟠 Ref value:", onEstimateGeneratedRef.current);
//   }
// };

//   return (
//     <ChatContext.Provider
//       value={{
//         isChatOpen,
//         currentProjectId,
//         openChat,
//         closeChat,
//         addMessage,
//         clearHistory,
//         getHistory,
//         setOnEstimateGenerated,
//         callEstimateGenerated,
//       }}
//     >
//       {children}
//     </ChatContext.Provider>
//   );
// };

// export const useChat = () => useContext(ChatContext);



import React, { createContext, useContext, useState, useRef, useCallback } from "react";
import { supabase } from "../utils/supabase";
import { useAuth } from "./AuthContext";

const ChatContext = createContext();

export const ChatProvider = ({ children }) => {
  const { user } = useAuth();
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [currentProjectId, setCurrentProjectId] = useState(null);
  const [chatHistories, setChatHistories] = useState({});
  const [loadingHistories, setLoadingHistories] = useState({});

  const onEstimateGeneratedRef = useRef(null);

  // ==================== DATABASE FUNCTIONS ====================

  // Load messages from database
  const loadMessagesFromDB = async (projectId) => {
    if (!user?.id || !projectId) return [];

    try {
      console.log('📥 Loading messages from database for project:', projectId);
      
      const { data, error } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('project_id', projectId)
        .eq('profile_id', user.id)
        .order('created_at', { ascending: true })
        .limit(100); // Limit to last 100 messages

      if (error) {
        console.error('Error loading messages from DB:', error);
        return [];
      }

      console.log('✅ Loaded', data?.length || 0, 'messages from database');

      return data.map(msg => ({
        id: msg.id,
        role: msg.role,
        content: msg.content,
        timestamp: new Date(msg.created_at),
        messageType: msg.message_type || 'text',
      }));
    } catch (err) {
      console.error('Error in loadMessagesFromDB:', err);
      return [];
    }
  };

  // Save message to database
  const saveMessageToDB = async (projectId, message) => {
    if (!user?.id || !projectId) return;

    try {
      console.log('💾 Saving message to database:', message.role);
      
      const { error } = await supabase
        .from('chat_messages')
        .insert({
          project_id: projectId,
          profile_id: user.id,
          role: message.role,
          content: message.content,
          message_type: message.messageType || 'text',
        });

      if (error) {
        console.error('Error saving message to DB:', error);
      } else {
        console.log('✅ Message saved to database');
      }
    } catch (err) {
      console.error('Error in saveMessageToDB:', err);
    }
  };

  // Clear history from database
  const clearHistoryFromDB = async (projectId) => {
    if (!user?.id || !projectId) return;

    try {
      const { error } = await supabase
        .from('chat_messages')
        .delete()
        .eq('project_id', projectId)
        .eq('profile_id', user.id);

      if (error) {
        console.error('Error clearing history from DB:', error);
      } else {
        console.log('✅ History cleared from database');
      }
    } catch (err) {
      console.error('Error in clearHistoryFromDB:', err);
    }
  };

  // ==================== CHAT FUNCTIONS ====================

  const openChat = useCallback(async (projectId = null) => {
    console.log('🔓 Opening chat for project:', projectId);
    
    setCurrentProjectId(projectId);
    setIsChatOpen(true);

    // Load messages from database if not already loaded and user is logged in
    if (projectId && user?.id && !chatHistories[projectId] && !loadingHistories[projectId]) {
      setLoadingHistories(prev => ({ ...prev, [projectId]: true }));
      
      const messages = await loadMessagesFromDB(projectId);
      
      setChatHistories(prev => ({
        ...prev,
        [projectId]: messages,
      }));
      
      setLoadingHistories(prev => ({ ...prev, [projectId]: false }));
    }
  }, [chatHistories, loadingHistories, user, loadMessagesFromDB]);

  const closeChat = () => {
    console.log('🔒 Closing chat');
    setIsChatOpen(false);
  };

  const addMessage = useCallback(async (projectId, message) => {
    console.log('➕ Adding message:', message.role, 'for project:', projectId);
    
    // Add to local state immediately for UI responsiveness
    setChatHistories((prev) => ({
      ...prev,
      [projectId]: [...(prev[projectId] || []), message],
    }));

    // Save to database in background if user is logged in
    if (user?.id) {
      await saveMessageToDB(projectId, message);
    }
  }, [user, saveMessageToDB]);

  const clearHistory = useCallback(async (projectId) => {
    console.log('🗑️ Clearing history for project:', projectId);
    
    // Clear from local state
    setChatHistories((prev) => ({ ...prev, [projectId]: [] }));
    
    // Clear from database if user is logged in
    if (user?.id) {
      await clearHistoryFromDB(projectId);
    }
  }, [user, clearHistoryFromDB]);

  const getHistory = (projectId) => {
    return chatHistories[projectId] || [];
  };

  // ==================== ESTIMATE GENERATION CALLBACKS ====================

  const setOnEstimateGenerated = (fn) => {
    console.log("🔷 REGISTER CALLBACK IN CONTEXT:", typeof fn);
    onEstimateGeneratedRef.current = fn;
  };

  const callEstimateGenerated = (items) => {
    console.log("🟣 ChatContext: callEstimateGenerated called with items:", items);
    console.log("🟣 ChatContext: Current callback ref:", onEstimateGeneratedRef.current);
    console.log("🟣 ChatContext: Callback type:", typeof onEstimateGeneratedRef.current);
    
    if (typeof onEstimateGeneratedRef.current === "function") {
      console.log("🟣 ChatContext: Calling registered callback");
      try {
        onEstimateGeneratedRef.current(items);
        console.log("✅ ChatContext: Callback executed successfully");
      } catch (e) {
        console.error("🔴 ChatContext: CALLBACK FAILED:", e);
        console.error("🔴 Stack trace:", e.stack);
      }
    } else {
      console.warn("🟠 ChatContext: onEstimateGenerated NOT REGISTERED");
      console.warn("🟠 Ref value:", onEstimateGeneratedRef.current);
    }
  };

  // ==================== CONVERSATION CONTEXT ====================

  // Get conversation context (last N messages for AI)
  const getConversationContext = useCallback((projectId, limit = 6) => {
    const messages = chatHistories[projectId] || [];
    return messages.slice(-limit).map(msg => ({
      role: msg.role,
      content: msg.content,
    }));
  }, [chatHistories]);

  // Update conversation context in database (optional - for advanced features)
  const updateConversationContext = useCallback(async (projectId, contextData) => {
    if (!user?.id || !projectId) return;

    try {
      const { error } = await supabase
        .from('ai_conversation_context')
        .upsert({
          project_id: projectId,
          profile_id: user.id,
          ...contextData,
          updated_at: new Date().toISOString(),
        }, {
          onConflict: 'project_id,profile_id'
        });

      if (error) {
        console.error('Error updating conversation context:', error);
      }
    } catch (err) {
      console.error('Error in updateConversationContext:', err);
    }
  }, [user]);

  return (
    <ChatContext.Provider
      value={{
        // Original state
        isChatOpen,
        currentProjectId,
        
        // Original functions
        openChat,
        closeChat,
        addMessage,
        clearHistory,
        getHistory,
        setOnEstimateGenerated,
        callEstimateGenerated,
        
        // New features
        loadingHistories,
        getConversationContext,
        updateConversationContext,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChat must be used within ChatProvider');
  }
  return context;
};