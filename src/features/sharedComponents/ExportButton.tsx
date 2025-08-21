import React, { useState } from "react";
import { Button } from "@heroui/react";
import { DownloadIcon } from "lucide-react";
import * as XLSX from "xlsx";

interface ExportButtonProps {
  selectedKeys: Set<string> | 'all';
  data: any[];
  columns: { key: string; label: string }[];
}

export default function ExportButton({ selectedKeys, data, columns }: ExportButtonProps) {
  const [showFormatDialog, setShowFormatDialog] = useState(false);
  const [pendingExportType, setPendingExportType] = useState<'xlsx' | 'csv'>('xlsx');

  const handleExport = () => {
    if (selectedKeys === 'all' || (selectedKeys && (selectedKeys as Set<string>).size > 0)) {
      setShowFormatDialog(true);
    } else {
      window.alert('Please select at least one client to export.');
    }
  };

  const doExport = (exportType: 'xlsx' | 'csv') => {
    let exportData: any[] = [];
    if (selectedKeys === 'all') {
      exportData = data;
    } else {
      exportData = data.filter(row => (selectedKeys as Set<string>).has(row.id));
    }
    
    const exportRows = exportData.map(row => {
      const obj: any = {};
      columns.forEach(col => {
        let value = row[col.key];
        
        // 特殊处理 tags 字段，确保是纯文本
        if (col.key === 'tags') {
          if (Array.isArray(value)) {
            value = value.map((tag: any) => {
              // 如果 tag 是对象或组件，提取文本内容
              if (typeof tag === 'object' && tag !== null) {
                // 尝试提取文本内容
                if (tag.props && tag.props.children) {
                  return String(tag.props.children);
                }
                return String(tag);
              }
              return String(tag);
            }).join(', ');
          } else {
            value = String(value || '');
          }
        } else {
          // 其他字段也确保是纯文本
          value = String(value || '');
        }
        
        obj[col.label] = value;
      });
      return obj;
    });
    
    const ws = XLSX.utils.json_to_sheet(exportRows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Data');
    
    if (exportType === 'csv') {
      XLSX.writeFile(wb, 'data_export.csv', { bookType: 'csv' });
    } else {
      XLSX.writeFile(wb, 'data_export.xlsx', { bookType: 'xlsx' });
    }
    setShowFormatDialog(false);
  };

  return (
    <>
      <Button
        color="primary"
        endContent={<DownloadIcon />}
        className="flex-2"
        onClick={handleExport}
      >
        Export
      </Button>
      {showFormatDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-30">
          <div className="bg-white rounded-lg shadow-lg p-6 min-w-[240px] flex flex-col items-center">
            <div className="mb-4 font-semibold">Choose export format</div>
            <div className="flex gap-4 mb-4">
              <Button color="primary" variant={pendingExportType === 'xlsx' ? 'solid' : 'flat'} onClick={() => { setPendingExportType('xlsx'); doExport('xlsx'); }}>xlsx</Button>
              <Button color="primary" variant={pendingExportType === 'csv' ? 'solid' : 'flat'} onClick={() => { setPendingExportType('csv'); doExport('csv'); }}>csv</Button>
            </div>
            <Button size="sm" variant="light" onClick={() => setShowFormatDialog(false)}>Cancel</Button>
          </div>
        </div>
      )}
    </>
  );
}