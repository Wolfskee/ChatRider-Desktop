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
} from '@heroui/react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import fetcher from '@/lib/apiFetcher';

export interface ClientData {
  avatar?: string;
  name: string;
  email: string;
  userType: 'company' | 'person';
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

const defaultClient: ClientData = {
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

export default function EditPageTemplate({
  initialClient,
  onSave,
  onCancel,
}: {
  initialClient?: ClientData;
  onSave?: (data: ClientData) => void;
  onCancel?: () => void;
}) {
  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();
  const [data, setData] = useState<ClientData>(initialClient || defaultClient);
  const [newTag, setNewTag] = useState('');
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [isEditable, setIsEditable] = useState(true);
  const [tabKey, setTabKey] = useState('contacts');
  const [currentEntityIndex, setCurrentEntityIndex] = useState(0);
  const [allEntities, setAllEntities] = useState<any[]>([]);
  const [originalEntity, setOriginalEntity] = useState<ClientData | null>(null);

  // Load all entities and initialize current entity
  useEffect(() => {
    const loadAllEntities = async () => {
      try {
        let apiUrl = '';
        if (location.pathname.startsWith('/edit-client') || location.pathname.startsWith('/add-client')) {
          apiUrl = '/api/clients';
        } else if (location.pathname.startsWith('/edit-supplier') || location.pathname.startsWith('/add-supplier')) {
          apiUrl = '/api/supplier';
        }
        
        if (apiUrl) {
          const entities = await fetcher(apiUrl);
          const rawEntities = Array.isArray(entities[0]) ? entities[0] : entities;
          
          // Map entities based on type
          const mappedEntities = rawEntities.map((entity: any) => {
            if (location.pathname.startsWith('/edit-client') || location.pathname.startsWith('/add-client')) {
              return {
                id: entity.id,
                name: entity.client_name,
                email: entity.email,
                phone: entity.contact_number,
                userType: entity.user_type,
                street: entity.address_street,
                city: entity.address_city,
                province: entity.address_province,
                zip: entity.address_postalcode,
                country: entity.address_country,
                website: entity.website,
                tags: entity.tags,
                lastContactDate: entity.updated_at,
                creationDate: entity.created_at,
              };
            } else {
              return {
                id: entity.id,
                name: entity.supplier_name || entity.name,
                email: entity.email,
                phone: entity.contact_number,
                userType: entity.supplier_type === 'Company' ? 'company' : 'person',
                street: entity.address_street,
                city: entity.address_city,
                province: entity.address_province,
                zip: entity.address_postalcode,
                country: entity.address_country,
                website: entity.website,
                tags: entity.tags,
                lastContactDate: entity.updated_at,
                creationDate: entity.created_at,
              };
            }
          });
          
          setAllEntities(mappedEntities);
          
          if (id) {
            // Find current entity index
            const currentIndex = mappedEntities.findIndex(e => e.id.toString() === id);
            setCurrentEntityIndex(currentIndex >= 0 ? currentIndex : 0);
            // snapshot current entity as original
            const current = mappedEntities[currentIndex >= 0 ? currentIndex : 0];
            if (current) {
              setOriginalEntity(JSON.parse(JSON.stringify(current)) as ClientData);
            }
          }
        }
      } catch (error) {
        console.error('Failed to load entities:', error);
      }
    };

    loadAllEntities();
  }, [id, location.pathname]);

  // 自动根据 id 和路径 fetch 数据
  useEffect(() => {
    if (!id) return;
    let apiUrl = '';
    if (location.pathname.startsWith('/edit-client')) {
      apiUrl = `/api/clients/${id}`;
    } else if (location.pathname.startsWith('/edit-supplier')) {
      apiUrl = `/api/supplier/${id}`;
    }
    if (apiUrl) {
      fetcher(apiUrl)
        .then(resData => {
          setData(prev => ({
            ...prev,
            userType: resData.user_type ?? prev.userType,
            name: resData.client_name ?? resData.name ?? prev.name,
            phone: resData.contact_number ?? prev.phone,
            street: resData.address_street ?? prev.street,
            city: resData.address_city ?? prev.city,
            province: resData.address_province ?? prev.province,
            zip: resData.address_postalcode ?? prev.zip,
            country: resData.address_country ?? prev.country,
            email: resData.email ?? prev.email,
            website: resData.website ?? prev.website,
            tags: resData.tags ?? prev.tags,
            lastContactDate: resData.updated_at || prev.lastContactDate,
            creationDate: resData.created_at || prev.creationDate,
          }));
          // update snapshot to fetched entity
          setOriginalEntity(prev => ({
            ...(prev || defaultClient),
            userType: resData.user_type ?? (prev?.userType || defaultClient.userType),
            name: resData.client_name ?? resData.name ?? (prev?.name || ''),
            phone: resData.contact_number ?? (prev?.phone || ''),
            street: resData.address_street ?? (prev?.street || ''),
            city: resData.address_city ?? (prev?.city || ''),
            province: resData.address_province ?? (prev?.province || ''),
            zip: resData.address_postalcode ?? (prev?.zip || ''),
            country: resData.address_country ?? (prev?.country || ''),
            email: resData.email ?? (prev?.email || ''),
            website: resData.website ?? (prev?.website || ''),
            tags: resData.tags ?? (prev?.tags || []),
            lastContactDate: resData.updated_at || prev?.lastContactDate,
            creationDate: resData.created_at || prev?.creationDate,
          } as ClientData));
        })
        .catch(err => {
          console.error('Fetch error:', err);
        });
    }
  }, [id, location.pathname]);

  // 头像上传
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

  // 字段变更
  const handleChange = (key: keyof ClientData, value: any) => {
    setData((c) => ({ ...c, [key]: value }));
  };

  // 标签添加
  const handleAddTag = () => {
    if (newTag && !data.tags.includes(newTag)) {
      setData((c) => ({ ...c, tags: [...c.tags, newTag] }));
      setNewTag('');
    }
  };

  // 标签删除
  const handleRemoveTag = (tag: string) => {
    setData((c) => ({ ...c, tags: c.tags.filter((t) => t !== tag) }));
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

  // 保存
  const handleSave = async () => {
    // 验证电话是否为空
    if (!data.phone || data.phone.trim() === '') {
      alert('Phone cannot be empty!');
      return;
    }

    // 验证必填字段
    if (!data.userType || data.userType.trim() === '') {
      alert('Supplier type cannot be empty!');
      return;
    }

    if (!data.name || data.name.trim() === '') {
      alert('Name cannot be empty!');
      return;
    }

    // 根据当前路径判断是 client 还是 supplier
    let apiUrl = '';
    let payload = {};
    
    if (location.pathname.startsWith('/edit-client') || location.pathname.startsWith('/add-client')) {
      // 检查电话是否已存在（新增时）
      if (!id) {
        try {
          const existingClients = await fetcher('/api/clients');
          const hasDuplicatePhone = existingClients.some((c: any) => 
            c.contact_number === data.phone
          );
          if (hasDuplicatePhone) {
            alert('The user accociated with this phone number already exists');
            return;
          }
        } catch (err) {
          console.error('check phone number duplicate failed:', err);
        }
      }
      
      apiUrl = 'http://localhost:8000/api/clients';
      payload = {
        user_type: data.userType,
        client_name: data.name,
        contact_number: data.phone,
        email: data.email,
        address_street: data.street,
        address_city: data.city,
        address_province: data.province,
        address_postalcode: data.zip,
        address_country: data.country,
        website: data.website,
        tags: data.tags,
      };
    } else if (location.pathname.startsWith('/edit-supplier') || location.pathname.startsWith('/add-supplier')) {
      // 检查电话是否已存在（新增时）
      if (!id) {
        try {
          const existingSuppliers = await fetcher('/api/supplier');
          const hasDuplicatePhone = existingSuppliers.some((s: any) => 
            s.contact_number === data.phone
          );
          if (hasDuplicatePhone) {
            alert('The user accociated with this phone number already exists');
            return;
          }
        } catch (err) {
          console.error('check phone number duplicate failed:', err);
        }
      }
      
      apiUrl = 'http://localhost:8000/api/supplier';
      payload = {
        supplier_type: data.userType === 'company' ? 'Company' : 'Person',
        name: data.name,
        contact_number: data.phone,
        email: data.email,
        address_street: data.street,
        address_city: data.city,
        address_province: data.province,
        address_postalcode: data.zip,
        address_country: data.country,
        website: data.website,
        tags: data.tags,
        payment_methods: [], // 添加后端期望的字段
      };
    }

    // 调试日志
    console.log('data.userType:', data.userType);
    console.log('data.name:', data.name);
    console.log('Final payload:', payload);

    const jsonData = JSON.stringify(payload, null, 2);
    console.log('save information:', jsonData);

    // 发送到后端
    try {
      const res = await fetch(`${apiUrl}${id ? `/${id}` : ''}`, {
        method: id ? 'PUT' : 'POST', // 编辑用 PUT，新增用 POST
        headers: { 'Content-Type': 'application/json' },
        body: jsonData,
      });
      if (!res.ok) {
        throw new Error('Failed to save');
      }
      console.log('send to backend successfully');
      // update snapshot to current saved data
      setOriginalEntity(JSON.parse(JSON.stringify(data)) as ClientData);
      
      // 保存成功后返回上一页
      navigate(-1);
    } catch (err) {
      console.error('send to backend failed:', err);
      alert('save failed, please try again');
    }
  };

  // 第一行：头像+右侧
  const stats = [
    { label: 'Total Transaction Value', value: 0 },
    { label: 'Pending Payment', value: 0 },
    { label: 'Completed Orders', value: 0 },
    { label: 'Pending Deliveries', value: 0 },
  ];

  return (
    <div className="w-full flex flex-col gap-6 bg-gray-50 rounded p-6 relative min-h-[700px]">
      {/* 第一行 */}
      <div className="flex flex-row gap-8 items-start">
        {/* 头像 */}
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
        {/* 右侧上下结构 */}
        <div className="flex-1 flex flex-col gap-4">
          {/* 上层：edit switch + 4个chip */}
          <div className="flex flex-row items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="font-semibold text-base">Edit</span>
              <Switch 
                isSelected={isEditable} 
                onValueChange={(val) => {
                  if (!val && id && originalEntity) {
                    // revert to original snapshot when turning off edit
                    setData(JSON.parse(JSON.stringify(originalEntity)) as ClientData);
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
          {/* 下层：radio group */}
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

      {/* 第二行：客户基本信息 6个横向排列 */}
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

      {/* 第三行：地址和tag */}
      <div className="flex flex-row gap-8">
        {/* 地址信息 */}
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
        {/* tag 区域 */}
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

      {/* 第四行：Tabs */}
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

      {/* 第五行：两个按钮 */}
      <div className="flex flex-row gap-4 justify-center mt-2">
        <Button color="primary" onPress={handleSave}>Save</Button>
        <Button color="default" onPress={() => {
          if (location.pathname.startsWith('/edit-client')) {
            navigate('/clients');
          } else if (location.pathname.startsWith('/edit-supplier')) {
            navigate('/suppliers');
          } else {
            navigate(-1);
          }
        }}>
          Cancel
        </Button>
      </div>

      {/* footer 最底部 - Entity Navigation */}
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
