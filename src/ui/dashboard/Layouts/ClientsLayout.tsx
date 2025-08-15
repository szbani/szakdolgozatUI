import {NavLink, Outlet, useParams} from "react-router-dom";
import Box from "@mui/material/Box";
import {Laptop} from "@mui/icons-material";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import ChevronRightRoundedIcon from "@mui/icons-material/ChevronRightRounded";
import Link from "@mui/material/Link";
import {useEffect, useState} from "react";
import {ScheduleMenu} from "../client/ScheduleMenu.tsx";
import {useTranslation} from "react-i18next";

const linkStyle = {
    p: 1,
    display: "flex",
    alignItems: "center",
    fontSize: "inherit",
    fontWeight: 500,
    "&:hover": {
        boxShadow: 'sm',
        textDecoration: "none",
    }
};

const ClientsLayout = () => {
    const [display, setDisplay] = useState<string>("");
    const params = useParams();

    const { t } = useTranslation('clientLayout');

    useEffect(() => {
        if (params.clientId) {
            setDisplay(params.clientId);
        } else {
            setDisplay("");
        }
    }, [params.clientId]);

    return (
        <Box height={{xs: '75vh' ,md: '85vh'}}>
            <Box sx={{display: 'flex', alignItems: {xs: 'start', sm:'center'}, justifyContent: 'space-between',rowGap:1 , flexDirection: {xs:'column',sm:'row'}}}>
                <Breadcrumbs
                    aria-label="breadcrumbs"
                    separator={<ChevronRightRoundedIcon fontSize="large"/>}
                    sx={{
                        pl: 0,
                        bgcolor: "background.paper",
                        borderRadius: 4,
                        padding: 0.5,
                    }}
                >
                    <Link
                        // color={display == "" ? "primary" : "neutral"}
                        component={NavLink}
                        to={'/displays'}
                        sx={linkStyle}
                    >
                        <Laptop sx={{marginRight: "4px", fontSize: "inherit"}}/>
                        {t('display')}
                    </Link>
                    {display !== "" ?
                        <Link
                            // color={"secondary"}
                            component={NavLink}
                            sx={linkStyle}
                            to={'/displays/client/' + params.clientId}>
                            {display}
                        </Link> : null
                    }
                </Breadcrumbs>
                {display !== "" ?
                    <ScheduleMenu kioskName={params.clientId} />
                    : null
                }
            </Box>
            <Box
                marginTop={1.5}
                height={'inherit'}
            >
                <Outlet/>
            </Box>
        </Box>
    )
}

export default ClientsLayout;