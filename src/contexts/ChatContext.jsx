


import React, { createContext, useContext, useState } from 'react';

const ChatContext = createContext();

export const ChatProvider = ({ children }) => {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [currentProjectId, setCurrentProjectId] = useState(null);

  const openChat = (projectId = null) => {
    setCurrentProjectId(projectId);
    setIsChatOpen(true);
  };

  const closeChat = () => {
    setIsChatOpen(false);
    setCurrentProjectId(null);
  };

  return (
    <ChatContext.Provider value={{ 
      isChatOpen, 
      currentProjectId,
      openChat, 
      closeChat 
    }}>
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => useContext(ChatContext);