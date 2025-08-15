//@ts-nocheck
import Typography from "@mui/material/Typography";
import {
    Dialog, DialogContent,
    DialogContentText,
    DialogTitle,
    InputLabel,
    Select,
    SelectChangeEvent,
    Slider
} from "@mui/material";
import Box from "@mui/material/Box";
import MenuItem from "@mui/material/MenuItem";
import Button from "@mui/material/Button";
import {useEffect, useState} from "react";
import {useWebSocketContext} from "../../../websocket/WebSocketContext.tsx";
import FormControl from "@mui/material/FormControl";
import {slideShowProps} from "./ClientUI.tsx";
import {TFunction} from "i18next";

const CurrentConfiguration = ({slideShowProps, open, setOpen, t}: {
    slideShowProps?: slideShowProps,
    open: boolean,
    setOpen: (boolean) => void,
    t: TFunction
}) => {
    const {setNewDisplayConfig} = useWebSocketContext();
    const [mediaType, setMediaType] = useState<string>('');

    //configuration handlers
    const [imageFit, setImageFit] = useState<string>('cover');
    const [transitionStyle, setTransitionStyle] = useState<string>('fade');
    const [transitionDuration, setTransitionDuration] = useState<number>(1);
    const [imageInterval, setImageInterval] = useState<number>(5);

    useEffect(() => {
        setMediaType(slideShowProps.mediaType);
        setImageFit(slideShowProps.objectFit || 'fill');
        setTransitionStyle(slideShowProps.transitionStyle || 'slide');
        setTransitionDuration(slideShowProps.transitionDuration || 1);
        setImageInterval(slideShowProps.interval || 5);
    }, [slideShowProps, slideShowProps.fileNames]);

    const handleImageFitChange = (event: SelectChangeEvent) => {
        setImageFit(event.target.value);
    }

    const handleTransitionStyleChange = (event: SelectChangeEvent) => {
        setTransitionStyle(event.target.value);
    }

    // @ts-ignore
    const handleTransitionDurationChange = (event: ChangeEvent<{}>, value: number | number[]) => {
        setTransitionDuration(value as number);
    }

    // @ts-ignore
    const handleImageIntervalChange = (event: ChangeEvent<{}>, value: number | number[]) => {
        setImageInterval(value as number);
    }

    const handleSaveConfiguration = () => {
        console.log('Save Configuration');
        const jsonToSend = JSON.stringify({
            kioskName: slideShowProps.kioskName,
            transitionStyle: transitionStyle,
            transitionDuration: transitionDuration,
            imageFit: imageFit,
            imageInterval: imageInterval,
        });

        setNewDisplayConfig(jsonToSend);

    }

    const handleClose = () => {
        setOpen(false);
    }


    return (
        <Dialog
            open={open}
            onClose={handleClose}
            aria-labelledby="configuration-dialog-title"
            aria-describedby="configuration-dialog-description"
        >
            <DialogTitle id={"configuration-dialog-title"} fontWeight={'bold'} fontSize={'24px'}
                         sx={{paddingBottom: '0px'}}>
                {t('currentConfiguration.title')}
            </DialogTitle>
            <DialogContent>
                <DialogContentText id="configuration-dialog-description" paddingBottom={2}>
                    {t('currentConfiguration.subtitle')}
                </DialogContentText>
                <Box
                    sx={{
                        display: {xs: "block", sm: "flex", md: "block", lg: "flex"},
                        alignItems: "center",
                        marginBottom: 2,
                        gap: 4
                    }}
                >
                    <FormControl sx={{width: "50%"}}>
                        <InputLabel
                            id={"transition-style-select-label"}>{t('currentConfiguration.transitionStyle')}</InputLabel>
                        <Select
                            labelId={"transition-style-select-label"}
                            id={"transition-style-select"}
                            defaultValue={"fade"}
                            value={transitionStyle}
                            label={t('currentConfiguration.transitionStyle')}
                            onChange={handleTransitionStyleChange}
                            disabled={mediaType !== 'image'}
                        >
                            <MenuItem value={"slide"}>{t('currentConfiguration.slide')}</MenuItem>
                            <MenuItem value={"slicer"}>{t('currentConfiguration.slicer')}</MenuItem>
                            <MenuItem value={"shutters"}>{t('currentConfiguration.shutters')}</MenuItem>
                            {/*<MenuItem value={"creative"}>Creative</MenuItem>*/}
                        </Select>
                    </FormControl>
                    <Box width={250}>
                        <InputLabel>{t('currentConfiguration.transitionDuration')}</InputLabel>
                        <Slider
                            aria-labelledby="discrete-slider"
                            valueLabelDisplay="auto"
                            step={1}
                            marks
                            min={1}
                            max={5}
                            // @ts-ignore
                            onChange={handleTransitionDurationChange}
                            value={transitionDuration}
                            disabled={mediaType !== 'image'}
                        />
                    </Box>
                </Box>
                <Box
                    sx={{
                        display: {xs: "block", sm: "flex", md: "block", lg: "flex"},
                        alignItems: "center",
                        marginBottom: 2,
                        gap: 4
                    }}
                >
                    <FormControl sx={{width: "50%"}}>
                        <InputLabel id={"image-fit-select-label"}>{t('currentConfiguration.imageFit')}</InputLabel>
                        <Select
                            labelId={"image-fit-select-label"}
                            id={"image-fit-select"}
                            defaultValue={"cover"}
                            value={imageFit}
                            label={t('currentConfiguration.imageFit')}
                            onChange={handleImageFitChange}
                            disabled={mediaType !== 'image'}
                        >
                            <MenuItem value={"cover"}>{t('currentConfiguration.cover')}</MenuItem>
                            <MenuItem value={"contain"}>{t('currentConfiguration.contain')}</MenuItem>
                            <MenuItem value={"fill"}>{t('currentConfiguration.fill')}</MenuItem>
                            <MenuItem value={"none"}>{t('currentConfiguration.none')}</MenuItem>
                            <MenuItem value={"scale-down"}>{t('currentConfiguration.scaleDown')}</MenuItem>
                        </Select>
                    </FormControl>
                    <Box width={250}>
                        <Typography>
                            {t('currentConfiguration.imageInterval')}
                        </Typography>
                        <Slider
                            aria-labelledby="discrete-slider"
                            valueLabelDisplay="auto"
                            step={1}
                            marks
                            min={1}
                            max={15}
                            // @ts-ignore
                            onChange={handleImageIntervalChange}
                            value={imageInterval}
                            disabled={mediaType !== 'image'}
                        />
                    </Box>
                </Box>
                <Box>
                    <Button
                        sx={{m: "4px!important"}}
                        variant="contained"
                        color="primary"
                        disabled={mediaType !== 'image'}
                        onClick={handleSaveConfiguration}
                    >
                        {t('currentConfiguration.saveConfiguration')}
                    </Button>
                </Box>
            </DialogContent>
        </Dialog>
    );
}

export default CurrentConfiguration;