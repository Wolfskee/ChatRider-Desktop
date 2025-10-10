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
      onChange={e => {
        const value = e.target.value;
        if (!value || value === tagFilter) {
          setTagFilter('all');
        } else {
          setTagFilter(value);
        }
      }}
      className="min-w-[120px] max-w-[180px] flex-3"
    >
      <React.Fragment>
        <SelectItem key="all" textValue="All">All</SelectItem>
        {availableTags.map(tag => (
          <SelectItem key={tag} textValue={String(tag).replace(/<[^>]*>/g, '')}>
            {tag}
          </SelectItem>
        ))}
      </React.Fragment>
    </Select>
  );
};

export default FiltersButton;
