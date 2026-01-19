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
// import React, { createContext, useContext, useState } from "react";

// const ChatContext = createContext();

// export const ChatProvider = ({ children }) => {
//   const [isChatOpen, setIsChatOpen] = useState(false);
//   const [currentProjectId, setCurrentProjectId] = useState(null);
//   const [chatHistories, setChatHistories] = useState({}); // { projectId: [...messages] }
//   const [onEstimateGenerated, setOnEstimateGenerated] = useState(null);

//   const openChat = (projectId = null) => {
//     setCurrentProjectId(projectId);
//     setIsChatOpen(true);
//   };

//   const closeChat = () => {
//     setIsChatOpen(false);
//   };

//   const addMessage = (projectId, message) => {
//     setChatHistories((prev) => ({
//       ...prev,
//       [projectId]: [...(prev[projectId] || []), message],
//     }));
//   };

//   const clearHistory = (projectId) => {
//     setChatHistories((prev) => ({
//       ...prev,
//       [projectId]: [],
//     }));
//   };

//   const getHistory = (projectId) => {
//     return chatHistories[projectId] || [];
//   };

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

//         // expose as function-safe wrapper
//         onEstimateGenerated,
//         setOnEstimateGenerated: (fn) => {
//           console.log("REGISTER CALLBACK IN CONTEXT:", fn);
//           setOnEstimateGenerated(() => fn);
//         },
//       }}
//     >
//       {children}
//     </ChatContext.Provider>
//   );
// };

// export const useChat = () => useContext(ChatContext);





import React, { createContext, useContext, useState, useRef } from "react";

const ChatContext = createContext();

export const ChatProvider = ({ children }) => {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [currentProjectId, setCurrentProjectId] = useState(null);
  const [chatHistories, setChatHistories] = useState({});

  const onEstimateGeneratedRef = useRef(null);

  const openChat = (projectId = null) => {
    setCurrentProjectId(projectId);
    setIsChatOpen(true);
  };

  const closeChat = () => setIsChatOpen(false);

  const addMessage = (projectId, message) => {
    setChatHistories((prev) => ({
      ...prev,
      [projectId]: [...(prev[projectId] || []), message],
    }));
  };

  const clearHistory = (projectId) => {
    setChatHistories((prev) => ({ ...prev, [projectId]: [] }));
  };

  const getHistory = (projectId) => chatHistories[projectId] || [];

  const setOnEstimateGenerated = (fn) => {
    console.log("REGISTER CALLBACK IN CONTEXT:", fn);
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
        setOnEstimateGenerated,
        callEstimateGenerated,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => useContext(ChatContext);
