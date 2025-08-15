//@ts-nocheck
import CardHeader from "@mui/material/CardHeader";
import Typography from "@mui/material/Typography";
import {CardContent} from "@mui/material";
import {Key, useEffect, useRef} from "react";
import Card from "@mui/material/Card";
import {slideShowProps} from "./ClientUI.tsx";
import ShowCaseSwiper from "../../showcase/ShowCaseSwiper.tsx";
import {TFunction} from "i18next";


const CurrentPlaying = ({ slideShowConfig, t }: { slideShowConfig?: slideShowProps, t: TFunction }) => {

    const videoRef = useRef<HTMLVideoElement>(null);

    useEffect(() => {
        if (videoRef.current && slideShowConfig.mediaType == 'video') {
            videoRef.current.load();
        }
    }, [slideShowConfig.mediaType, slideShowConfig.fileNames]);

    const changeTimeString = slideShowConfig?.schedule?.replace(":", "_");

    return <Card sx={{ position:'relative', display:'flex', flexDirection: 'column', height: '100%', width: '100%', overflow: 'hidden'}}>
        <CardHeader
            title={<Typography
                fontSize={20}
            fontWeight={600}>
                {t('currentPlaying.preview') + slideShowConfig?.kioskName}
            </Typography>}
            sx={{padding: 2, paddingBottom: 0, flex:'0 0 auto', position: 'relative'}}
        />
        <CardContent
            sx={{flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', position: 'relative'}}
        >
            {
                slideShowConfig?.fileNames && slideShowConfig?.fileNames.length == 0 ?
                    <p>{t('currentPlaying.noCurrentPlaying')}</p> :
                    slideShowConfig.mediaType == 'image' ?
                        <ShowCaseSwiper {...slideShowConfig} fileNames={slideShowConfig?.fileNames}/>
                        : slideShowConfig.mediaType == 'video' ? slideShowConfig?.fileNames.map((fileName: string, index: Key) => {
                            return (
                                <video key={index} ref={videoRef} muted controls autoPlay loop
                                       style={{objectFit: "contain", width: "100%", height: "100%"}}>
                                    <source
                                        src={`/displays/${slideShowConfig.clientId}/${changeTimeString}/${fileName}`}
                                        type="video/mp4"/>
                                </video>
                            )
                        }) : <p>{t('currentPlaying.unknownType')}</p>
            }
        </CardContent>
    </Card>

}

export default CurrentPlaying;