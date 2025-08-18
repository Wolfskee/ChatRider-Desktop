import React, { useCallback, useState } from "react";
import {
    Button,
    Modal,
    ModalBody,
    ModalContent,
    ModalFooter,
    ModalHeader,
    useDisclosure
} from "@heroui/react";
import { PlusIcon } from "lucide-react";

interface AddEntityButtonProps {
  entityType: string;
  EditPageComponent: React.ComponentType<any>;
  buttonText?: string;
  modalTitle?: string;
}

export default function AddEntityButton({ entityType, EditPageComponent, buttonText, modalTitle }: AddEntityButtonProps) {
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
                {buttonText || `Add ${entityType}`}
            </Button>
            <Modal isOpen={isOpen} onOpenChange={onClose} size="5xl" className="min-w-[900px]">
                <ModalContent>
                    <ModalHeader>{modalTitle || `Add New ${entityType.charAt(0).toUpperCase() + entityType.slice(1)}`}</ModalHeader>
                    <ModalBody>
                        <EditPageComponent key={modalKey} onSave={onClose} onCancel={onClose} />
                    </ModalBody>
                </ModalContent>
            </Modal>
        </>
    );
}
