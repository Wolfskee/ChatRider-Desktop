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
import { PlusIcon } from "lucide-react";
import ClientEditPage from './ClientEditPage';

export default function AddClientButton() {
    const { isOpen, onOpen, onClose } = useDisclosure();
    const [modalKey, setModalKey] = useState(0); // 用于重置表单

    const handleAdd = useCallback(() => {
        setModalKey(k => k + 1); // 每次打开都重置
        onOpen();
    }, [onOpen]);

    return (
        <>
            <Button
                onPress={handleAdd}
                color="primary"
                endContent={<PlusIcon />}
                className="flex-2"
            >
                Add Client
            </Button>
            <Modal isOpen={isOpen} onOpenChange={onClose} size="5xl" className="min-w-[900px]">
                <ModalContent>
                    <ModalHeader>Add New Client</ModalHeader>
                    <ModalBody>
                        <ClientEditPage key={modalKey} onSave={onClose} onCancel={onClose} />
                    </ModalBody>
                </ModalContent>
            </Modal>
        </>
    );
}