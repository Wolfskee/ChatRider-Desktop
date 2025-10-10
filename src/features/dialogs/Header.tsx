import { Button } from '@heroui/react';
import { Upload } from 'lucide-react';

export default function Header() {
  const handleImport = () => {
    // 导入功能逻辑
    console.log('Import clicked');
  };

  return (
    <div className="w-full flex items-center justify-between px-4 py-6">
      {/* 左侧空白区域 */}
      <div className="flex-1"></div>
      
      {/* 居中标题 */}
      <div className="flex-1 flex justify-center">
        <h1 className="text-4xl font-bold text-default-800">Chat Rider</h1>
      </div>
      
      {/* 右侧导入按钮 */}
      <div className="flex-1 flex justify-end">
        <Button
          color="primary"
          startContent={<Upload size={16} />}
          onPress={handleImport}
          className="rounded-xl px-4 py-2 font-medium"
          aria-label="Import data"
        >
          + Import
        </Button>
      </div>
    </div>
  );
}

