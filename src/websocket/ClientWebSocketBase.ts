//@ts-nocheck
import useWebSocket from "react-use-websocket";
import {useEffect, useState} from "react";
import {useSearchParams} from "react-router-dom";
import {loadConfig} from "../config.ts";

export const ClientWebSocket = () => {
    const [socketUrl, setSocketUrl] = useState<string>();
    const [messageHistory, setMessageHistory] = useState([]);

    const [searchParams] = useSearchParams();
    const [username, setUsername] = useState('');
    const [newConfig, setNewConfig] = useState<boolean>(false);

    useEffect(() => {
        const openWebsocket = async () => {
            try {
                const config = await loadConfig();
                const username = searchParams.get('username') ? searchParams.get('username') : null;
                try {
                    console.log('config:', config?.websocket);
                    if (username !== null && config?.websocket != null) {
                        setUsername(username);
                        console.log('Connecting to WS with username:', username);
                        setSocketUrl(config?.websocket + "/showcase?user=" + username);
                        // console.log('Socket URL:', socketUrl);
                    } else {
                        console.log('Cant Connect To WS');
                    }
                } catch (error) {
                    console.error('Error connecting to WS:', error);
                }
            } catch (error) {
                console.error('Error loading config:', error);
            }
        }
        openWebsocket()
    }, [searchParams]);


    const {
        lastMessage,
    } = useWebSocket(socketUrl,{
        reconnectInterval: 3000,
        reconnectAttempts: Infinity,
        shouldReconnect: (closeEvent) => socketUrl !== "",
        onReconnectStop: () => {
            if (socketUrl !== "") {
                setTimeout(() => {
                    setSocketUrl((prev) => prev);
                }, 1000);
            }
        },
    });

    useEffect(() => {
        if (lastMessage) {
            let parsedMessage;
            console.log('Received message:', lastMessage.data);
            try {
                parsedMessage = JSON.parse(lastMessage.data);
            } catch (e) {
                console.error('Could not parse message', e);
                return
            }

            switch (parsedMessage.type) {
                case 'configUpdated':
                    console.log('Received config update');
                    setNewConfig(true);
                    break;
                default:
                    console.log('Unknown message type', parsedMessage.type);
            }
            setMessageHistory((prev) => prev.concat(lastMessage));
        }
    }, [lastMessage]);

    return {
        username,
        setNewConfig,
        newConfig
    }
}