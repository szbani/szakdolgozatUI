// @ts-nocheck
import Box from '@mui/material/Box';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/DeleteOutlined';
import SaveIcon from '@mui/icons-material/Save';
import CancelIcon from '@mui/icons-material/Close';
import {
    GridRowsProp,
    GridRowModesModel,
    GridRowModes,
    DataGrid,
    GridColDef,
    GridActionsCellItem,
    GridEventListener,
    GridRowId,
    GridRowModel,
    GridRowEditStopReasons,
} from '@mui/x-data-grid';
import {useEffect, useRef, useState} from "react";
import {useWebSocketContext} from "../../../websocket/WebSocketContext.tsx";

import {PersonAdd, Settings} from '@mui/icons-material';
import {Backdrop} from "@mui/material";
import SpeedDial from "@mui/material/SpeedDial";
import SpeedDialAction from "@mui/material/SpeedDialAction";
import {useTranslation} from "react-i18next";

declare module '@mui/x-data-grid' {
    interface ToolbarPropsOverrides {
        setRows: (newRows: (oldRows: GridRowsProp) => GridRowsProp) => void;
        setRowModesModel: (
            newModel: (oldModel: GridRowModesModel) => GridRowModesModel,
        ) => void;
    }
}

const AccountTable = () => {
    // @ts-ignore
    const {updateAdminTable, deleteAdminUser, admins, getAdminList} = useWebSocketContext();
    const { t, i18n } = useTranslation('accounts');

    const [rows, setRows] = useState([]);
    const [rowModesModel, setRowModesModel] = useState<GridRowModesModel>({});

    useEffect(() => {
        getAdminList();
    }, []);

    useEffect(() => {
        if (admins.length > 0) {
            let res = admins;
            res = res.map((admin, index) => {
                return {
                    id: admin.id,
                    UserName: admin.UserName,
                    Email: admin.Email,
                    password: "********",
                };
            });
            setRows(res);
        }
    }, [admins]);

    const handleRowEditStop: GridEventListener<'rowEditStop'> = (params, event) => {
        if (params.reason === GridRowEditStopReasons.rowFocusOut) {
            event.defaultMuiPrevented = true;
        }
    };

    const handleEditClick = (id: GridRowId) => () => {
        let row = rows.find((row) => row.id == id);
        row.password = "";

        setRowModesModel({...rowModesModel, [id]: {mode: GridRowModes.Edit}});
    };

    const handleSaveClick = (id: GridRowId) => () => {
        setRowModesModel({...rowModesModel, [id]: {mode: GridRowModes.View}});
    };

    const handleDeleteClick = (id: GridRowId) => () => {
        //handle own account deleting
        const row = rows.find((row) => row.id === id);

        if (row.UserName == "admin") {
            return;
        }
        deleteAdminUser(id);
        setRows(rows.filter((row) => row.id !== id));
    };

    const handleCancelClick = (id: GridRowId) => () => {
        setRowModesModel({
            ...rowModesModel,
            [id]: {mode: GridRowModes.View, ignoreModifications: true},
        });

        const editedRow = rows.find((row) => row.id === id);
        editedRow!.password = "********";
        if (editedRow!.isNew) {
            setRows(rows.filter((row) => row.id !== id));
        }
    };

    const processRowUpdate = (newRow: GridRowModel) => {
        const oldRow = rows.find((row) => row.id === newRow.id);
        if (oldRow.UserName == "admin") {
            return oldRow;
        }

        const updatedRow = {...newRow, isNew: false};
        // console.log("data: ",{type: "UpdateAdmin", id: row.id, username: updatedRow.UserName, email: updatedRow.Email, password: updatedRow.password});
        // console.log("oldRow: ", oldRow);
        // console.log("updatedRow: ", updatedRow);
        // console.log((updatedRow.UserName === oldRow.UserName && updatedRow.Email === oldRow.Email && updatedRow.password === oldRow.password));
        // @ts-ignore
        if (updatedRow.UserName != oldRow.UserName || updatedRow.Email != oldRow.Email || updatedRow.password != oldRow.password) {
            console.log("Changes");
            // @ts-ignore
            updateAdminTable(
                newRow.id.toString(),
                updatedRow.UserName,
                updatedRow.password,
                updatedRow.Email,
            );
        }
        // @ts-ignore
        oldRow.password = "********";
        // @ts-ignore
        setRows(rows.map((row) => (row.id === newRow.id ? updatedRow : row)));
        return updatedRow;
    };

    const handleRowModesModelChange = (newRowModesModel: GridRowModesModel) => {
        setRowModesModel(newRowModesModel);
    };

    const columns: GridColDef[] = [
        {
            field: 'id',
            headerName: t('id'),
            type: 'string',
            width: 220,
            align: 'left',
            headerAlign: 'left',
            editable: false,
        },
        {
            field: 'UserName',
            headerName: t('username'),
            type: 'string',
            width: 180,
            align: 'left',
            headerAlign: 'left',
            editable: true,
        },
        {
            field: 'Email',
            headerName: t('email'),
            width: 300,
            editable: true,
            type: 'string',
        },
        {
            field: 'password',
            headerName: t('password'),
            width: 220,
            editable: true,
            type: 'string',

        },
        {
            field: 'actions',
            type: 'actions',
            headerName: t('actions'),
            width: 100,
            cellClassName: 'actions',
            getActions: ({id}) => {
                const isInEditMode = rowModesModel[id]?.mode === GridRowModes.Edit;

                if (isInEditMode) {
                    return [
                        <GridActionsCellItem
                            icon={<SaveIcon/>}
                            label={t('save')}
                            sx={{
                                color: 'primary.main',
                            }}
                            onClick={handleSaveClick(id)}
                        />,
                        <GridActionsCellItem
                            icon={<CancelIcon/>}
                            label={t('cancel')}
                            className="textPrimary"
                            onClick={handleCancelClick(id)}
                            color="inherit"
                        />,
                    ];
                }

                return [
                    <GridActionsCellItem
                        icon={<EditIcon/>}
                        label={t('edit')}
                        className="textPrimary"
                        onClick={handleEditClick(id)}
                        color="inherit"
                    />,
                    <GridActionsCellItem
                        icon={<DeleteIcon/>}
                        label={t('delete')}
                        onClick={handleDeleteClick(id)}
                        color="inherit"
                    />,
                ];
            },
        },
    ];

    const actions = [
        {icon: <PersonAdd/>, name: t('addAccount'), onClick: () => handleAddUser()},
    ];

    // State to manage the open/close state of the SpeedDial
    const [open, setOpen] = useState(false);
    const handleOpen = () => setOpen(true);
    const handleClose = () => setOpen(false);
    const id = useRef(0);
    const handleAddUser = () => {
        // @ts-ignore
        id.current += 1;
        const idref = id.current;
        setRows((oldRows) => [
            ...oldRows,
            {id: idref, name: '', age: '', role: '', isNew: true},
        ]);
        setRowModesModel((oldModel) => ({
            ...oldModel,
            [idref]: {mode: GridRowModes.Edit, fieldToFocus: 'UserName'},
        }));
    };
    const rowID = 0;

    return (
        <Box>
            <Box bgcolor={'background.paper'} padding={1} borderRadius={3} boxShadow={2} marginBottom={2}
                 sx={{
                     height: 500,
                     width: '100%',
                     '& .actions': {
                         color: 'text.secondary',
                     },
                     '& .textPrimary': {
                         color: 'text.primary',
                     },
                 }}
            >
                <DataGrid
                    rows={rows}
                    columns={columns}
                    editMode="row"
                    rowModesModel={rowModesModel}
                    onRowModesModelChange={handleRowModesModelChange}
                    onRowEditStop={handleRowEditStop}
                    processRowUpdate={processRowUpdate}
                    onProcessRowUpdateError={console.error}
                    slotProps={{
                        toolbar: {setRows, setRowModesModel, id: rowID},
                    }}
                />
            </Box>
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
        </Box>
    );
}

export default AccountTable;
