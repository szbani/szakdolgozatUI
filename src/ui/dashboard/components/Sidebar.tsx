import {
    AppBar,
    Drawer,
    ListItemButton,
    listItemButtonClasses,
    Toolbar
} from "@mui/material";
import Divider from "@mui/material/Divider";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import {
    ComputerRounded,
    LogoutRounded,
    Person,
} from "@mui/icons-material";
import Box from "@mui/material/Box";
import CssBaseline from "@mui/material/CssBaseline";
import IconButton from "@mui/material/IconButton";
import MenuIcon from "@mui/icons-material/Menu";
import Typography from "@mui/material/Typography";
import {useEffect, useState} from "react";
import ColorSchemeToggle from "./ColorSchemeToggle.tsx";
import {NavLink} from "react-router-dom";

import {useWebSocketContext} from "../../../websocket/WebSocketContext.tsx";
import Avatar from "@mui/material/Avatar";
import {useTranslation} from "react-i18next";

const drawerWidth = 240;

export default function ResponsiveDrawer() {
    const [mobileOpen, setMobileOpen] = useState(false);
    const [isClosing, setIsClosing] = useState(false);
    //@ts-ignore
    const {logout, accountInformation} = useWebSocketContext();

    const { t } = useTranslation('dashboard');


    const Logout = () => {
        logout();
    }

    const handleDrawerClose = () => {
        setIsClosing(true);
        setMobileOpen(false);
    };

    const handleDrawerTransitionEnd = () => {
        setIsClosing(false);
    };

    const handleDrawerToggle = () => {
        if (!isClosing) {
            setMobileOpen(!mobileOpen);
        }
    };

    const [currentTab, setCurrentTab] = useState('');

    useEffect(() => {
        setCurrentTab(window.location.pathname.split('/')[1]);
    }, []);

    const drawer = (
        <Box sx={{
            transition: 'transform 0.4s, width 0.4s',
            zIndex: 10000,
            height: '100vh',
            width: 'var(--Sidebar-width)',
            top: 0,
            left: 0,
            p: 2,
            flexShrink: 0,
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
            borderRight: '1px solid',
            borderColor: 'divider',
        }}>
            <Box sx={{display: 'flex', gap: 1, alignItems: 'center'}} height={"fit-content"}>
                <Typography variant={'h6'} fontWeight={"bold"}>Display Manager.</Typography>
                <ColorSchemeToggle/>
            </Box>
            <Divider/>
            <Box
                sx={{
                    minHeight: 0,
                    overflow: 'hidden auto',
                    flexGrow: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    [`& .${listItemButtonClasses.root}`]: {
                        gap: 1.5,
                    },
                }}
            >
                <List
                    component={"nav"}
                >
                    <ListItem sx={{paddingX: 0}}>
                        <ListItemButton sx={{borderRadius: 3}} component={NavLink} to={"displays"}
                                        selected={currentTab == "displays" ? true : false}
                                        onClick={() => setCurrentTab('displays')}>
                            <ComputerRounded/>
                            <Typography>{t("displays")}</Typography>
                        </ListItemButton>
                    </ListItem>
                    <ListItem sx={{paddingX: 0}}>
                        <ListItemButton sx={{borderRadius: 3}} component={NavLink} to={"accounts"}
                                        selected={currentTab == "accounts" ? true : false}
                                        onClick={() => setCurrentTab('accounts')}>
                            <Person/>
                            <Typography>{t("accounts")}</Typography>
                        </ListItemButton>
                    </ListItem>
                </List>
            </Box>
            <Divider/>
            <Box sx={{display: 'flex', gap: 1, alignItems: 'center'}}>
                <Avatar/>
                <Box sx={{minWidth: 0, flex: 1}}>
                    <Typography>{accountInformation.UserName}</Typography>
                    <Typography>{accountInformation.Email}</Typography>
                </Box>
                <IconButton onClick={Logout}>
                    <LogoutRounded/>
                </IconButton>
            </Box>
        </Box>
    );

    return (
        <Box sx={{display: 'flex'}}>
            <CssBaseline/>
            <AppBar
                position="fixed"
                sx={{
                    width: {md: `calc(100% - ${drawerWidth}px)`},
                    ml: {md: `${drawerWidth}px`},
                    display: {md: 'none'},
                }}
            >
                <Toolbar>
                    <IconButton
                        color="inherit"
                        aria-label="open drawer"
                        edge="start"
                        onClick={handleDrawerToggle}
                        sx={{mr: 2, display: {md: 'none'}}}
                    >
                        <MenuIcon/>
                    </IconButton>
                    <Typography variant="h6" noWrap component="div">
                        Display Manager.
                    </Typography>
                </Toolbar>
            </AppBar>
            <Box
                component="nav"
                sx={{width: {md: drawerWidth}, flexShrink: {md: 0}}}
                aria-label="mailbox folders"
            >
                <Drawer
                    variant="temporary"
                    open={mobileOpen}
                    onTransitionEnd={handleDrawerTransitionEnd}
                    onClose={handleDrawerClose}
                    ModalProps={{
                        keepMounted: true,
                    }}
                    sx={{
                        display: {xs: 'block', md: 'none'},
                        '& .MuiDrawer-paper': {boxSizing: 'border-box', width: drawerWidth},
                    }}
                >
                    {drawer}
                </Drawer>
                <Drawer
                    variant="permanent"
                    sx={{
                        display: {xs: 'none', md: 'block'},
                        '& .MuiDrawer-paper': {boxSizing: 'border-box', width: drawerWidth},
                    }}
                    open
                >
                    {drawer}
                </Drawer>
            </Box>
        </Box>
    );
}