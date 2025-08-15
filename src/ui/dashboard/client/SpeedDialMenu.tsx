import * as React from 'react';
import Box from '@mui/material/Box';
import Backdrop from '@mui/material/Backdrop';
import SpeedDial from '@mui/material/SpeedDial';
import SpeedDialAction from '@mui/material/SpeedDialAction';
import PrintIcon from '@mui/icons-material/Print';
import ShareIcon from '@mui/icons-material/Share';
import {Settings} from '@mui/icons-material';
import {useEffect} from "react";
import UploadModal from "./ContentModal.tsx";
import CurrentConfiguration from "./CurrentConfiguration.tsx";
import {slideShowProps} from "./ClientUI.tsx";
import {TFunction} from "i18next";

export default function SpeedDialMenu({ slideShowConfig, t }: { slideShowConfig?: slideShowProps, t: TFunction }) {
    const actions = [
        {icon: <ShareIcon/>, name: t('speedDialMenu.contentManagement'), onClick: () => setContentManagementOpen(true)},
        {icon: <PrintIcon/>, name: t('speedDialMenu.displayConfiguration'), onClick: () => setContentConfigurationOpen(true)},
    ];

    const [contentManagementOpen, setContentManagementOpen] = React.useState(false);
    const [contentConfigurationOpen, setContentConfigurationOpen] = React.useState(false);
    useEffect(() => {
        console.log('open state changed:', contentManagementOpen);
    }, [contentManagementOpen]);

    // State to manage the open/close state of the SpeedDial
    const [open, setOpen] = React.useState(false);
    const handleOpen = () => setOpen(true);
    const handleClose = () => setOpen(false);

    // @ts-ignore
    return (
        <Box>
            <Box zIndex={500} position={"fixed"} bottom={"20px"} right={"20px"}
                 sx={{height: 330, transform: 'translateZ(0px)', flexGrow: 1}}>
                <Backdrop open={open}/>
                <SpeedDial
                    ariaLabel="SpeedDial Menu"
                    sx={{position: 'fixed', bottom: 16, right: 16}}
                    icon={<Settings/>}
                    onClose={handleClose}
                    onOpen={handleOpen}
                    open={open}
                >
                    {actions.map((action) => (
                        <SpeedDialAction
                            key={action.name}
                            icon={action.icon}
                            tooltipTitle={action.name}
                            tooltipOpen
                            onClick={action.onClick}
                            FabProps={{sx: {backgroundColor: '#1976d2', color: '#fff'}}} // Custom styles for the Fab
                            // You can also add custom styles for the tooltip if needed
                            slotProps={{
                                staticTooltipLabel: {
                                    sx: {
                                        backgroundColor: '#1976d2',
                                        color: '#fff',
                                        fontSize: '0.875rem',
                                        textWrap: "nowrap"
                                    }, // Custom styles for the tooltip
                                },
                            }}
                        />
                    ))}
                </SpeedDial>
            </Box>
            <UploadModal open={contentManagementOpen} setOpen={setContentManagementOpen} slideShowProps={slideShowConfig} t={t}></UploadModal>
            <CurrentConfiguration slideShowProps={slideShowConfig} open={contentConfigurationOpen} setOpen={setContentConfigurationOpen} t={t}></CurrentConfiguration>
        </Box>
    );
}
