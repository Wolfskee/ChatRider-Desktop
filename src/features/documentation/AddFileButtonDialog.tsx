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
import { PlusIcon, UploadIcon, XIcon } from "lucide-react";

export default function AddFileButton() {
    const { isOpen, onOpen, onOpenChange } = useDisclosure();
    const [files, setFiles] = useState<File[]>([]);

    const onDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        const droppedFiles = Array.from(e.dataTransfer.files);
        setFiles((prev) => [...prev, ...droppedFiles]);
    }, []);

    const onFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files) return;
        const selectedFiles = Array.from(e.target.files);
        setFiles((prev) => [...prev, ...selectedFiles]);
    }, []);

    const removeFile = useCallback((index: number) => {
        setFiles((prev) => prev.filter((_, idx) => idx !== index));
    }, []);

    return (
        <>
            <Button
                onPress={onOpen}
                color="primary"
                endContent={<PlusIcon />}
            >
                Add File
            </Button>

            <Modal isOpen={isOpen} onOpenChange={onOpenChange} size="2xl">
                <ModalContent>
                    {(onClose) => (
                        <>
                            <ModalHeader className="flex flex-col gap-1 text-lg font-semibold">
                                Upload Files
                                <span className="text-sm text-default-400 font-normal">
                                    Drag and drop files or click the box below
                                </span>
                            </ModalHeader>

                            <ModalBody>
                                <div
                                    onDragOver={(e) => e.preventDefault()}
                                    onDrop={onDrop}
                                    className="border-2 border-dashed border-default-300 rounded-md p-8 h-48 flex flex-col items-center justify-center gap-3 cursor-pointer hover:border-primary transition-colors"
                                    onClick={() => document.getElementById("file-input")?.click()}
                                >
                                    <UploadIcon className="text-default-300 w-10 h-10" />
                                    <p className="text-default-400 text-sm text-center">
                                        Drag & drop your files here, or click to select
                                    </p>
                                    <input
                                        id="file-input"
                                        type="file"
                                        multiple
                                        className="hidden"
                                        onChange={onFileSelect}
                                    />
                                </div>

                                {files.length > 0 && (
                                    <div className="mt-4 flex flex-wrap gap-2">
                                        {files.map((file, idx) => (
                                            <Chip
                                                key={idx}
                                                color="primary"
                                                variant="flat"
                                                onClose={() => removeFile(idx)}
                                            >
                                                {file.name}
                                            </Chip>
                                        ))}
                                    </div>
                                )}
                            </ModalBody>

                            <ModalFooter className="flex justify-end gap-2">
                                <Button color="danger" variant="light" onPress={onClose}>
                                    Close
                                </Button>
                                <Button
                                    color="primary"
                                    onPress={() => {
                                        console.log("Uploading files:", files);
                                        onClose();
                                    }}
                                >
                                    Upload
                                </Button>
                            </ModalFooter>
                        </>
                    )}
                </ModalContent>
            </Modal>
        </>
    );
}