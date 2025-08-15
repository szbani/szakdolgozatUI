import Box from "@mui/material/Box";
import MenuItem from "@mui/material/MenuItem";
import {
    Dialog,
    DialogActions,
    DialogContent,
    DialogContentText,
    DialogTitle,
    InputLabel,
    Select,
    SelectChangeEvent,
    Tooltip, useTheme
} from "@mui/material";
import Button from "@mui/material/Button";
import FormControl from "@mui/material/FormControl";
import {Add, Edit} from "@mui/icons-material";
import {useEffect, useState} from "react";
import {useWebSocketContext} from "../../../websocket/WebSocketContext.tsx";
import {LocalizationProvider, MobileTimePicker} from "@mui/x-date-pickers";
import {AdapterDayjs} from "@mui/x-date-pickers/AdapterDayjs";
import 'dayjs/locale/hu.js';
import {useTranslation} from "react-i18next";
import {huHU, enUS} from "@mui/x-date-pickers/locales";


export interface schedulesData {
    start: string
    end: string
}

export const ScheduleMenu = ({kioskName}) => {
    // @ts-ignore
    const {schedule, setSchedule, schedules, setSchedules} = useWebSocketContext();
    const [addModalOpen, setAddModalOpen] = useState<boolean>(false);
    const [modifyModalOpen, setModifyModalOpen] = useState<boolean>(false);
    const {t} = useTranslation('clientLayout');

    useEffect(() => {
        setSchedule('default');
    }, []);

    const handleChange = (event: SelectChangeEvent) => {
        setSchedule(event.target.value);
    }

    const handleOpenDialog = () => {
        setAddModalOpen(true);
    }

    return (
        <Box
            sx={{
                display: "flex",
                alignItems: "center"
            }}>
            <Box sx={{
                backgroundColor: "background.paper",
                paddingTop: 1,
                borderTopLeftRadius: "16px",
                borderBottomLeftRadius: "16px",
            }}>
                <FormControl sx={{display: "flex", flexDirection: "row", alignItems: "center"}}>
                    <InputLabel id="ChangeLabel">{t('currentTimeLine')}</InputLabel>
                    <Select
                        labelId="ChangeLabel"
                        id="ChangeSelect"
                        value={schedule}
                        label="Currently Managed Timeline"
                        onChange={handleChange}
                        sx={{width: "200px"}}
                        slotProps={
                            {
                                root: {
                                    sx: {
                                        borderTopLeftRadius: "4px",
                                        padding: 0,
                                    }
                                },
                                input: {
                                    sx: {
                                        padding: "8px 16px",
                                        fontSize: "inherit",
                                        fontWeight: 500,
                                    }
                                },
                                notchedOutline: {
                                    sx: {
                                        border: "none",
                                    }
                                },
                            }
                        }
                    >
                        <MenuItem value={"default"}><em>0 - 24</em></MenuItem>
                        {
                            schedules.map((time, index) => {
                                return <MenuItem key={index}
                                                 value={time.start}>{time.start + " - " + time.end}</MenuItem>
                            })
                        }
                    </Select>
                </FormControl>
            </Box>
            <Tooltip title={"Add new timeline"}>
                <Button sx={{borderRadius: 0, padding: "11.5px"}} onClick={handleOpenDialog}><Add/></Button>
            </Tooltip>
            <Tooltip title={"Modify current timeline"}>
                <Button sx={{
                    borderRadius: 0,
                    borderBottomRightRadius: "16px",
                    borderTopRightRadius: "16px",
                    padding: "11.5px"
                }}
                        onClick={() => setModifyModalOpen(true)} disabled={schedule === "default" || schedule === ""}
                ><Edit/></Button>
            </Tooltip>
            <ScheduleAddModal open={addModalOpen} setOpen={setAddModalOpen} kioskName={kioskName}/>
            <ScheduleModifyModal open={modifyModalOpen} setOpen={setModifyModalOpen} kioskName={kioskName}/>
        </Box>)
}

const ScheduleAddModal = ({open, setOpen, kioskName}) => {
    const theme = useTheme();
    // @ts-ignore
    const {addSchedule, schedules, setSchedules} = useWebSocketContext();
    const [start, setStart] = useState<string>("");
    const [end, setEnd] = useState<string>("");
    const handleClear = () => {
        setStart("");
        setEnd("");
    }
    const {t, i18n} = useTranslation('scheduleModal');

    let localeText;
    i18n.language === "hu" ?
        localeText = huHU.components.MuiLocalizationProvider.defaultProps.localeText :
        localeText = enUS.components.MuiLocalizationProvider.defaultProps.localeText;


    const handleCloseDialog = () => {
        handleClear();
        setOpen(false);
    }

    const handleStartChange = (date: any) => {
        setStart(date.format("HH:mm"));
    }

    const handleEndChange = (date: any) => {
        setEnd(date.format("HH:mm"));
    }

    const handleUpload = () => {
        console.log("Uploading schedule: " + start + " - " + end);
        if (start.toString() !== "" && end.toString() !== "" && start < end) {
            if (!schedules.some(schedule => schedule.start === start)) {
                handleCloseDialog();
                addSchedule(kioskName, start, end);
                setSchedules([...schedules, {start: start, end: end}]);
            }
        }
    }

    return (
        <Dialog
            open={open}
            onClose={handleCloseDialog}
            aria-labelledby="add-schedule-dialog-title"
            aria-describedby="add-schedule-dialog-description"
        >
            <DialogTitle id="add-schedule-dialog-title">
                {t('newSchedule')}
            </DialogTitle>
            <DialogContent sx={{display: "flex", flexDirection: {xs: "column", sm: "row"}}}>
                <DialogContentText pb={2} pr={1} id="add-schedule-dialog-description">
                    {t("newScheduleSubtitle")}
                </DialogContentText>
                <LocalizationProvider dateAdapter={AdapterDayjs} localeText={localeText} adapterLocale={"hu"}>
                    <MobileTimePicker
                        sx={{
                            width: {xs: "70%", sm: "30%"},
                            m: "auto",
                            mb: {xs: 2, sm: "auto"},
                            mr: {xs: "auto", sm: 2}
                        }}
                        label={t('startTime')}
                        slotProps={{
                            toolbar: {
                                sx: {
                                    ".MuiButtonBase-root": {
                                        backgroundColor: theme.palette.mode == "light" ? "#c0f1e0" : "#374941"
                                    }
                                }
                            },
                        }}
                        onChange={handleStartChange}
                    />
                </LocalizationProvider>
                <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale={"hu"}>
                    <MobileTimePicker
                        sx={{width: {xs: "70%", sm: "30%"}, m: "auto"}}
                        label={t('endTime')}
                        slotProps={{
                            toolbar: {
                                sx: {
                                    ".MuiButtonBase-root": {
                                        backgroundColor: theme.palette.mode == "light" ? "#c0f1e0" : "#374941"
                                    }
                                }
                            },
                        }}
                        onChange={handleEndChange}
                    />
                </LocalizationProvider>
            </DialogContent>
            <DialogActions>
                <Button sx={{width: {xs: "50%!important"}}} onClick={handleCloseDialog}>{t('cancel')}</Button>
                <Button sx={{width: {xs: "50%!important"}}} onClick={handleUpload} autoFocus>{t('add')}</Button>
            </DialogActions>
        </Dialog>
    )
}

const ScheduleModifyModal = ({open, setOpen, kioskName}) => {
    const theme = useTheme();
    // @ts-ignore
    const {deleteSchedule, setSchedule, schedule, schedules, editSchedule, setSchedules} = useWebSocketContext();

    useEffect(() => {
        setStart(schedules.some(schedule => schedule.start === start));
        setEnd(schedules.some(schedule => schedule.end === end));
    }, [open]);
    const {t, i18n} = useTranslation('scheduleModal');
    let localeText;
    i18n.language === "hu" ?
        localeText = huHU.components.MuiLocalizationProvider.defaultProps.localeText :
        localeText = enUS.components.MuiLocalizationProvider.defaultProps.localeText;

    const [start, setStart] = useState<string>("");
    const [end, setEnd] = useState<string>("");
    const handleClear = () => {
        setStart("");
        setEnd("");
    }

    const handleCloseDialog = () => {
        handleClear();
        setOpen(false);
    }

    const handleStartChange = (date: any) => {
        setStart(date.format("HH:mm"));
    }

    const handleEndChange = (date: any) => {
        setEnd(date.format("HH:mm"));
    }

    const handleDelete = () => {
        deleteSchedule(kioskName, schedule);
        handleCloseDialog();
        setSchedules(schedules.filter(time => time.start !== schedule));
        setSchedule("default");
    }

    const handleEdit = () => {
        if (start.toString() !== "" && end.toString() !== "" && start < end) {
            console.log(schedules.some(schedule => schedule.start === start));
            if (!schedules.some(schedule => schedule.start === start)) {
                handleCloseDialog();
                editSchedule(kioskName, schedule, start, end);
                setSchedules(schedules.map(s => s.start === schedule ? {start: start, end: end} : s));
                setSchedule(start);
            }
        }
    }

    return (
        <Dialog
            open={open}
            onClose={handleCloseDialog}
            aria-labelledby="alert-dialog-title"
            aria-describedby="alert-dialog-description"
        >
            <DialogTitle id="alert-dialog-title">
                {t("editSchedule") + ": " + schedules.find(s => s.start === schedule)?.start + " - " + schedules.find(s => s.start === schedule)?.end}
            </DialogTitle>
            <DialogContent sx={{display: "flex", flexDirection: {xs: "column", sm: "row"}}}>
                <DialogContentText pb={2} pr={1} id="alert-dialog-description">
                    {t("editScheduleSubtitle")}
                    {schedules.find(s => s.start === schedule)?.start + " - " + schedules.find(s => s.start === schedule)?.end}
                </DialogContentText>
                <LocalizationProvider dateAdapter={AdapterDayjs} localeText={localeText} adapterLocale={"hu"}>
                    <MobileTimePicker
                        sx={{
                            width: {xs: "70%", sm: "30%"},
                            m: "auto",
                            mb: {xs: 2, sm: "auto"},
                            mr: {xs: "auto", sm: 2}
                        }}
                        label={t('startTime')}
                        slotProps={{
                            toolbar: {
                                sx: {
                                    ".MuiButtonBase-root": {
                                        backgroundColor: theme.palette.mode == "light" ? "#c0f1e0" : "#374941"
                                    }
                                }
                            },
                        }}

                        onChange={handleStartChange}
                    />
                </LocalizationProvider>
                <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale={"hu"}>
                    <MobileTimePicker
                        sx={{width: {xs: "70%", sm: "30%"}, m: "auto"}}
                        label={t('endTime')}
                        slotProps={{
                            toolbar: {
                                sx: {
                                    ".MuiButtonBase-root": {
                                        backgroundColor: theme.palette.mode == "light" ? "#c0f1e0" : "#374941"
                                    }
                                }
                            },
                        }}
                        onChange={handleEndChange}
                    />
                </LocalizationProvider>
            </DialogContent>
            <DialogActions>
                <Button sx={{}} onClick={handleCloseDialog}>{t('cancel')}</Button>
                <Button sx={{backgroundColor: theme.palette.error.main, color: theme.palette.error.contrastText}}
                        onClick={handleDelete}>{t('delete')}</Button>
                <Button sx={{}} onClick={handleEdit} autoFocus>{t('modify')}</Button>
            </DialogActions>
        </Dialog>
    )
}
