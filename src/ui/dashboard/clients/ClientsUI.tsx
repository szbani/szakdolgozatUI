import {useWebSocketContext} from "../../../websocket/WebSocketContext.tsx";
import Typography from "@mui/material/Typography";
import {useState} from "react";
import {ClientEditDialog} from "./ClientEditDialog.tsx";
import {ClientCards} from "./ClientCards.tsx";
import Box from "@mui/material/Box";
import {Grid} from "@mui/material";
import {useTranslation} from "react-i18next";

export interface IClient {
    Id: number;
    NickName: string;
    KioskName: string;
    Description: string;
    ipAddress?: string;
    Status: boolean;
}

const ClientsUI = () => {
    // @ts-ignore
    const {registeredDisplays, unRegisteredDisplays} = useWebSocketContext() || [];
    const {t} = useTranslation('clients');

    const [openEditDialog, setOpenEditDialog] = useState<boolean>(false);
    const [editDialogData, setEditDialogData] = useState<IClient>({
        Id: 0,
        NickName: "",
        KioskName: "",
        Description: "",
        ipAddress: "",
        Status: false,
    });

    return (
        <Box>
            <Box bgcolor={'background.paper'} padding={2} borderRadius={3} boxShadow={2} marginBottom={2}>
                <Typography fontSize="20px" fontWeight="bold">{t("registeredDisplays")}</Typography>

                <Grid
                    container
                    spacing={{xs: 2, md: 3}}
                    columns={{xs: 4, sm: 8, md: 12, lg: 10.5, xl: 13}}
                    marginY={{xs: 0.75, sm: 1.5}}
                    sx={{flexGrow: 1}}
                >
                    {registeredDisplays.length === 0 ?
                        <Typography fontSize={16}>
                            {t('noRegisteredDisplays')}
                        </Typography> : ClientCards(registeredDisplays, {
                            setOpenEditDialog: setOpenEditDialog,
                            setEditDialogData: setEditDialogData
                        }, t)}
                </Grid>
            </Box>
            <Box bgcolor={'background.paper'} padding={2} borderRadius={3} boxShadow={2}>
                <Typography fontSize="20px" fontWeight="bold">{t("unregisteredDisplays")}</Typography>
                <Grid
                    container
                    spacing={{xs: 2, md: 3}}
                    columns={{xs: 4, sm: 8, md: 12, lg: 10.5, xl: 13}}
                    marginY={{xs: 0.75, sm: 1.5}}
                    sx={{flexGrow: 1}}
                >
                    {unRegisteredDisplays.length === 0 ?
                        <Typography fontSize={16}>{t("noDisplays")}</Typography> : ClientCards(unRegisteredDisplays, {
                            setOpenEditDialog: setOpenEditDialog,
                            setEditDialogData: setEditDialogData
                        }, t)}
                </Grid>
                <ClientEditDialog
                    client={editDialogData}
                    open={openEditDialog}
                    setOpen={setOpenEditDialog}
                    t={t}
                >
                </ClientEditDialog>
            </Box>
        </Box>
    )
}

export default ClientsUI;