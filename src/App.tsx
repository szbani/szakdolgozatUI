import Dashboard from "./ui/dashboard/Dashboard.tsx";
import {WebSocketProvider} from "./websocket/WebSocketContext.tsx";
import {BrowserRouter as Router, Routes, Route} from "react-router-dom";
import ClientsLayout from "./ui/dashboard/Layouts/ClientsLayout.tsx";
import ClientsUI from "./ui/dashboard/clients/ClientsUI.tsx";
import ClientUI from "./ui/dashboard/client/ClientUI.tsx";
import ShowCase from "./ui/showcase/ShowCase.tsx";
import SignInUI from "./ui/Auth/SignIn.tsx";
import {ThemeProvider} from "@mui/material";
import MainTheme from "./Themes/MainTheme.ts";
import CssBaseline from "@mui/material/CssBaseline";
import AccountTable from "./ui/dashboard/Accounts/AccountTable.tsx";
import {SnackbarProvider} from "./ui/dashboard/Snackbar/SnackbarProvider.tsx";

const App = () => {

    return (
        <ThemeProvider theme={MainTheme}>
            <CssBaseline></CssBaseline>
            <SnackbarProvider>
                <Router>
                    <Routes>
                        <Route path="signin" element={<SignInUI/>}></Route>
                        <Route path="/" element={<WebSocketProvider><Dashboard/></WebSocketProvider>}>
                            <Route path="*"></Route>
                            <Route path="displays" element={<ClientsLayout/>}>
                                <Route index element={<ClientsUI/>}/>
                                <Route path={"client/:clientId"} element={<ClientUI/>}/>
                            </Route>
                            <Route path={"accounts"} element={<AccountTable/>}/>
                        </Route>
                        <Route path="showcase" element={<ShowCase/>}></Route>
                    </Routes>
                </Router>
            </SnackbarProvider>
        </ThemeProvider>
    )
}

export default App
