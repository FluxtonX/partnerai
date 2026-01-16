// import React, { createContext, useContext, useState } from 'react';

// const ChatContext = createContext();

// export const ChatProvider = ({ children }) => {
//   const [isChatOpen, setIsChatOpen] = useState(false);
//   const [currentProjectId, setCurrentProjectId] = useState(null);

//   const openChat = (projectId = null) => {
//     setCurrentProjectId(projectId);
//     setIsChatOpen(true);
//   };

//   const closeChat = () => {
//     setIsChatOpen(false);
//     setCurrentProjectId(null);
//   };

//   return (
//     <ChatContext.Provider value={{
//       isChatOpen,
//       currentProjectId,
//       openChat,
//       closeChat
//     }}>
//       {children}
//     </ChatContext.Provider>
//   );
// };

// export const useChat = () => useContext(ChatContext);

// src/contexts/ChatContext.jsx
import React, { createContext, useContext, useState } from "react";

const ChatContext = createContext();

export const ChatProvider = ({ children }) => {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [currentProjectId, setCurrentProjectId] = useState(null);
  const [chatHistories, setChatHistories] = useState({}); // { projectId: [...messages] }
  const [onEstimateGenerated, setOnEstimateGenerated] = useState(null);

  const openChat = (projectId = null) => {
    setCurrentProjectId(projectId);
    setIsChatOpen(true);
  };

  const closeChat = () => {
    setIsChatOpen(false);
  };

  const addMessage = (projectId, message) => {
    setChatHistories((prev) => ({
      ...prev,
      [projectId]: [...(prev[projectId] || []), message],
    }));
  };

  const clearHistory = (projectId) => {
    setChatHistories((prev) => ({
      ...prev,
      [projectId]: [],
    }));
  };

  const getHistory = (projectId) => {
    return chatHistories[projectId] || [];
  };

  return (
    <ChatContext.Provider
      value={{
        isChatOpen,
        currentProjectId,
        openChat,
        closeChat,
        addMessage,
        clearHistory,
        getHistory,

        // expose as function-safe wrapper
        onEstimateGenerated,
        setOnEstimateGenerated: (fn) => {
          console.log("REGISTER CALLBACK IN CONTEXT:", fn);
          setOnEstimateGenerated(() => fn);
        },
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => useContext(ChatContext);
