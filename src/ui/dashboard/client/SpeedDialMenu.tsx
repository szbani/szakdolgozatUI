import * as React from 'react';
import Box from '@mui/material/Box';
import Backdrop from '@mui/material/Backdrop';
import SpeedDial from '@mui/material/SpeedDial';
import SpeedDialIcon from '@mui/material/SpeedDialIcon';
import SpeedDialAction from '@mui/material/SpeedDialAction';
import FileCopyIcon from '@mui/icons-material/FileCopyOutlined';
import SaveIcon from '@mui/icons-material/Save';
import PrintIcon from '@mui/icons-material/Print';
import ShareIcon from '@mui/icons-material/Share';
import { Settings } from '@mui/icons-material';

const actions = [
    { icon: <ShareIcon />, name: 'Content Management' },
    { icon: <PrintIcon />, name: 'Display Configuration' },
    { icon: <FileCopyIcon />, name: 'Copy' },
    { icon: <SaveIcon />, name: 'Save' },
];

export default function SpeedDialMenu() {
    const [open, setOpen] = React.useState(false);
    const handleOpen = () => setOpen(true);
    const handleClose = () => setOpen(false);

    return (
        <Box position={"fixed"} bottom={"20px"} right={"20px"} sx={{ height: 330, transform: 'translateZ(0px)', flexGrow: 1 }}>
            <Backdrop open={open} />
            <SpeedDial
                ariaLabel="SpeedDial Menu"
                sx={{ position: 'absolute', bottom: 16, right: 16 }}
                icon={<Settings />}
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
                        onClick={handleClose}
                        FabProps={{ sx: { backgroundColor: '#1976d2', color: '#fff' } }} // Custom styles for the Fab
                        // You can also add custom styles for the tooltip if needed
                        slotProps={{
                            staticTooltipLabel: {
                                sx: { backgroundColor: '#1976d2', color: '#fff', fontSize: '0.875rem', textWrap:"nowrap"}, // Custom styles for the tooltip
                            },
                        }}
                    />
                ))}
            </SpeedDial>
        </Box>
    );
}
