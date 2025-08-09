// @ts-nocheck
import { useEffect, useState, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { HubConnectionBuilder, LogLevel, HubConnection } from "@microsoft/signalr";
import { SnackbarProps } from "../ui/dashboard/components/Snackbars.tsx";
import { loadConfig } from "../config.ts";
import {schedulesData} from "../ui/dashboard/client/ScheduleMenu.tsx";

interface AccountInformation {
    id: string;
    UserName: string;
    Email: string;
}

export const Websocket = () => {
    const navigate = useNavigate();
    const loggedIn = sessionStorage.getItem('loggedIn');

    const connectionRef = useRef<HubConnection | null>(null);

    const [registeredDisplays, setRegisteredDisplays] = useState<any[]>([]); // Use any[] for now, or define a DisplayStatus interface
    const [unRegisteredDisplays, setUnRegisteredDisplays] = useState<any[]>([]); // Use any[] for now
    const [uploading, setUploading] = useState<boolean>(false);
    const [schedule, setSchedule] = useState<string>('default');
    const [schedules, setSchedules] = useState<schedulesData[]>([]);
    const [fileNames, setFileNames] = useState<string[]>([]);
    const [admins, setAdmins] = useState<string[]>([]); // Assuming a list of usernames or IDs
    const [newConfig, setNewConfig] = useState<boolean>(false);
    const [accountInformation, setAccountInformation] = useState<AccountInformation>(''); // Initialize with null

    const [snackbarOpen, setSnackbarOpen] = useState(false);
    const [snackbarProps, setSnackbarProps] = useState<SnackbarProps>({
        setOpen: () => {},
        open: false,
        message: '',
        status: 'info',
    });

    // Effect for handling snackbar state
    useEffect(() => {
        if (!snackbarOpen) {
            setSnackbarProps((prev) => ({
                ...prev,
                open: false,
                message: '',
                status: 'info',
            }));
        }
    }, [snackbarOpen]);

    // Initial check for login status
    useEffect(() => {
        if (!loggedIn) {
            navigate('/signin');
        }
    }, [loggedIn, navigate]);

    // Main SignalR connection effect
    useEffect(() => {
        const setupSignalR = async () => {
            if (!loggedIn) {
                // If not logged in, don't try to connect. The initial check above handles navigation.
                return;
            }

            const config = await loadConfig();
            if (!config?.webAppUri) {
                console.error('Cannot connect to SignalR: Web API URL missing in config.');
                return;
            }

            // Dispose of existing connection if it exists
            if (connectionRef.current) {
                try {
                    console.log("Stopping existing SignalR connection for admin...");
                    await connectionRef.current.stop();
                } catch (error) {
                    console.warn("Error stopping existing admin SignalR connection:", error);
                } finally {
                    connectionRef.current = null;
                }
            }

            const hubUrl = `${config.webAppUri}/adminhub`;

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

            connectionRef.current = connection; // Store the connection instance

            // --- Register SignalR Hub Event Listeners ---
            connection.on("UpdateDisplayStatuses", (registeredJson: string, unRegisteredJson: string) => {
                console.log('Received UpdateDisplayStatuses:', registeredJson, unRegisteredJson);
                try {
                    setRegisteredDisplays(JSON.parse(registeredJson));
                    setUnRegisteredDisplays(JSON.parse(unRegisteredJson));
                } catch (e) {
                    console.error('Failed to parse display statuses:', e);
                }
            });

            connection.on("ReceiveAccountInformation", (accountInfoJson: string) => {
                console.log('Received Account Information:', accountInfoJson);
                try {
                    setAccountInformation(JSON.parse(accountInfoJson));
                } catch (e) {
                    console.error('Failed to parse account information:', e);
                }
            });

            connection.on("ReceiveFilesForUser", (filesJson: string) => {
                console.log('Received files for user:', filesJson);
                try {
                    setFileNames(JSON.parse(filesJson));
                } catch (e) {
                    console.error('Failed to parse files for user:', e);
                }
            });

            connection.on("ReceiveAdminList", (adminsJson: string) => {
                console.log('Received Admin List:', adminsJson);
                try {
                    setAdmins(JSON.parse(adminsJson));
                } catch (e) {
                    console.error('Failed to parse admin list:', e);
                }
            });

            connection.on("ConfigUpdated", () => {
                console.log('Received ConfigUpdated notification');
                setNewConfig(true);
                setSnackbarOpen(true);
                setSnackbarProps({
                    setOpen: setSnackbarOpen,
                    open: true,
                    message: 'Display configuration updated.',
                    status: 'info',
                });
            });

            connection.on("AdminMessage", (message: string) => {
                console.log('Received Admin Message:', message);
                setSnackbarOpen(true);
                setSnackbarProps({
                    setOpen: setSnackbarOpen,
                    open: true,
                    message: message,
                    status: 'info',
                });
            });

            connection.on("SuccessMessage", (message: string) => {
                console.log('Received Success Message:', message);
                setSnackbarOpen(true);
                setSnackbarProps({
                    setOpen: setSnackbarOpen,
                    open: true,
                    message: message,
                    status: 'success',
                });
            })

            connection.on("ErrorMessage", (error: string) => {
                console.error('Received Error Message:', error);
                setSnackbarOpen(true);
                setSnackbarProps({
                    setOpen: setSnackbarOpen,
                    open: true,
                    message: `Error: ${error}`,
                    status: 'error',
                });
            });

            // --- Start the Connection ---
            try {
                await connection.start();
                console.log("SignalR Admin Connected with ID:", connection.connectionId);
                // After connection, you might want to immediately request initial data
                await connection.invoke("GetAccountInformation");
                await connection.invoke("GetDisplayStatuses");
                await connection.invoke("GetAdminList");

            } catch (err) {
                console.error("SignalR Admin Connection Error: ", err);
                // If connection fails, redirect to login if it's due to auth (e.g., 401)
                if (err && err.statusCode === 401) {
                    sessionStorage.removeItem('loggedIn');
                    navigate('/signin');
                }
            }
        };

        setupSignalR();

        return () => {
            if (connectionRef.current) {
                console.log("Stopping SignalR admin connection on unmount/re-effect...");
                connectionRef.current.stop()
                    .then(() => console.log("SignalR admin connection stopped."))
                    .catch(err => console.error("Error stopping admin SignalR connection:", err));
            }
        };
    }, [loggedIn]);

    // --- Functions to Invoke Hub Methods ---
    // These functions should now call `connection.invoke`
    const invokeHubMethod = useCallback(async (methodName: string, ...args: any[]) => {
        if (connectionRef.current && connectionRef.current.state === "Connected") {
            try {
                // Ensure the method exists on the hub for better type safety if possible
                // For example: await connectionRef.current.invoke<ReturnType>(methodName, ...args);
                await connectionRef.current.invoke(methodName, ...args);
                console.log(`Invoked hub method '${methodName}' with args:`, args);
            } catch (error) {
                console.error(`Error invoking hub method '${methodName}':`, error);
                setSnackbarOpen(true);
                setSnackbarProps({
                    setOpen: setSnackbarOpen,
                    open: true,
                    message: `Failed to execute: ${methodName}. Error: ${error.message}`,
                    status: 'error',
                });
            }
        } else {
            console.warn(`SignalR Admin connection not active. Cannot invoke '${methodName}'.`);
            setSnackbarOpen(true);
            setSnackbarProps({
                setOpen: setSnackbarOpen,
                open: true,
                message: `Connection not active. Please refresh.`,
                status: 'error',
            });
        }
    }, []); // No dependencies that change per call to avoid re-creating this callback

    // General functions to interact with the hub
    const getConnectedUsers = () => invokeHubMethod("GetDisplayStatuses");
    const getAdminList = () => invokeHubMethod("GetAdminList");
    const getAccountInformation = () => invokeHubMethod("GetAccountInformation");


    const sendClientConfig = (connectionId: string, configJson: string) => invokeHubMethod("SendClientConfig", connectionId, configJson);
    // Client configuration management
    const setNewDisplayConfig = (configJson: string) => invokeHubMethod("SetNewDisplayConfig", configJson);
    const changeFileOrder = (kioskName: string, fileNames: string[], schedule: string) => invokeHubMethod("ChangeFileOrder", kioskName, fileNames, schedule);
    const deleteFiles = (kioskName: string, schedule: string,fileNames: string[]) => invokeHubMethod("DeleteFiles",kioskName, schedule, fileNames);

    // Schedule management functions
    const addSchedule = (kioskName : string, changeStart: string, changeEnd : string) => invokeHubMethod("AddSchedule", kioskName, changeStart, changeEnd);
    const editSchedule = (kioskName : string, originalStart: string, changeStart: string, changeEnd: string) => invokeHubMethod("EditSchedule", kioskName, originalStart, changeStart, changeEnd);
    const deleteSchedule = (kioskName : string, changeStart: string) => invokeHubMethod("RemoveSchedule", kioskName, changeStart);

    // Display management functions
    const removeDisplay = (displayId: string) => invokeHubMethod("RemoveDisplay", displayId);
    const registerDisplay = (ipAddress: string, kioskName: string) => invokeHubMethod("RegisterDisplay",ipAddress, kioskName);
    const wakeOnLanDisplay = (displayId: string) => invokeHubMethod("WakeOnLanDisplay", displayId);
    const restartDisplay = (displayId: string) => invokeHubMethod("RestartDisplay", displayId);
    const shutdownDisplay = (displayId: string) => invokeHubMethod("ShutdownDisplay", displayId);
    const editDisplay = (displayId: string, nickName: string, description: string, macAddress: string | null) => invokeHubMethod("EditDisplay", displayId, nickName, description, macAddress);

    // Admin management functions
    const updateAdminTable = (id: string,username: string, password: string, email: string) => invokeHubMethod("UpdateAdminTable", id, username, password, email);
    const deleteAdminUser = (id: string) => invokeHubMethod("DeleteAdminUser", id);
    const logout = () => {
        sessionStorage.removeItem('loggedIn');
        if (connectionRef.current) {
            connectionRef.current.stop()
                .then(() => {
                    console.log("SignalR connection stopped on logout.");
                    navigate('/signin');
                })
                .catch(err => console.error("Error stopping SignalR connection on logout:", err));
        } else {
            navigate('/signin');
        }
    }


    const readyState = connectionRef.current?.state;


    return {
        accountInformation,
        fileNames,
        schedule,
        setSchedule,
        schedules,
        setSchedules,
        readyState,
        setSnackbarProps,
        snackbarProps,
        setSnackbarOpen,
        getConnectedUsers,
        getAccountInformation,
        registeredDisplays,
        unRegisteredDisplays,
        uploading,
        setUploading,
        snackbarProps,
        setNewConfig,
        newConfig,
        getAdminList,
        admins,
        addSchedule,
        editSchedule,
        deleteSchedule,
        setNewDisplayConfig,
        sendClientConfig,
        changeFileOrder,
        deleteFiles,
        removeDisplay,
        registerDisplay,
        wakeOnLanDisplay,
        restartDisplay,
        shutdownDisplay,
        editDisplay,
        updateAdminTable,
        deleteAdminUser,
        logout
    };
};