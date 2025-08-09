import { useEffect, useState, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { HubConnectionBuilder, LogLevel, HubConnection } from "@microsoft/signalr"; // Import SignalR
import { loadConfig } from "../config.ts";

export const ClientWebSocket = () => {
    const [searchParams] = useSearchParams();
    const [username, setUsername] = useState('');
    const [newConfig, setNewConfig] = useState<boolean>(false);

    // Use a ref to store the HubConnection instance
    const connectionRef = useRef<HubConnection | null>(null);

    useEffect(() => {
        const setupSignalR = async () => {
            const config = await loadConfig();
            const kioskName = searchParams.get('username');

            if (!kioskName || !config?.webAppUri) {
                console.error('Cannot connect to SignalR: Username or API URL missing in config.');
                return;
            }

            setUsername(kioskName);

            // If a connection already exists, dispose it before creating a new one
            if (connectionRef.current) {
                try {
                    await connectionRef.current.stop();
                } catch (error) {
                    console.warn("Error stopping existing SignalR connection:", error);
                } finally {
                    connectionRef.current = null;
                }
            }

            const hubUrl = `${config.webAppUri}/clienthub`;

            const connection = new HubConnectionBuilder()
                .withUrl(hubUrl, {
                    withCredentials: true
                })
                .withAutomaticReconnect({
                    nextRetryDelayInMilliseconds: retryContext => {
                        if (retryContext.elapsedMilliseconds < 120000) {
                            return Math.random() * 5000;
                        }
                        return 30000;
                    }
                })
                .configureLogging(LogLevel.Information)
                .build();

            connectionRef.current = connection;

            // Set up event listeners for messages from the Hub
            connection.on("ReceiveInitialConfig", (configJson: string) => {
                console.log("Received initial config:", configJson);
                // You might want to do something with this config, e.g., update state
            });

            connection.on("ConfigUpdated", () => {
                console.log("Received config update notification");
                setNewConfig(true); // Trigger re-fetch of config in parent component
            });

            connection.on("ErrorMessage", (message: string) => {
                console.error("Received error message from hub:", message);
            });


            // Start the connection
            try {
                await connection.start();
                console.log("SignalR Connected with ID:", connection.connectionId);

                // After successful connection, register the client with the hub
                // The RegisterClient method is defined in your ClientHub.cs
                await connection.invoke("RegisterClient", kioskName);
                console.log(`Client '${kioskName}' registered with SignalR Hub.`);

            } catch (err) {
                console.error("SignalR Connection Error: ", err);
                // Handle connection errors (e.g., show a message to the user, retry)
            }
        };

        setupSignalR();

        // Cleanup function for when the component unmounts
        return () => {
            if (connectionRef.current) {
                console.log("Stopping SignalR connection...");
                connectionRef.current.stop()
                    .then(() => console.log("SignalR connection stopped."))
                    .catch(err => console.error("Error stopping SignalR connection:", err));
            }
        };
    }, [searchParams]); // Re-run effect if searchParams change (e.g., username changes)


    return {
        username,
        setNewConfig,
        newConfig,
    };
};