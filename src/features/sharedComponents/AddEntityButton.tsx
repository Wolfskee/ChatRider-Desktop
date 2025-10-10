import { Button } from "@heroui/react";
import { useNavigate } from "react-router-dom";

interface AddEntityButtonProps {
  entityType: string;
  pageUrl: string;
  // 其它props可以根据需要添加
}

export default function AddEntityButton({ entityType, pageUrl }: AddEntityButtonProps) {
  const navigate = useNavigate();
  const handleAdd = () => {
    navigate(pageUrl);
  };
  return (
    <Button color="primary" onPress={handleAdd} className="flex-2">
      Add {entityType.charAt(0).toUpperCase() + entityType.slice(1)}
    </Button>
  );
}
