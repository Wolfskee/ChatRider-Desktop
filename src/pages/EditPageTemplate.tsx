import React, { useState, useEffect } from 'react';
import {
  Input,
  Button,
  Chip,
  Switch,
  RadioGroup,
  Radio,
  Tabs,
  Tab,
  Select,
  SelectItem,
} from '@heroui/react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { useClientStore, type FrontendClientData } from '@/store/useClientStore';
import { clientService, type ClientTag } from '@/services/clientService';

// Use FrontendClientData from store instead of local interface

const defaultAvatar = '/Assets/Image/default-client.png';

const defaultClient: FrontendClientData = {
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
  tags: [],
  tagIds: [],
  lastContactDate: '',
  creationDate: '',
  transactionCount: 0,
  notes: '',
};

export default function EditPageTemplate({
  initialClient,
  onSave,
  onCancel,
}: {
  initialClient?: FrontendClientData;
  onSave?: (data: FrontendClientData) => void;
  onCancel?: () => void;
}) {
  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();
  
  // Use Zustand store directly
  const currentClient = useClientStore((state) => state.currentClient);
  const availableTags = useClientStore((state) => state.availableTags);
  const loading = useClientStore((state) => state.loading);
  const error = useClientStore((state) => state.error);
  const setCurrentClient = useClientStore((state) => state.setCurrentClient);
  const loadClientById = useClientStore((state) => state.loadClientById);
  const createClient = useClientStore((state) => state.createClient);
  const updateClient = useClientStore((state) => state.updateClient);
  const loadTags = useClientStore((state) => state.loadTags);
  const createTag = useClientStore((state) => state.createTag);
  const clearError = useClientStore((state) => state.clearError);
  
  const [data, setData] = useState<FrontendClientData>(initialClient || defaultClient);
  const [newTag, setNewTag] = useState('');
  const [newTagName, setNewTagName] = useState('');
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [isEditable, setIsEditable] = useState(true);
  const [tabKey, setTabKey] = useState('contacts');
  const [currentEntityIndex, setCurrentEntityIndex] = useState(0);
  const [allEntities, setAllEntities] = useState<any[]>([]);
  const [originalEntity, setOriginalEntity] = useState<FrontendClientData | null>(null);

  // Load client data and tags
  useEffect(() => {
    if (location.pathname.startsWith('/edit-client') || location.pathname.startsWith('/add-client')) {
      // Load tags
      loadTags();
      
      // Load client data if editing
      if (id) {
        loadClientById(parseInt(id));
      }
    }
  }, [id, location.pathname, loadTags, loadClientById]);

  // Update local data when currentClient changes
  useEffect(() => {
    if (currentClient) {
      setData(currentClient);
      setOriginalEntity(JSON.parse(JSON.stringify(currentClient)));
    }
  }, [currentClient]);

  // Avatar upload
  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAvatarFile(file);
      const reader = new FileReader();
      reader.onload = (ev) => {
        setData((c) => ({ ...c, avatar: ev.target?.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  // Field change
  const handleChange = (key: keyof FrontendClientData, value: any) => {
    setData((c) => ({ ...c, [key]: value }));
  };

  // Validate and sync tag data
  const validateAndSyncTags = (clientData: FrontendClientData) => {
    const { tags, tagIds } = clientData;
    console.log('Validating tag data:', { tags, tagIds });
    
    // Check if array lengths are consistent
    if (tags.length !== tagIds.length) {
      console.warn('Tag array length mismatch:', { tagsLength: tags.length, tagIdsLength: tagIds.length });
    }
    
    // Check if each tag name corresponds to correct ID
    for (let i = 0; i < tags.length; i++) {
      const tagName = tags[i];
      const expectedTag = availableTags.find(t => t.name === tagName);
      if (expectedTag && expectedTag.id !== tagIds[i]) {
        console.warn(`Tag "${tagName}" ID mismatch:`, { 
          expectedId: expectedTag.id, 
          actualId: tagIds[i], 
          index: i 
        });
      }
    }
    
    return clientData;
  };

  // Re-sync tag data to ensure tags and tagIds arrays are consistent
  const syncTagArrays = (currentData: FrontendClientData): FrontendClientData => {
    const { tags, tagIds } = currentData;
    
    // If array lengths don't match, rebuild tagIds array
    if (tags.length !== tagIds.length) {
      console.log('Re-syncing tag arrays...');
      const newTagIds: number[] = [];
      
      for (const tagName of tags) {
        const tag = availableTags.find(t => t.name === tagName);
        if (tag) {
          newTagIds.push(tag.id);
        } else {
          console.warn(`Cannot find ID for tag "${tagName}"`);
        }
      }
      
      const syncedData = { ...currentData, tagIds: newTagIds };
      console.log('Synced data:', { tags: syncedData.tags, tagIds: syncedData.tagIds });
      return syncedData;
    }
    
    return currentData;
  };

  // Add tag - select from existing tags
  const handleAddTag = (tagId: number) => {
    const tag = availableTags.find(t => t.id === tagId);
    console.log('Adding existing tag:', { tagId, tag, currentTags: data.tags, currentTagIds: data.tagIds });
    if (tag && !data.tags.includes(tag.name)) {
      setData((c) => {
        const newData = { 
          ...c, 
          tags: [...c.tags, tag.name],
          tagIds: [...c.tagIds, tag.id]
        };
        console.log('Data after adding:', { tags: newData.tags, tagIds: newData.tagIds });
        return newData;
      });
    }
  };

  // Create new tag
  const handleCreateTag = async () => {
    if (newTagName && !data.tags.includes(newTagName)) {
      console.log('Creating new tag:', { newTagName, currentTags: data.tags, currentTagIds: data.tagIds });
      const newTag = await createTag(newTagName);
      if (newTag) {
        console.log('New tag created successfully:', newTag);
        setData((c) => {
          const newData = { 
            ...c, 
            tags: [...c.tags, newTag.name],
            tagIds: [...c.tagIds, newTag.id]
          };
          console.log('Data after creating tag:', { tags: newData.tags, tagIds: newData.tagIds });
          return newData;
        });
        setNewTagName('');
      } else {
        alert('Failed to create tag. Please try again.');
      }
    }
  };

  // Remove tag
  const handleRemoveTag = (tagName: string) => {
    const tag = availableTags.find(t => t.name === tagName);
    console.log('Removing tag:', { tagName, tag, currentTags: data.tags, currentTagIds: data.tagIds });
    setData((c) => {
      const newData = { 
        ...c, 
        tags: c.tags.filter((t) => t !== tagName),
        tagIds: c.tagIds.filter((id) => id !== tag?.id)
      };
      console.log('Data after removal:', { tags: newData.tags, tagIds: newData.tagIds });
      return newData;
    });
  };

  // Function to switch to next entity
  const handleNextEntity = () => {
    if (currentEntityIndex < allEntities.length - 1) {
      const nextIndex = currentEntityIndex + 1;
      const nextEntity = allEntities[nextIndex];
      setCurrentEntityIndex(nextIndex);
      
      // Update data with next entity
      setData({
        ...nextEntity,
        avatar: data.avatar, // Keep current avatar
      });
      
      // Navigate to next entity
      if (location.pathname.startsWith('/edit-client')) {
        navigate(`/edit-client/${nextEntity.id}`, { state: { existClient: nextEntity } });
      } else if (location.pathname.startsWith('/edit-supplier')) {
        navigate(`/edit-supplier/${nextEntity.id}`, { state: { existSupplier: nextEntity } });
      }
    }
  };

  // Function to switch to previous entity
  const handlePreviousEntity = () => {
    if (currentEntityIndex > 0) {
      const prevIndex = currentEntityIndex - 1;
      const prevEntity = allEntities[prevIndex];
      setCurrentEntityIndex(prevIndex);
      
      // Update data with previous entity
      setData({
        ...prevEntity,
        avatar: data.avatar, // Keep current avatar
      });
      
      // Navigate to previous entity
      if (location.pathname.startsWith('/edit-client')) {
        navigate(`/edit-client/${prevEntity.id}`, { state: { existClient: prevEntity } });
      } else if (location.pathname.startsWith('/edit-supplier')) {
        navigate(`/edit-supplier/${prevEntity.id}`, { state: { existSupplier: prevEntity } });
      }
    }
  };

  // Save
  const handleSave = async () => {
    try {
      // Validate required fields
      if (!data.phone || data.phone.trim() === '') {
        alert('Phone cannot be empty!');
        return;
      }

      if (!data.userType || data.userType.trim() === '') {
        alert('User type cannot be empty!');
        return;
      }

      if (!data.name || data.name.trim() === '') {
        alert('Name cannot be empty!');
        return;
      }

      if (location.pathname.startsWith('/edit-client') || location.pathname.startsWith('/add-client')) {
        console.log('Data before saving:', { tags: data.tags, tagIds: data.tagIds });
        
        // Validate and sync tag data
        validateAndSyncTags(data);
        const syncedData = syncTagArrays(data);
        
        // If data has changed, update state
        let finalData = data;
        if (syncedData.tagIds !== data.tagIds) {
          setData(syncedData);
          finalData = syncedData;
          console.log('Tag data synced, saving again...');
        }
        
        let success = false;
        
        if (id) {
          // Update existing client
          success = await updateClient(parseInt(id), finalData);
          if (success) {
            console.log('Client updated successfully');
          }
        } else {
          // Create new client
          success = await createClient(finalData);
          if (success) {
            console.log('Client created successfully');
          }
        }
        
        if (success) {
          // Update snapshot
          setOriginalEntity(JSON.parse(JSON.stringify(data)));
          
          // Return to previous page after successful save
          navigate(-1);
        } else {
          alert('Save failed, please try again');
        }
      } else if (location.pathname.startsWith('/edit-supplier') || location.pathname.startsWith('/add-supplier')) {
        // Keep existing supplier logic for now
        // TODO: Implement supplier service
        alert('Supplier functionality not yet implemented with new service');
      }
    } catch (error) {
      console.error('Save failed:', error);
      alert('Save failed, please try again');
    }
  };

  // First row: avatar + right side
  const stats = [
    { label: 'Total Transaction Value', value: 0 },
    { label: 'Pending Payment', value: 0 },
    { label: 'Completed Orders', value: 0 },
    { label: 'Pending Deliveries', value: 0 },
  ];

  return (
    <div className="w-full flex flex-col gap-6 bg-gray-50 rounded p-6 relative min-h-[700px]">
      {/* First row */}
      <div className="flex flex-row gap-8 items-start">
        {/* Avatar */}
        <div className="flex flex-col items-center" style={{ width: 120 }}>
          <label
            className="w-[120px] h-[120px] rounded-lg border border-gray-300 bg-gray-100 flex items-center justify-center cursor-pointer hover:shadow-lg"
            title="Click to change photo"
          >
            <img
              src={data.avatar || defaultAvatar}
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
        {/* Right side upper and lower structure */}
        <div className="flex-1 flex flex-col gap-4">
          {/* Upper: edit switch + 4 chips */}
          <div className="flex flex-row items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="font-semibold text-base">Edit</span>
              <Switch 
                isSelected={isEditable} 
                onValueChange={(val) => {
                  if (!val && id && originalEntity) {
                    // revert to original snapshot when turning off edit
                    setData(JSON.parse(JSON.stringify(originalEntity)) as FrontendClientData);
                  }
                  setIsEditable(val);
                }} 
              />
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
          {/* Lower: radio group */}
          <RadioGroup
            orientation="horizontal"
            value={data.userType}
            onValueChange={v => handleChange('userType', v as 'company' | 'person')}
            isDisabled={!isEditable}
            className="mt-2"
          >
            <Radio value="company">Company</Radio>
            <Radio value="person">Person</Radio>
          </RadioGroup>
        </div>
      </div>

      {/* Second row: client basic info 6 items horizontally arranged */}
      <div className="flex flex-row gap-6">
        <Input
          label="Name"
          value={data.name}
          onValueChange={v => handleChange('name', v)}
          isReadOnly={!isEditable}
          className="max-w-xs"
        />
        <Input
          label="Email"
          value={data.email}
          onValueChange={v => handleChange('email', v)}
          isReadOnly={!isEditable}
          className="max-w-xs"
        />
        <Input
          label="Last Contact Date"
          value={data.lastContactDate || ''}
          onValueChange={v => handleChange('lastContactDate', v)}
          isReadOnly={!isEditable}
          className="max-w-xs"
        />
        <Input
          label="Creation Date"
          value={data.creationDate || ''}
          onValueChange={v => handleChange('creationDate', v)}
          isReadOnly={!isEditable}
          className="max-w-xs"
        />
        <Input
          label="Contact Number"
          value={data.phone}
          onValueChange={v => handleChange('phone', v)}
          isReadOnly={!isEditable}
          className="max-w-xs"
        />
        <Input
          label="Website"
          value={data.website}
          onValueChange={v => handleChange('website', v)}
          isReadOnly={!isEditable}
          className="max-w-xs"
        />
      </div>

      {/* Third row: address and tags */}
      <div className="flex flex-row gap-8">
        {/* Address information */}
        <div className="flex flex-col gap-2 flex-1 max-w-md">
          <Input
            label="Street"
            value={data.street}
            onValueChange={v => handleChange('street', v)}
            isReadOnly={!isEditable}
          />
          <Input
            label="City"
            value={data.city}
            onValueChange={v => handleChange('city', v)}
            isReadOnly={!isEditable}
          />
          <Input
            label="Province"
            value={data.province}
            onValueChange={v => handleChange('province', v)}
            isReadOnly={!isEditable}
          />
          <Input
            label="ZIP / Postal Code"
            value={data.zip}
            onValueChange={v => handleChange('zip', v)}
            isReadOnly={!isEditable}
          />
          <Input
            label="Country"
            value={data.country}
            onValueChange={v => handleChange('country', v)}
            isReadOnly={!isEditable}
          />
        </div>
        {/* Tag area */}
        <div className="flex flex-col gap-2 min-w-[200px]">
          <div className="flex flex-row gap-2 flex-wrap">
            {data.tags.map(tag => (
              <Chip
                key={tag}
                variant="flat"
                color="primary"
                className="flex items-center gap-1 mb-1"
                onClose={() => isEditable && handleRemoveTag(tag)}
                isCloseable={isEditable}
              >
                {tag}
              </Chip>
            ))}
          </div>
          {isEditable && (
            <div className="flex flex-col gap-2 mt-2">
              {/* Select existing tags */}
              <div className="flex flex-row gap-2">
                <Select
                  placeholder="Select existing tag"
                  size="sm"
                  className="max-w-[150px]"
                  selectedKeys={[]}
                  onSelectionChange={(keys) => {
                    const selectedKeys = Array.from(keys);
                    if (selectedKeys.length > 0) {
                      const tagId = Number(selectedKeys[0]);
                      handleAddTag(tagId);
                    }
                  }}
                >
                  {availableTags
                    .filter(tag => !data.tags.includes(tag.name))
                    .map(tag => (
                      <SelectItem key={tag.id}>
                        {tag.name}
                      </SelectItem>
                    ))}
                </Select>
              </div>
              
              {/* Create new tag */}
              <div className="flex flex-row gap-2">
                <Input
                  placeholder="Create new tag"
                  value={newTagName}
                  onValueChange={setNewTagName}
                  className="max-w-[120px]"
                  size="sm"
                />
                <Button 
                  size="sm" 
                  color="secondary" 
                  onPress={handleCreateTag}
                  isDisabled={!newTagName.trim()}
                >
                  Create
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Fourth row: Tabs */}
      <div className="w-full">
        <Tabs
          selectedKey={tabKey}
          onSelectionChange={(key) => setTabKey(String(key))}
          aria-label="Client Tabs"
        >
          <Tab key="contacts" title="Contacts" />
          <Tab key="production" title="Production Appointment" />
          <Tab key="accounting" title="Accounting" />
          <Tab key="partner" title="Partner Assignment" />
          <Tab key="attachment" title="Attachment" />
          <Tab key="orders" title="Orders" />
        </Tabs>
      </div>

      {/* Fifth row: two buttons */}
      <div className="flex flex-row gap-4 justify-center mt-2">
        <Button 
          color="primary" 
          onPress={handleSave}
          isLoading={loading}
          isDisabled={loading}
        >
          {loading ? 'Saving...' : 'Save'}
        </Button>
        <Button 
          color="default" 
          onPress={() => {
            if (location.pathname.startsWith('/edit-client')) {
              navigate('/clients');
            } else if (location.pathname.startsWith('/edit-supplier')) {
              navigate('/suppliers');
            } else {
              navigate(-1);
            }
          }}
          isDisabled={loading}
        >
          Cancel
        </Button>
      </div>

      {/* Footer at bottom - Entity Navigation */}
      {id && allEntities.length > 0 && (
        <div className="flex items-center justify-center space-x-4 px-8 pb-4 mt-4">
          <Button 
            color="default" 
            variant="bordered"
            disabled={currentEntityIndex === 0}
            onPress={handlePreviousEntity}
          >
            Previous {location.pathname.startsWith('/edit-client') ? 'Client' : 'Supplier'}
          </Button>
          
          <span className="text-gray-600">
            {location.pathname.startsWith('/edit-client') ? 'Client' : 'Supplier'} {currentEntityIndex + 1} of {allEntities.length}
          </span>
          
          <Button 
            color="default" 
            variant="bordered"
            disabled={currentEntityIndex === allEntities.length - 1}
            onPress={handleNextEntity}
          >
            Next {location.pathname.startsWith('/edit-client') ? 'Client' : 'Supplier'}
          </Button>
        </div>
      )}
    </div>
  );
}
