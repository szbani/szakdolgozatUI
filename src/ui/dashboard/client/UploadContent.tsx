//@ts-nocheck
import {useEffect, useMemo, useState} from "react";
import {useDropzone} from "react-dropzone";
import {useWebSocketContext} from "../../../websocket/WebSocketContext.tsx";
import {useParams} from "react-router-dom";
import Button from "@mui/material/Button";
import Box from "@mui/material/Box";
import {green, grey, red} from "@mui/material/colors";
import {Grid, useTheme} from "@mui/material";
import {loadConfig} from "../../../config.ts";
import {useSnackbar} from "../Snackbar/SnackbarProvider.tsx";

const thumbsContainer = {
    display: 'flex',
    flexWrap: 'wrap',
    height: "100%",
    overflow: 'scroll',
    width: '100%'
};

const thumb = {
    display: 'inline-flex',
    borderRadius: 2,
    border: '1px solid #eaeaea',
    marginBottom: 8,
    marginRight: 8,
    width: 150,
    height: 150,
    padding: 4,
    boxSizing: 'border-box'
};

const img = {
    display: 'block',
    width: 'inherit',
    height: '100%',
    objectFit: 'contain'
};

const videoThumb = {
    display: 'inline-flex',
    borderRadius: 2,
    border: '1px solid #eaeaea',
    marginRight: 8,
    height: "100%",
    objectFit: 'contain', // Changed from 'fits' to 'contain' for consistency
    padding: 4,
    boxSizing: 'border-box'
}

const baseStyle = {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '20px',
    borderWidth: 2,
    height: 'inherit',
    borderRadius: 2,
    borderColor: '#eeeeee',
    borderStyle: 'dashed',
    backgroundColor: '#fafafa',
    color: '#bdbdbd',
    outline: 'none',
    transition: 'border .24s ease-in-out'
};
const focusedStyle = {
    borderColor: '#2196f3'
};

const acceptStyle = {
    borderColor: '#00e676'
};

const rejectStyle = {
    borderColor: '#ff1744'
};


export const UploadContent = (props) => {
    const theme = useTheme();
    const {clientId} = useParams();

    // Use local state for upload status, as it's for this specific HTTP upload
    const [uploading, setUploading] = useState<boolean>(false);
    const [files, setFiles] = useState([]); // Files selected by dropzone

    const {showSnackbar} = useSnackbar();
    const {setNewConfig, fileNames} = useWebSocketContext();

    // --- Dropzone Configuration ---
    const dropzoneOptions = props.acceptedFileType === "video"
        ? {
            accept: {
                'video/*': [],
                'audio/*': []
            },
            maxFiles: 1,
            maxSize: 5368709120, // 5GB
            onDrop: acceptedFiles => {
                setFiles(acceptedFiles.map(file => Object.assign(file, {
                    preview: URL.createObjectURL(file)
                })));
            },
            noDragEventsBubbling: true,
            multiple: false
        }
        : {
            accept: {'image/*': []},
            maxFiles: 15,
            maxSize: 104857600, // 100MB
            onDrop: acceptedFiles => {
                setFiles(acceptedFiles.map(file => Object.assign(file, {
                    preview: URL.createObjectURL(file)
                })));
            },
            noDragEventsBubbling: true,
            multiple: true
        };

    const {
        fileRejections,
        getRootProps,
        getInputProps,
        isFocused,
        isDragAccept,
        isDragReject
    } = useDropzone(dropzoneOptions);

    // Effect to clear selected files when 'fileNames' (from SignalR context) updates
    // This assumes fileNames updating means a successful config update and the UI should be reset
    useEffect(() => {
        setFiles([]);
    }, [fileNames]);

    const handleUpload = async () => {
        if (files.length === 0) {
            showSnackbar(props.t('uploadModal.feedback.noFilesSelected'), "warning");
            return;
        }

        setUploading(true); // Start global uploading indicator

        try {
            const config = await loadConfig();
            if (!config || !config.webAppUri) {
                throw new Error("Backend API URL is not configured.");
            }

            const uploadUrl = `${config.webAppUri}/upload-media/${clientId}/${props.changeTime}`;
            const formData = new FormData();

            files.forEach((file: File) => {
                formData.append('files', file, file.name);
            });
            console.log(formData);
            const response = await fetch(uploadUrl, {
                method: 'POST',
                body: formData,
                credentials: 'include',
            });

            if (!response.ok) {
                const errorText = await response.text();
                let errorMessage = `Upload failed: ${response.status.toString()} - ${response.statusText}.`;
                try {
                    const errorData = JSON.parse(errorText);
                    errorMessage = errorData.message || errorMessage;
                } catch {
                    errorMessage += ` Server message: ${errorText}`;
                }
                throw new Error(errorMessage);
            }

            const result = await response.json();
            console.log('All files uploaded successfully:', result);

            showSnackbar(props.t('uploadModal.feedback.filesUploaded'), "success");

            // Clear files from preview after successful initiation
            setFiles([]);
            setNewConfig(true);


        } catch (error: any) {
            console.error('Error during media upload:', error);
            showSnackbar( props.t('uploadModal.feedback.fileUploadError') + error.message, "error");
        } finally {
            setUploading(false); // End global uploading indicator
        }
    }

    // --- File Previews ---
    const thumbs = files.map(file => (
        <Box style={props.acceptedFileType === "video" ? videoThumb : thumb} key={file.name}>
            {props.acceptedFileType === "video" ?
                <video src={file.preview} controls muted loop onLoad={() => {
                    URL.revokeObjectURL(file.preview)
                }}/>
                : <img
                    src={file.preview}
                    style={img}
                    onLoad={() => {
                        URL.revokeObjectURL(file.preview)
                    }}
                />}
        </Box>
    ));

    useEffect(() => {
        // Cleanup function for object URLs
        return () => files.forEach(file => URL.revokeObjectURL(file.preview));
    }, [files]);

    // --- Dropzone Style Memoization ---
    const style = useMemo(() => ({
        ...baseStyle,
        ...(isFocused ? focusedStyle : {}),
        ...(isDragAccept ? acceptStyle : {}),
        ...(isDragReject ? rejectStyle : {}),
        backgroundColor: isDragReject ? red[200] : isDragAccept ? green[200]
            : theme.palette.mode === 'light' ? grey[200] : grey[800],
        color: theme.palette.mode === 'light' ? grey[800] : grey[200],
        borderColor: theme.palette.mode === 'light' ? grey[400] : grey[600],
    }), [
        isFocused,
        isDragAccept,
        isDragReject,
        theme.palette.mode
    ]);

    return (
        <Box height={"inherit"} mb={2}>
            <section className="container" style={{height: "100%"}}>
                <Grid container spacing={2} height={"100%"}>
                    <Grid size={{xs: 12, md: 2.5, lg: 4.5, xl: 6}}
                          sx={{
                              display: 'flex',
                              width: '100%',
                              height: {xs: "30%", md: "100%"},
                          }}
                    >
                        <Box
                            display={"flex"}
                            flexDirection={'column'}
                            width={"100%"}
                        >
                            <Box
                                textAlign={"center"}
                                alignItems={'center'}
                                justifyContent={'center'}
                                {...getRootProps({style})}
                            >
                                <input {...getInputProps()} />
                                {
                                    props.acceptedFileType === "video" ?
                                        <p>{props.t('uploadModal.dragAndDropVideo')}</p> :
                                        <p>{props.t('uploadModal.dragAndDropImages')}</p>
                                }
                            </Box>

                            {files.length > 0 && ( // Only show upload button if files are selected
                                <Button
                                    disabled={uploading}
                                    onClick={handleUpload}
                                    sx={{marginTop: 1}}
                                >
                                    {uploading ? props.t('uploadModal.uploading') : props.t('uploadModal.uploadFiles')}
                                </Button>
                            )}
                        </Box>
                    </Grid>
                    <Grid size={{xs: 12, md: 9.5, lg: 7.5, xl: 6}} height={{xs: '70%', md: '100%'}}>
                        <aside style={thumbsContainer}>
                            {thumbs}
                        </aside>
                    </Grid>
                </Grid>
            </section>
        </Box>
    );
};