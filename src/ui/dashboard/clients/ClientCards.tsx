import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import CardHeader from "@mui/material/CardHeader";
import Box from "@mui/material/Box";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import {Circle} from "@mui/icons-material";
import {NavLink} from "react-router-dom";
import {IClient} from "./ClientsUI.tsx";
import {Client} from "./Client.tsx";
import {TFunction} from "i18next";

interface EditDialogHandler {
    setEditDialogData: (data: IClient) => void;
    setOpenEditDialog: (open: boolean) => void;
}
export const ClientCards = (clients: IClient[], editDialogHandler: EditDialogHandler, t: TFunction) => {

    const ListClients = clients.map((client, index) =>
            <Grid size={{xs: 6, sm: 4, md: 6, lg: 3.5, xl: 3.25}} key={index}>
                <Card
                    variant="outlined"
                    sx={{backgroundColor: 'background.cards'}}
                >
                    <CardHeader
                        action={
                            <Client client={client} index={index} EditDialogHandler={editDialogHandler} t={t}/>
                        }
                        title={client.NickName ?? "Unregistered"}
                        subheader={t('kioskName') + client.KioskName}
                        sx={{lineBreak: "anywhere", overflow: 'auto', whiteSpace: 'normal', paddingBottom: 1}}
                    >
                    </CardHeader>
                    <CardContent sx={{paddingY: 0, overflow: "auto", whiteSpace: 'normal', lineBreak: 'normal'}}>
                        <Typography variant="body2" color="text.secondary">
                            {client.Description}
                        </Typography>
                    </CardContent>
                    <Box component={client.KioskName != null ? NavLink : Box} to={"client/" + client.KioskName}>
                        <CardContent>
                            <Typography
                                color={"primary"}
                                sx={{
                                    fontWeight: 'bold',
                                    textDecoration: 'underline',
                                    textDecorationColor: 'text.primary',
                                    '&:hover': {
                                        color: 'primary.dark'
                                    }
                                }}
                            >{!client.Status ?
                                <>
                                    <Circle color="success"/>{t('online')}<br/>
                                </>:
                                <>
                                    <Circle color="error"/>{t('offline')}<br/>
                                </>
                            }
                                {t('clickToManage')}
                            </Typography>
                        </CardContent>
                    </Box>
                </Card>
            </Grid>
        )
    ;
    return ListClients;
}