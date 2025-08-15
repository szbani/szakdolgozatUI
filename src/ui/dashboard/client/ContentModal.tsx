import Box from '@mui/material/Box';
import Stepper from '@mui/material/Stepper';
import Step from '@mui/material/Step';
import {Backdrop, Fade, Modal, StepButton, Tab, tabClasses} from "@mui/material";
import {SyntheticEvent, useState} from "react";
import {UploadContent} from "./UploadContent.tsx";
import {TabContext, TabList, TabPanel} from "@mui/lab";
import {Image, Videocam} from "@mui/icons-material";
import OrderContent from "./OrderContent.tsx";
import Card from "@mui/material/Card";
import DeleteContent from "./DeleteContent.tsx";
import {slideShowProps} from "./ClientUI.tsx";
import {TFunction} from "i18next";

const BaseUploadMenuModal = ({slideShowProps, open, setOpen, t}: {
    slideShowProps: slideShowProps,
    open: boolean,
    setOpen: (open: boolean) => void,
    t:TFunction}) =>
{

    const [tabIndex, setTabIndex] = useState(0);

    // @ts-ignore
    const handleChange = (event: SyntheticEvent, newValue: number) => {
        setTabIndex(newValue);
    }

    const style = {
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        bgcolor: 'background.paper',
        border: '0px solid #000',
        boxShadow: 24,
        borderRadius: 4,
        py: 4,
        px: 2,
    };

    const steps = [
        t('contentModal.selectFilesToDelete'),
        t('contentModal.selectFilesToUpload'),
    ];

    if (slideShowProps.mediaType === 'image') {
        steps.push(t('contentModal.selectFileOrder'));
    }

    const [activeStep, setActiveStep] = useState(1);

    // const handleNext = () => {
    //     if (activeStep === steps.length - 1) handleClose();
    //     else setActiveStep((prevActiveStep) => prevActiveStep + 1);
    // };

    const handleStep = (step: number) => () => {
        setActiveStep(step);
    };

    // const handleBack = () => {
    //     if (activeStep === 0) handleClose();
    //     else setActiveStep((prevActiveStep) => prevActiveStep - 1);
    // };
    const handleClose = () => setOpen(false);

    return (
        <Box>
            <Modal
                aria-labelledby="transition-modal-title"
                aria-describedby="transition-modal-description"
                open={open}
                onClose={handleClose}
                closeAfterTransition
                slots={{backdrop: Backdrop}}
                slotProps={{
                    backdrop: {
                        timeout: 500,
                    },
                }}
                sx={{height: '100%', width: '100%'}}
            >
                <Fade in={open}>
                    <Box sx={style} width={{xs: "100%", md: "80%"}} height={{xs: "100%", md: "80%"}}>
                        <Stepper activeStep={activeStep} alternativeLabel nonLinear sx={{mb: 2, height: "10%"}}>
                            {steps.map((label, index) => {
                                const stepProps: { completed?: boolean } = {};
                                return (
                                    <Step key={label} {...stepProps}>
                                        <StepButton onClick={handleStep(index)}>{label}</StepButton>
                                    </Step>
                                )
                            })}
                        </Stepper>
                        <Box position={'relative'} height={'90%'} width={'100%'}>
                            {activeStep === 0 ?
                                <DeleteContent fileNames={slideShowProps.fileNames} changeTime={slideShowProps.schedule}
                                               clientId={slideShowProps.kioskName} t={t}/>
                                : activeStep === 1
                                    ? <Card
                                        sx={{
                                            marginBottom: 4,
                                            height: "100%"
                                        }}
                                    >
                                        <TabContext value={tabIndex}>
                                            <TabList
                                                onChange={handleChange}
                                                sx={{
                                                    p: 0.5,
                                                    gap: 0.5,
                                                    [`& .${tabClasses.root}[aria-selected="true"]`]: {
                                                        boxShadow: 'sm',
                                                        borderRadius: 4,
                                                        bgcolor: 'background.default',
                                                    },
                                                    [`& .${tabClasses.root}:hover`]: {
                                                        boxShadow: 'sm',
                                                        borderRadius: 4,
                                                        bgcolor: 'background.default',
                                                    },
                                                }}
                                            >
                                                <Tab
                                                    icon={<Image/>}
                                                    iconPosition={"start"}
                                                    label={t('contentModal.images')}
                                                    value={0}
                                                    sx={{paddingy: 1, margin: 0.5, minHeight: '48px',}}
                                                >
                                                </Tab>
                                                <Tab
                                                    icon={<Videocam/>}
                                                    iconPosition={"start"}
                                                    label={t('contentModal.video')}
                                                    value={1}
                                                    sx={{paddingy: 1, margin: 0.5, minHeight: '48px',}}
                                                >
                                                </Tab>
                                            </TabList>
                                            <TabPanel value={0} sx={{height: "92%"}}>
                                                <UploadContent
                                                    acceptedFileType={'image'}
                                                    isPlaylist={false}
                                                    changeTime={slideShowProps.schedule}
                                                    t={t}
                                                />
                                            </TabPanel>
                                            <TabPanel value={1} sx={{height: "92%"}}>
                                                <UploadContent
                                                    acceptedFileType={'video'}
                                                    isPlaylist={false}
                                                    changeTime={slideShowProps.schedule}
                                                    t={t}
                                                />
                                            </TabPanel>
                                        </TabContext>
                                    </Card>
                                    : <OrderContent props={slideShowProps} t={t} ></OrderContent>
                            }
                        </Box>
                        {/*<Box position={"absolute"} bottom={0} right={0} p={2} gap={2} display={"flex"} justifyContent={"flex-end"} width={"100%"}>*/}
                        {/*    <Button*/}
                        {/*        onClick={handleBack}*/}
                        {/*        sx={{width:{xs:"100%", md:"15%"}}}*/}
                        {/*    >*/}
                        {/*        {activeStep === 0 ? 'Exit' : 'Back'}*/}
                        {/*    </Button>*/}
                        {/*    <Button*/}
                        {/*        onClick={handleNext}*/}
                        {/*        sx={{width:{xs:"100%", md:"15%"}}}*/}
                        {/*    >*/}
                        {/*        {activeStep === steps.length - 1 ? 'Exit' : 'Next'}*/}
                        {/*    </Button>*/}
                        {/*</Box>*/}
                    </Box>
                </Fade>
            </Modal>
        </Box>
    );
}

export default BaseUploadMenuModal;