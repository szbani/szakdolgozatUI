//@ts-nocheck
import React, { createContext, useContext } from "react";
import { Websocket } from "./WebSocketBase.ts"; // Import the renamed hook

// Create a context to provide the SignalR hook's return values
const WebSocketContext = createContext(null);

export const WebSocketProvider = ({ children }: { children: React.ReactNode }) => {
    const adminSignalR = Websocket();

    return (
        <WebSocketContext.Provider value={adminSignalR}>
            {children}
        </WebSocketContext.Provider>
    );
};

export const useWebSocketContext = () => useContext(WebSocketContext);