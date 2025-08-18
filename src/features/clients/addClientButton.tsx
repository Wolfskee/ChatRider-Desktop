import React, { useCallback, useState } from "react";
import {
    Button,
    Modal,
    ModalBody,
    ModalContent,
    ModalFooter,
    ModalHeader,
    useDisclosure,
    Chip
} from "@heroui/react";
import { PlusIcon, UploadIcon } from "lucide-react";

export default function AddClientButton() {


    return (
        <>
            <Button
                //onPress={onOpen}
               
                color="primary"
                endContent={<PlusIcon />}
                className="flex-2"
            >
                Add Client
            </Button>

            
        </>
    );
}