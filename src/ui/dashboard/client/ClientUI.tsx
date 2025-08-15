import Box from "@mui/material/Box";
import {loadShowCaseConfig} from "../components/ConfigLoader.ts";
import {useParams} from "react-router-dom";
import {useWebSocketContext} from "../../../websocket/WebSocketContext.tsx";
import {useEffect, useState} from "react";
import CurrentPlaying from "./CurrentPlaying.tsx";
import {schedulesData} from "./ScheduleMenu.tsx";
import SpeedDialMenu from "./SpeedDialMenu.tsx";
import {useTranslation} from "react-i18next";

type ObjectFit = "contain" | "cover" | "fill" | "none" | "scale-down";

export interface slideShowProps {
    mediaType?: string,
    kioskName: string,
    fileNames?: string[],
    transitionStyle?: string,
    transitionDuration?: number,
    interval?: number,
    objectFit?: ObjectFit,
    schedule: string,
}

const ClientUI = () => {

    const [firstLoad, setFirstLoad] = useState<boolean>(true);
    const { t } = useTranslation('client');

    // @ts-ignore
    const {schedule, setSchedules, fileNames, setNewConfig, newConfig} = useWebSocketContext();
    const {clientId} = useParams() || "";
    const [slideShowConfig, setSlideShowConfig] = useState<slideShowProps>({
        mediaType: "image",
        kioskName: clientId || "",
        transitionStyle: "slide",
        transitionDuration: 1,
        interval: 5,
        objectFit: "fill",
        fileNames: [],
        schedule: schedule,
    });

    useEffect(() => {
        if (newConfig) setNewConfig(false);
        // @ts-ignore
        loadConfig(clientId);
    }, [fileNames, newConfig]);

    let now = new Date();

    useEffect(() => {
        // @ts-ignore
        loadConfig(clientId);
    }, [schedule]);


    const loadConfig = async (userId: string) => {
        try {
            now = new Date();
            console.log('loadConfig:', userId);
            const config = await loadShowCaseConfig(userId);
            console.log('config:', config);
            if (config !== null && firstLoad) {
                if (config.changeTimes.length > 0) {
                    const timesArray: schedulesData[] = [];
                    for (let i = 0; i < config.changeTimes.length; i++) {
                        if (config.changeTimes[i] !== "default") {
                            timesArray.push({
                                start: config.changeTimes[i],
                                //@ts-ignore
                                end: config?.[config.changeTimes[i]].endTime
                            });
                        }
                    }
                    setSchedules(timesArray);
                }

                if (config?.['default'].mediaType === "image") {
                    setSlideShowConfig({
                        // @ts-ignore
                        mediaType: config?.['default'].mediaType,
                        kioskName: userId,
                        // @ts-ignore
                        fileNames: config?.['default'].paths,
                        transitionStyle: config?.transitionStyle,
                        transitionDuration: config?.transitionDuration,
                        interval: config?.imageInterval,
                        // @ts-ignore
                        objectFit: config?.imageFit,
                        schedule: 'default',
                    });
                    // @ts-ignore
                } else if (config?.['default'].mediaType === "video") {
                    setSlideShowConfig({
                        // @ts-ignore
                        mediaType: config?.['default'].mediaType,
                        kioskName: userId,
                        // @ts-ignore
                        fileNames: config?.['default'].paths,
                        schedule: 'default',
                    });
                }
            } else if (config !== null) {
                if (config.changeTimes.includes(schedule)) {
                    // @ts-ignore
                    if (config?.[schedule].mediaType === "image") {
                        setSlideShowConfig({
                            // @ts-ignore
                            mediaType: config?.[schedule].mediaType,
                            kioskName: userId,
                            // @ts-ignore
                            fileNames: config?.[schedule].paths,
                            transitionStyle: config?.transitionStyle,
                            transitionDuration: config?.transitionDuration,
                            interval: config?.imageInterval,
                            // @ts-ignore
                            objectFit: config?.imageFit,
                            schedule: schedule,
                        });
                        // @ts-ignore
                    } else if (config?.[schedule].mediaType === "video") {
                        setSlideShowConfig({
                            // @ts-ignore
                            mediaType: config?.[schedule].mediaType,
                            kioskName: userId,
                            // @ts-ignore
                            fileNames: config?.[schedule].paths,
                            schedule: schedule,
                        });
                    }
                }
            }
            else {
                setSlideShowConfig({
                    mediaType: "image",
                    kioskName: userId,
                    transitionStyle: "slide",
                    transitionDuration: 1,
                    interval: 5,
                    objectFit: "fill",
                    fileNames: [],
                    schedule: "default",
                });
            }
            setFirstLoad(false);
        } catch (error) {
            console.error('Error loading config:', error);
        }
    }

    return (
        <Box height={'inherit'}>
            <CurrentPlaying slideShowConfig={slideShowConfig}  t={t}></CurrentPlaying>
            <SpeedDialMenu slideShowConfig={slideShowConfig} t={t}></SpeedDialMenu>
        </Box>
    )
}

export default ClientUI;