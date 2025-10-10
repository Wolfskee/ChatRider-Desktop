import { Button } from "@heroui/react";
import { Trash2 } from "lucide-react";

interface DeleteButtonProps {
  selectedKeys: Set<string> | 'all';
  onDelete: () => void;
  disabled?: boolean;
  loading?: boolean;
}

export default function DeleteButton({ selectedKeys, onDelete, disabled = false, loading = false }: DeleteButtonProps) {
  const getSelectedCount = () => {
    if (selectedKeys === 'all') return 'all';
    return selectedKeys.size;
  };

  const isDisabled = disabled || loading || (selectedKeys !== 'all' && selectedKeys.size === 0);

  return (
    <Button 
      color="danger" 
      variant="bordered"
      onPress={onDelete}
      disabled={isDisabled}
      isLoading={loading}
      startContent={<Trash2 size={16} />}
      className="flex-2"
    >
      Delete {getSelectedCount() !== 0 ? `(${getSelectedCount()})` : ''}
    </Button>
  );
}
