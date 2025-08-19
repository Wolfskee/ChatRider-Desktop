import React, { useState } from 'react';
import {
  Input,
  Button,
  Chip,
  Switch,
  RadioGroup,
  Radio,
  Tabs,
  Tab,
} from '@heroui/react';

export interface EntityData {
  avatar?: string;
  name: string;
  email: string;
  userType: string;
  street: string;
  city: string;
  province: string;
  zip: string;
  country: string;
  phone: string;
  website: string;
  tags: string[];
  lastContactDate?: string;
  creationDate?: string;
}

const defaultAvatar = '/Assets/Image/default-client.png';

const defaultEntity: EntityData = {
  avatar: '',
  name: '',
  email: '',
  userType: 'company',
  street: '',
  city: '',
  province: '',
  zip: '',
  country: '',
  phone: '',
  website: '',
  tags: ['VIP', 'Regular'],
  lastContactDate: '',
  creationDate: '',
};

interface EntityEditPageProps {
  entityType: string;
  initialEntity?: EntityData;
  onSave?: (entity: EntityData) => void;
  onCancel?: () => void;
}

export default function EntityEditPage({ entityType, initialEntity, onSave, onCancel }: EntityEditPageProps) {
  const [entity, setEntity] = useState<EntityData>(initialEntity || defaultEntity);
  const [newTag, setNewTag] = useState('');
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [isEditable, setIsEditable] = useState(true);
  const [tabKey, setTabKey] = useState('contacts');

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAvatarFile(file);
      const reader = new FileReader();
      reader.onload = (ev) => {
        setEntity((c) => ({ ...c, avatar: ev.target?.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleChange = (key: keyof EntityData, value: any) => {
    setEntity((c) => ({ ...c, [key]: value }));
  };

  const handleAddTag = () => {
    if (newTag && !entity.tags.includes(newTag)) {
      setEntity((c) => ({ ...c, tags: [...c.tags, newTag] }));
      setNewTag('');
    }
  };

  const handleRemoveTag = (tag: string) => {
    setEntity((c) => ({ ...c, tags: c.tags.filter((t) => t !== tag) }));
  };

  const handleSave = () => {
    onSave?.(entity);
  };

  const stats = [
    { label: 'Total Transaction Value', value: 0 },
    { label: 'Pending Payment', value: 0 },
    { label: 'Completed Orders', value: 0 },
    { label: 'Pending Deliveries', value: 0 },
  ];

  return (
    <div className="w-full flex flex-col gap-6 bg-gray-50 rounded p-6 relative min-h-[700px]">
      <div className="flex flex-row gap-8 items-start">
        <div className="flex flex-col items-center" style={{ width: 120 }}>
          <label
            className="w-[120px] h-[120px] rounded-lg border border-gray-300 bg-gray-100 flex items-center justify-center cursor-pointer hover:shadow-lg"
            title="Click to change photo"
          >
            <img
              src={entity.avatar || defaultAvatar}
              alt="avatar"
              className="w-full h-full object-cover rounded-lg"
            />
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleAvatarChange}
            />
          </label>
        </div>
        <div className="flex-1 flex flex-col gap-4">
          <div className="flex flex-row items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="font-semibold text-base">Edit</span>
              <Switch isSelected={isEditable} onValueChange={setIsEditable} />
            </div>
            <div className="flex gap-3">
              {stats.map((s) => (
                <Chip key={s.label} variant="bordered" className="flex flex-col items-center min-w-[120px] h-16 py-1 px-2">
                  <span className="text-xs text-gray-500">{s.label}</span>
                  <span className="text-lg font-bold">{s.value}</span>
                </Chip>
              ))}
            </div>
          </div>
          <RadioGroup
            orientation="horizontal"
            value={entity.userType}
            onValueChange={v => handleChange('userType', v)}
            isDisabled={!isEditable}
            className="mt-2"
          >
            <Radio value="company">Company</Radio>
            <Radio value="person">Person</Radio>
          </RadioGroup>
        </div>
      </div>
      <div className="flex flex-row gap-6">
        <Input
          label="Name"
          value={entity.name}
          onValueChange={v => handleChange('name', v)}
          isReadOnly={!isEditable}
          className="max-w-xs"
        />
        <Input
          label="Email"
          value={entity.email}
          onValueChange={v => handleChange('email', v)}
          isReadOnly={!isEditable}
          className="max-w-xs"
        />
        <Input
          label="Last Contact Date"
          value={entity.lastContactDate || ''}
          onValueChange={v => handleChange('lastContactDate', v)}
          isReadOnly={!isEditable}
          className="max-w-xs"
        />
        <Input
          label="Creation Date"
          value={entity.creationDate || ''}
          onValueChange={v => handleChange('creationDate', v)}
          isReadOnly={!isEditable}
          className="max-w-xs"
        />
        <Input
          label="Contact Number"
          value={entity.phone}
          onValueChange={v => handleChange('phone', v)}
          isReadOnly={!isEditable}
          className="max-w-xs"
        />
        <Input
          label="Website"
          value={entity.website}
          onValueChange={v => handleChange('website', v)}
          isReadOnly={!isEditable}
          className="max-w-xs"
        />
      </div>
      <div className="flex flex-row gap-8">
        <div className="flex flex-col gap-2 flex-1 max-w-md">
          <Input
            label="Street"
            value={entity.street}
            onValueChange={v => handleChange('street', v)}
            isReadOnly={!isEditable}
          />
          <Input
            label="City"
            value={entity.city}
            onValueChange={v => handleChange('city', v)}
            isReadOnly={!isEditable}
          />
          <Input
            label="Province"
            value={entity.province}
            onValueChange={v => handleChange('province', v)}
            isReadOnly={!isEditable}
          />
          <Input
            label="ZIP / Postal Code"
            value={entity.zip}
            onValueChange={v => handleChange('zip', v)}
            isReadOnly={!isEditable}
          />
          <Input
            label="Country"
            value={entity.country}
            onValueChange={v => handleChange('country', v)}
            isReadOnly={!isEditable}
          />
        </div>
        <div className="flex flex-col gap-2 min-w-[200px]">
          <div className="flex flex-row gap-2 flex-wrap">
            {entity.tags.map(tag => (
              <Chip
                key={tag}
                variant="flat"
                color="primary"
                className="flex items-center gap-1 mb-1"
                onClose={() => isEditable && handleRemoveTag(tag)}
                closeable={isEditable ? "true" : undefined}
              >
                {tag}
              </Chip>
            ))}
          </div>
          {isEditable && (
            <div className="flex flex-row gap-2 mt-2">
              <Input
                placeholder="Add tag"
                value={newTag}
                onValueChange={setNewTag}
                className="max-w-[120px]"
                size="sm"
              />
              <Button size="sm" color="primary" onPress={handleAddTag}>Add</Button>
            </div>
          )}
        </div>
      </div>
      <div className="w-full">
        <Tabs selectedKey={tabKey} onSelectionChange={setTabKey} aria-label={`${entityType} Tabs`}>
          <Tab key="contacts" title="Contacts" />
          <Tab key="production" title="Production Appointment" />
          <Tab key="accounting" title="Accounting" />
          <Tab key="partner" title="Partner Assignment" />
          <Tab key="attachment" title="Attachment" />
          <Tab key="orders" title="Orders" />
        </Tabs>
      </div>
      <div className="flex flex-row gap-4 justify-center mt-2">
        <Button color="primary" onPress={handleSave}>Save</Button>
        <Button color="default" onPress={onCancel}>Cancel</Button>
      </div>
      <div className="flex flex-row justify-between px-8 pb-4 mt-4">
        <Button color="default" variant="bordered">Previous</Button>
        <Button color="default" variant="bordered">Next</Button>
      </div>
    </div>
  );
}
