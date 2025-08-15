'use client';
import { useState, useEffect } from 'react';

interface FilterProps {
  availableTags: string[];
  onFilterChange: (filters: { search?: string; tag?: string }) => void;
}

export default function Filter({ availableTags, onFilterChange }: FilterProps) {
  const [search, setSearch] = useState('');
  const [selectedTag, setSelectedTag] = useState('');

  useEffect(() => {
    onFilterChange({ search, tag: selectedTag });
  }, [search, selectedTag, onFilterChange]);

  return (
    <div className="flex flex-col md:flex-row md:items-center gap-2 p-2 bg-gray-100 rounded">
      {/* 搜索输入框 */}
      <input
        type="text"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search by name or email"
        className="border border-gray-300 rounded px-2 py-1 w-full md:w-64"
      />

      {/* 标签选择 */}
      <select
        value={selectedTag}
        onChange={(e) => setSelectedTag(e.target.value)}
        className="border border-gray-300 rounded px-2 py-1 w-full md:w-48"
      >
        <option value="">All Tags</option>
        {availableTags.map((tag) => (
          <option key={tag} value={tag}>
            {tag}
          </option>
        ))}
      </select>
    </div>
  );
}
