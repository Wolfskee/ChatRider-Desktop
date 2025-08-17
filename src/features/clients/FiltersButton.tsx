import React from 'react';
import { Select, SelectItem } from '@heroui/react';

interface FiltersButtonProps {
  tagFilter: string;
  setTagFilter: (v: string) => void;
  availableTags: string[];
}

const FiltersButton: React.FC<FiltersButtonProps> = ({
  tagFilter,
  setTagFilter,
  availableTags,
}) => {
  return (
    <Select
      variant="bordered"
      label="Tag filter"
      size="sm"

      selectedKeys={[tagFilter]}
      onChange={e => setTagFilter(e.target.value)}
      className="min-w-[120px] max-w-[180px]"
    >
      <SelectItem key="all">All</SelectItem>
      <>
        {availableTags.map(tag => (
          <SelectItem key={tag}>{tag}</SelectItem>
        ))}
      </>
    </Select>
  );
};

export default FiltersButton;
