import {createContext, useCallback, useContext, useMemo, useState} from "react";
import {Alert, AlertColor, Snackbar} from "@mui/material";
import Button from "@mui/material/Button";
import {CloseRounded} from "@mui/icons-material";
import Box from "@mui/material/Box";

interface SnackbarMessage {
    id: string;
    message: string;
    status: AlertColor;
    open: boolean;
}

// Define the context type
interface SnackbarContextType {
    showSnackbar: (message: string, status: AlertColor) => void;
}

export const useSnackbar = () => {
    const context = useContext(SnackbarContext);
    if (context === undefined) {
        throw new Error('useSnackbar must be used within a SnackbarProvider');
    }
    return context;
};

// Create the SnackbarProvider context
const SnackbarContext = createContext<SnackbarContextType | undefined>(undefined);

export const SnackbarProvider: React.FC<{ children: React.ReactNode }> = ({children}) => {
    // State to hold the queue of snackbar messages
    const [activeSnackbars, setActiveSnackbars] = useState<SnackbarMessage[]>([]);

    const showSnackbar = useCallback((message: string, status: AlertColor) => {
        const newSnackbar: SnackbarMessage = {
            id: Date.now().toString() + Math.random(), // Unique ID
            message,
            status,
            open: true, // Mark as open immediately
        };
        // Add the new snackbar to the list of active snackbars
        setActiveSnackbars((prevSnackbars) => [...prevSnackbars, newSnackbar]);
    }, []);

    const handleClose = useCallback((id: string, reason?: string) => {
        // Prevent closing on 'clickaway' if desired
        if (reason === 'clickaway') {
            return;
        }

        // Set the 'open' property of the specific snackbar to false to trigger its exit animation
        setActiveSnackbars((prevSnackbars) =>
            prevSnackbars.map((snackbar) =>
                snackbar.id === id ? {...snackbar, open: false} : snackbar
            )
        );

        // After a short delay (to allow the exit animation to complete),
        // remove the snackbar from the activeSnackbars list.
        setTimeout(() => {
            setActiveSnackbars((prevSnackbars) =>
                prevSnackbars.filter((snackbar) => snackbar.id !== id)
            );
        }, 300); // Small delay to allow MUI's transition to finish
    }, []);

    const contextValue = useMemo(() => ({showSnackbar}), [showSnackbar]);

    return (
        <SnackbarContext.Provider value={contextValue}>
            {children}
            <Box sx={{position: 'fixed', bottom: 0, right: 0, width: '100%', maxWidth: '400px', zIndex: 1400}}>
                {activeSnackbars.map((snackbar) => (
                    <Snackbar
                        key={snackbar.id} // Essential for React to correctly manage the list
                        open={snackbar.open} // Control individual snackbar's visibility
                        autoHideDuration={6000} // SnackbarProvider automatically hides after 6 seconds
                        onClose={(event, reason) => handleClose(snackbar.id, reason)} // Pass snackbar's ID to handleClose
                        anchorOrigin={{
                            vertical: 'bottom',
                            horizontal: 'right'
                        }} // Position at bottom-right (allows stacking)
                        sx={{marginBottom: '10px', position:"relative"}} // Style for spacing and alignment
                    >
                        <Alert
                            severity={snackbar.status} // Set severity (color) based on status
                            action={
                                <Button
                                    color="inherit"
                                    size="small"
                                    onClick={() => handleClose(snackbar.id, 'manual')} // Manual close action for this specific snackbar
                                    sx={{
                                        // Make sure background color matches alert severity
                                        backgroundColor: (theme) => {
                                            // This is a simplified way to get MUI's alert colors.
                                            // In a real app, you might use theme.palette.severityName.main directly.
                                            if (snackbar.status === 'success') return theme.palette.success.main;
                                            if (snackbar.status === 'error') return theme.palette.error.main;
                                            if (snackbar.status === 'warning') return theme.palette.warning.main;
                                            if (snackbar.status === 'info') return theme.palette.info.main;
                                            return theme.palette.grey[500]; // Default grey if status is unknown
                                        },
                                        borderRadius: '8px', // Rounded corners for the button
                                        '&:hover': {
                                            opacity: 0.9, // Slight hover effect
                                        }
                                    }}
                                >
                                    <CloseRounded fontSize="small"/> {/* Close icon */}
                                </Button>
                            }
                            sx={{
                                padding: 1,
                                fontSize: '1rem',
                                borderRadius: '8px', // Rounded corners for the alert
                                boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.1)', // Subtle shadow
                                minWidth: '250px', // Minimum width for better appearance
                            }}
                        >
                            {snackbar.message} {/* Display the message */}
                        </Alert>
                    </Snackbar>
                ))}
            </Box>
        </SnackbarContext.Provider>
    );
};