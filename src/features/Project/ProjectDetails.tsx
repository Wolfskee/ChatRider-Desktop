import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Button,
  Switch,
  Table,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
  Card,
  CardBody,
  Chip,
  Input,
  Select,
  SelectItem,
  Tabs,
  Tab,
  Textarea,
} from '@heroui/react';
import { ArrowLeft, PrinterIcon, FileDown, Send, Plus, Trash2, X } from 'lucide-react';
import { mockProjectService } from '@/services/mockProjectDataService';

interface TeamMember {
  name: string;
  role: string;
}

interface BudgetItem {
  category: string;
  planned: number;
}

interface TimelineTask {
  title: string;
  assignee: string;
  start: string;
  due: string;
  status: 'Active' | 'To do' | 'Completed';
  note: string;
}

interface Material {
  description: string;
  sku: string;
  quantity: number;
  unitPrice: number;
  amount: number;
  note: string;
}

interface ProjectData {
  id?: number;
  projectName: string;
  clientName: string;
  startDate: string;
  dueDate: string;
  location: string;
  status: 'Active' | 'To do' | 'Completed';
  tags: string[];
  team: TeamMember[];
  budget: BudgetItem[];
  timeline: TimelineTask[];
  materials: Material[];
  description: string;
  documents: string[];
  orders: string[];
}


export default function ProjectDetails() {
  const location = useLocation();
  const navigate = useNavigate();
  const existProject = location.state?.existProject;
  const isNewProject = !existProject;
  
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  
  // Initialize project data
  const [projectData, setProjectData] = useState<ProjectData>({
    projectName: "",
    clientName: "",
    startDate: new Date().toISOString().split('T')[0],
    dueDate: "",
    location: "",
    status: "To do",
    tags: [],
    team: isNewProject ? [{ name: "", role: "" }] : [],
    budget: isNewProject ? [{ category: "", planned: 0 }] : [],
    timeline: isNewProject ? [{ title: "", assignee: "", start: "", due: "", status: "To do", note: "" }] : [],
    materials: isNewProject ? [{ description: "", sku: "", quantity: 1, unitPrice: 0, amount: 0, note: "" }] : [],
    description: "",
    documents: [],
    orders: []
  });

  const [isEditMode, setIsEditMode] = useState(isNewProject);
  const [currentProjectIndex, setCurrentProjectIndex] = useState(0);
  const [allProjects, setAllProjects] = useState<any[]>([]);
  const [newTag, setNewTag] = useState('');
  const [originalProjectData, setOriginalProjectData] = useState<ProjectData | null>(null);

  // Load all projects and initialize current project
  useEffect(() => {
    const loadAllProjects = async () => {
      try {
        const projects = await mockProjectService.getAllProjects();
        setAllProjects(projects);
        
        if (!isNewProject && existProject) {
          // Find current project index
          const currentIndex = projects.findIndex((p: any) => p.id === existProject.id);
          setCurrentProjectIndex(currentIndex >= 0 ? currentIndex : 0);
        }
      } catch (error) {
        console.error('Failed to load projects:', error);
      }
    };

    loadAllProjects();
  }, [isNewProject, existProject]);

  // Initialize project data based on whether it's new or existing
  useEffect(() => {
    if (isNewProject) {
      // For new project, use default values
      setProjectData({
        projectName: "",
        clientName: "",
        startDate: new Date().toISOString().split('T')[0],
        dueDate: "",
        location: "",
        status: "To do",
        tags: [],
        team: [{ name: "", role: "" }],
        budget: [{ category: "", planned: 0 }],
        timeline: [{ title: "", assignee: "", start: "", due: "", status: "To do", note: "" }],
        materials: [{ description: "", sku: "", quantity: 1, unitPrice: 0, amount: 0, note: "" }],
        description: "",
        documents: [],
        orders: []
      });
    } else if (existProject) {
      // For existing project, use passed data
      const loaded: ProjectData = {
        id: existProject.id,
        projectName: existProject.projectName || "",
        clientName: existProject.leader || "",
        startDate: existProject.startDate || "",
        dueDate: existProject.dueDate || "",
        location: "New York, NY",
        status: existProject.status || "To do",
        tags: ["High Priority", "Client Project"],
        team: [
          { name: existProject.leader || "Project Leader", role: "Project Manager" },
          { name: "John Doe", role: "Developer" },
          { name: "Jane Smith", role: "Designer" }
        ],
        budget: [
          { category: "Development", planned: existProject.budget * 0.4 },
          { category: "Design", planned: existProject.budget * 0.2 },
          { category: "Testing", planned: existProject.budget * 0.2 },
          { category: "Other", planned: existProject.budget * 0.2 }
        ],
        timeline: [
          { title: "Project Planning", assignee: existProject.leader || "Leader", start: existProject.startDate, due: existProject.startDate, status: "Completed", note: "Initial planning phase" },
          { title: "Development", assignee: "John Doe", start: existProject.startDate, due: existProject.dueDate, status: "Active", note: "Main development work" },
          { title: "Testing", assignee: "Jane Smith", start: existProject.dueDate, due: existProject.dueDate, status: "To do", note: "Quality assurance" }
        ],
        materials: [
          { description: "Laptop", sku: "LT-001", quantity: 2, unitPrice: 1500, amount: 3000, note: "Development machines" },
          { description: "Software License", sku: "SW-001", quantity: 1, unitPrice: 500, amount: 500, note: "Development tools" }
        ],
        description: existProject.description || "Project description will be added here.",
        documents: ["Project Charter.pdf", "Requirements.docx", "Design Specs.pdf"],
        orders: ["ORD-001", "ORD-002", "ORD-003"]
      };
      setProjectData(loaded);
      // keep a deep-cloned snapshot for reverting
      setOriginalProjectData(JSON.parse(JSON.stringify(loaded)) as ProjectData);
    }
  }, [isNewProject, existProject]);

  // Function to update project information
  const handleProjectInfoChange = (key: keyof ProjectData, value: any) => {
    setProjectData(prev => ({ ...prev, [key]: value }));
  };

  // Function to switch to next project
  const handleNextProject = () => {
    if (currentProjectIndex < allProjects.length - 1) {
      const nextIndex = currentProjectIndex + 1;
      const nextProject = allProjects[nextIndex];
      setCurrentProjectIndex(nextIndex);
      
      // Update project data with next project
      const nextData: ProjectData = {
        id: nextProject.id,
        projectName: nextProject.projectName || "",
        clientName: nextProject.leader || "",
        startDate: nextProject.startDate || "",
        dueDate: nextProject.dueDate || "",
        location: "New York, NY",
        status: nextProject.status || "To do",
        tags: ["High Priority", "Client Project"],
        team: [
          { name: nextProject.leader || "Project Leader", role: "Project Manager" },
          { name: "John Doe", role: "Developer" },
          { name: "Jane Smith", role: "Designer" }
        ],
        budget: [
          { category: "Development", planned: nextProject.budget * 0.4 },
          { category: "Design", planned: nextProject.budget * 0.2 },
          { category: "Testing", planned: nextProject.budget * 0.2 },
          { category: "Other", planned: nextProject.budget * 0.2 }
        ],
        timeline: [
          { title: "Project Planning", assignee: nextProject.leader || "Leader", start: nextProject.startDate, due: nextProject.startDate, status: "Completed", note: "Initial planning phase" },
          { title: "Development", assignee: "John Doe", start: nextProject.startDate, due: nextProject.dueDate, status: "Active", note: "Main development work" },
          { title: "Testing", assignee: "Jane Smith", start: nextProject.dueDate, due: nextProject.dueDate, status: "To do", note: "Quality assurance" }
        ],
        materials: [
          { description: "Laptop", sku: "LT-001", quantity: 2, unitPrice: 1500, amount: 3000, note: "Development machines" },
          { description: "Software License", sku: "SW-001", quantity: 1, unitPrice: 500, amount: 500, note: "Development tools" }
        ],
        description: nextProject.description || "Project description will be added here.",
        documents: ["Project Charter.pdf", "Requirements.docx", "Design Specs.pdf"],
        orders: ["ORD-001", "ORD-002", "ORD-003"]
      };
      setProjectData(nextData);
      setOriginalProjectData(JSON.parse(JSON.stringify(nextData)) as ProjectData);
    }
  };

  // Function to switch to previous project
  const handlePreviousProject = () => {
    if (currentProjectIndex > 0) {
      const prevIndex = currentProjectIndex - 1;
      const prevProject = allProjects[prevIndex];
      setCurrentProjectIndex(prevIndex);
      
      // Update project data with previous project
      const prevData: ProjectData = {
        id: prevProject.id,
        projectName: prevProject.projectName || "",
        clientName: prevProject.leader || "",
        startDate: prevProject.startDate || "",
        dueDate: prevProject.dueDate || "",
        location: "New York, NY",
        status: prevProject.status || "To do",
        tags: ["High Priority", "Client Project"],
        team: [
          { name: prevProject.leader || "Project Leader", role: "Project Manager" },
          { name: "John Doe", role: "Developer" },
          { name: "Jane Smith", role: "Designer" }
        ],
        budget: [
          { category: "Development", planned: prevProject.budget * 0.4 },
          { category: "Design", planned: prevProject.budget * 0.2 },
          { category: "Testing", planned: prevProject.budget * 0.2 },
          { category: "Other", planned: prevProject.budget * 0.2 }
        ],
        timeline: [
          { title: "Project Planning", assignee: prevProject.leader || "Leader", start: prevProject.startDate, due: prevProject.startDate, status: "Completed", note: "Initial planning phase" },
          { title: "Development", assignee: "John Doe", start: prevProject.startDate, due: prevProject.dueDate, status: "Active", note: "Main development work" },
          { title: "Testing", assignee: "Jane Smith", start: prevProject.dueDate, due: prevProject.dueDate, status: "To do", note: "Quality assurance" }
        ],
        materials: [
          { description: "Laptop", sku: "LT-001", quantity: 2, unitPrice: 1500, amount: 3000, note: "Development machines" },
          { description: "Software License", sku: "SW-001", quantity: 1, unitPrice: 500, amount: 500, note: "Development tools" }
        ],
        description: prevProject.description || "Project description will be added here.",
        documents: ["Project Charter.pdf", "Requirements.docx", "Design Specs.pdf"],
        orders: ["ORD-001", "ORD-002", "ORD-003"]
      };
      setProjectData(prevData);
      setOriginalProjectData(JSON.parse(JSON.stringify(prevData)) as ProjectData);
    }
  };

  // Add new tag
  const handleAddTag = () => {
    if (newTag.trim() && !projectData.tags.includes(newTag.trim())) {
      setProjectData(prev => ({
        ...prev,
        tags: [...prev.tags, newTag.trim()]
      }));
      setNewTag('');
    }
  };

  // Remove tag
  const handleRemoveTag = (tagToRemove: string) => {
    setProjectData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

  // Team management functions
  const handleAddTeamMember = () => {
    setProjectData(prev => ({
      ...prev,
      team: [...prev.team, { name: "", role: "" }]
    }));
  };

  const handleRemoveTeamMember = (index: number) => {
    if (projectData.team.length > 1) {
      setProjectData(prev => ({
        ...prev,
        team: prev.team.filter((_, i) => i !== index)
      }));
    }
  };

  const handleTeamMemberChange = (index: number, field: keyof TeamMember, value: string) => {
    setProjectData(prev => ({
      ...prev,
      team: prev.team.map((member, i) => 
        i === index ? { ...member, [field]: value } : member
      )
    }));
  };

  // Budget management functions
  const handleAddBudgetItem = () => {
    setProjectData(prev => ({
      ...prev,
      budget: [...prev.budget, { category: "", planned: 0 }]
    }));
  };

  const handleRemoveBudgetItem = (index: number) => {
    if (projectData.budget.length > 1) {
      setProjectData(prev => ({
        ...prev,
        budget: prev.budget.filter((_, i) => i !== index)
      }));
    }
  };

  const handleBudgetItemChange = (index: number, field: keyof BudgetItem, value: string | number) => {
    setProjectData(prev => ({
      ...prev,
      budget: prev.budget.map((item, i) => 
        i === index ? { ...item, [field]: value } : item
      )
    }));
  };

  // Timeline management functions
  const handleAddTimelineTask = () => {
    setProjectData(prev => ({
      ...prev,
      timeline: [...prev.timeline, { title: "", assignee: "", start: "", due: "", status: "To do", note: "" }]
    }));
  };

  const handleRemoveTimelineTask = (index: number) => {
    setProjectData(prev => ({
      ...prev,
      timeline: prev.timeline.filter((_, i) => i !== index)
    }));
  };

  const handleTimelineTaskChange = (index: number, field: keyof TimelineTask, value: string) => {
    setProjectData(prev => ({
      ...prev,
      timeline: prev.timeline.map((task, i) => 
        i === index ? { ...task, [field]: value } : task
      )
    }));
  };

  // Materials management functions
  const handleAddMaterial = () => {
    setProjectData(prev => ({
      ...prev,
      materials: [...prev.materials, { description: "", sku: "", quantity: 1, unitPrice: 0, amount: 0, note: "" }]
    }));
  };

  const handleRemoveMaterial = (index: number) => {
    setProjectData(prev => ({
      ...prev,
      materials: prev.materials.filter((_, i) => i !== index)
    }));
  };


  // Save project function
  const handleSaveProject = async () => {
    setSaving(true);
    setSaveMessage('');
    
    try {
      const projectToSave = {
        projectName: projectData.projectName,
        leader: projectData.clientName,
        priority: projectData.tags.includes("High Priority") ? "High" : "Moderate",
        startDate: projectData.startDate,
        dueDate: projectData.dueDate,
        budget: projectData.budget.reduce((sum, item) => sum + item.planned, 0),
        status: projectData.status,
        description: projectData.description,
        // Additional fields for detailed project data
        projectDetails: {
          location: projectData.location,
          tags: projectData.tags,
          team: projectData.team,
          budget: projectData.budget,
          timeline: projectData.timeline,
          materials: projectData.materials,
          documents: projectData.documents,
          orders: projectData.orders
        }
      };

      if (isNewProject) {
        // Create new project
        const savedProject = await mockProjectService.createProject(projectToSave);
        console.log('Project saved successfully:', savedProject);
        setSaveMessage('Project saved successfully!');
        
        // Show success message for 2 seconds then navigate back
        setTimeout(() => {
          navigate('/project');
        }, 2000);
      } else {
        // Update existing project
        if (existProject && existProject.id) {
          const updatedProject = await mockProjectService.updateProject(existProject.id, projectToSave);
          console.log('Project updated successfully:', updatedProject);
          setSaveMessage('Project updated successfully!');
          // update snapshot to saved state
          const savedSnapshot: ProjectData = JSON.parse(JSON.stringify({
            id: existProject.id,
            projectName: projectToSave.projectName,
            clientName: projectToSave.leader,
            startDate: projectToSave.startDate,
            dueDate: projectToSave.dueDate,
            location: projectData.location,
            status: projectToSave.status,
            tags: projectData.tags,
            team: projectData.team,
            budget: projectData.budget,
            timeline: projectData.timeline,
            materials: projectData.materials,
            description: projectToSave.description,
            documents: projectData.documents,
            orders: projectData.orders,
          })) as ProjectData;
          setOriginalProjectData(savedSnapshot);
          
          // Show success message for 2 seconds
          setTimeout(() => {
            setSaveMessage('');
          }, 2000);
        } else {
          setSaveMessage('Project not found. Cannot update.');
        }
      }
    } catch (error) {
      console.error('Failed to save project:', error);
      setSaveMessage('Failed to save project. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handlePrintFile = () => {
    console.log('Print project');
  };

  const handleExportPDF = () => {
    console.log('Export project PDF');
  };

  const handleSendReport = () => {
    console.log('Send project report');
  };

  return (
    <div className="p-6 space-y-6">
      {/* First Row: Back + Project Name + Edit Switcher + Action Buttons */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button
            variant="light"
            startContent={<ArrowLeft size={16} />}
            className="text-gray-600"
            onPress={() => navigate('/project')}
          >
            Back
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {isNewProject ? `Create Project` : `${projectData.projectName}`}
            </h1>
            <Chip 
              color={
                projectData.status === 'Completed' ? 'success' : 
                projectData.status === 'Active' ? 'primary' : 
                projectData.status === 'To do' ? 'warning' : 
                'default'
              } 
              variant="flat" 
              size="sm" 
              className="mt-1"
            >
              {projectData.status}
            </Chip>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-600">Edit</span>
            <Switch
              isSelected={isEditMode}
              onValueChange={(val) => {
                // Turning edit off should revert unsaved changes for existing projects
                if (!val && !isNewProject && originalProjectData) {
                  setProjectData(JSON.parse(JSON.stringify(originalProjectData)) as ProjectData);
                }
                setIsEditMode(val);
              }}
              color="primary"
            />
          </div>
          <Button 
            color="primary" 
            variant="solid"
            startContent={<PrinterIcon size={16} />}
            onPress={handlePrintFile}
          >
            Print File
          </Button>
          <Button 
            color="default" 
            variant="bordered"
            startContent={<FileDown size={16} />}
            onPress={handleExportPDF}
          >
            Export PDF
          </Button>
          <Button 
            color="secondary" 
            variant="solid"
            startContent={<Send size={16} />}
            onPress={handleSendReport}
          >
            Send Report
          </Button>
          {(isNewProject || isEditMode) && (
            <Button 
              color="success" 
              variant="solid"
              onPress={handleSaveProject}
              isLoading={saving}
              disabled={saving}
            >
              {saving ? 'Saving...' : (isNewProject ? 'Save Project' : 'Save Changes')}
            </Button>
          )}
        </div>
      </div>

      {/* Save Message */}
      {saveMessage && (
        <div className={`p-4 rounded-lg ${
          saveMessage.includes('successfully') 
            ? 'bg-green-100 text-green-800 border border-green-200' 
            : 'bg-red-100 text-red-800 border border-red-200'
        }`}>
          <div className="flex items-center gap-2">
            {saveMessage.includes('successfully') ? (
              <div className="w-4 h-4 bg-green-500 rounded-full flex items-center justify-center">
                <span className="text-white text-xs">✓</span>
              </div>
            ) : (
              <div className="w-4 h-4 bg-red-500 rounded-full flex items-center justify-center">
                <span className="text-white text-xs">✗</span>
              </div>
            )}
            <span className="font-medium">{saveMessage}</span>
          </div>
        </div>
      )}

      {/* Second Row: Project Information */}
      <Card>
        <CardBody>
          <h3 className="text-lg font-semibold mb-4">Information</h3>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column - Basic Info */}
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Client Name:</span>
                {isEditMode ? (
                  <Input
                    size="sm"
                    value={projectData.clientName}
                    onValueChange={(value) => handleProjectInfoChange('clientName', value)}
                    className="max-w-[200px]"
                  />
                ) : (
                  <span className="font-medium">{projectData.clientName}</span>
                )}
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Start:</span>
                {isEditMode ? (
                  <Input
                    type="date"
                    size="sm"
                    value={projectData.startDate}
                    onValueChange={(value) => handleProjectInfoChange('startDate', value)}
                    className="max-w-[200px]"
                  />
                ) : (
                  <span className="font-medium">{projectData.startDate}</span>
                )}
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Due:</span>
                {isEditMode ? (
                  <Input
                    type="date"
                    size="sm"
                    value={projectData.dueDate}
                    onValueChange={(value) => handleProjectInfoChange('dueDate', value)}
                    className="max-w-[200px]"
                  />
                ) : (
                  <span className="font-medium">{projectData.dueDate}</span>
                )}
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Location:</span>
                {isEditMode ? (
                  <Input
                    size="sm"
                    value={projectData.location}
                    onValueChange={(value) => handleProjectInfoChange('location', value)}
                    className="max-w-[200px]"
                  />
                ) : (
                  <span className="font-medium">{projectData.location}</span>
                )}
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Status:</span>
                {isEditMode ? (
                  <Select
                    size="sm"
                    selectedKeys={[projectData.status]}
                    onSelectionChange={(keys: any) => {
                      const selectedKey = Array.from(keys)[0] as string;
                      if (selectedKey) {
                        handleProjectInfoChange('status', selectedKey);
                      }
                    }}
                    className="max-w-[200px]"
                  >
                    <SelectItem key="Active" textValue="Active">Active</SelectItem>
                    <SelectItem key="To do" textValue="To do">To do</SelectItem>
                    <SelectItem key="Completed" textValue="Completed">Completed</SelectItem>
                  </Select>
                ) : (
                  <Chip 
                    color={
                      projectData.status === 'Completed' ? 'success' : 
                      projectData.status === 'Active' ? 'primary' : 
                      projectData.status === 'To do' ? 'warning' : 
                      'default'
                    } 
                    variant="flat" 
                    size="sm"
                  >
                    {projectData.status}
                  </Chip>
                )}
              </div>
              <div className="flex justify-between items-start">
                <span className="text-gray-600">Tags:</span>
                <div className="flex gap-1 flex-wrap max-w-[200px]">
                  {projectData.tags.map((tag, index) => (
                    <Chip key={index} size="sm" variant="flat" color="primary">
                      {tag}
                      {isEditMode && (
                        <button
                          onClick={() => handleRemoveTag(tag)}
                          className="ml-1 text-gray-500 hover:text-red-500"
                        >
                          <X size={12} />
                        </button>
                      )}
                    </Chip>
                  ))}
                  {isEditMode && (
                    <div className="flex gap-1">
                      <Input
                        size="sm"
                        placeholder="Add tag"
                        value={newTag}
                        onValueChange={setNewTag}
                        className="w-20"
                        onKeyPress={(e) => e.key === 'Enter' && handleAddTag()}
                      />
                      <Button size="sm" onPress={handleAddTag} isIconOnly>
                        <Plus size={12} />
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Middle Column - Owner & Team */}
            <div className="space-y-3">
              <h4 className="text-md font-semibold text-gray-700">Owner & Team</h4>
              <Table aria-label="Team members table">
                <TableHeader>
                  <TableColumn>Name</TableColumn>
                  <TableColumn>Role</TableColumn>
                  <TableColumn>{isEditMode ? 'Actions' : ''}</TableColumn>
                </TableHeader>
                <TableBody>
                  {projectData.team.map((member, index) => (
                    <TableRow key={index}>
                      <TableCell>
                        {isEditMode ? (
                          <Input
                            size="sm"
                            value={member.name}
                            onValueChange={(value) => handleTeamMemberChange(index, 'name', value)}
                            placeholder="Name"
                          />
                        ) : (
                          member.name
                        )}
                      </TableCell>
                      <TableCell>
                        {isEditMode ? (
                          <Input
                            size="sm"
                            value={member.role}
                            onValueChange={(value) => handleTeamMemberChange(index, 'role', value)}
                            placeholder="Role"
                          />
                        ) : (
                          member.role
                        )}
                      </TableCell>
                      <TableCell>
                        {isEditMode && projectData.team.length > 1 && (
                          <Button
                            isIconOnly
                            color="danger"
                            variant="light"
                            size="sm"
                            onPress={() => handleRemoveTeamMember(index)}
                            aria-label="Delete team member"
                          >
                            <Trash2 size={16} />
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {isEditMode && (
                <Button
                  color="primary"
                  variant="bordered"
                  size="sm"
                  startContent={<Plus size={16} />}
                  onPress={handleAddTeamMember}
                >
                  Add Team Member
                </Button>
              )}
            </div>

            {/* Right Column - Budget */}
            <div className="space-y-3">
              <h4 className="text-md font-semibold text-gray-700">Budget</h4>
              <Table aria-label="Budget table">
                <TableHeader>
                  <TableColumn>Category</TableColumn>
                  <TableColumn>Planned</TableColumn>
                  <TableColumn>{isEditMode ? 'Actions' : ''}</TableColumn>
                </TableHeader>
                <TableBody>
                  {projectData.budget.map((item, index) => (
                    <TableRow key={index}>
                      <TableCell>
                        {isEditMode ? (
                          <Input
                            size="sm"
                            value={item.category}
                            onValueChange={(value) => handleBudgetItemChange(index, 'category', value)}
                            placeholder="Category"
                          />
                        ) : (
                          item.category
                        )}
                      </TableCell>
                      <TableCell>
                        {isEditMode ? (
                          <Input
                            type="number"
                            size="sm"
                            value={item.planned.toString()}
                            onValueChange={(value) => handleBudgetItemChange(index, 'planned', parseFloat(value) || 0)}
                            startContent="$"
                            min="0"
                            step="0.01"
                          />
                        ) : (
                          `$${item.planned.toLocaleString()}`
                        )}
                      </TableCell>
                      <TableCell>
                        {isEditMode && projectData.budget.length > 1 && (
                          <Button
                            isIconOnly
                            color="danger"
                            variant="light"
                            size="sm"
                            onPress={() => handleRemoveBudgetItem(index)}
                            aria-label="Delete budget item"
                          >
                            <Trash2 size={16} />
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {isEditMode && (
                <Button
                  color="primary"
                  variant="bordered"
                  size="sm"
                  startContent={<Plus size={16} />}
                  onPress={handleAddBudgetItem}
                >
                  Add Budget Item
                </Button>
              )}
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Third Row: Timeline */}
      <Card>
        <CardBody>
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">Timeline</h3>
            {isEditMode && (
              <Button
                color="primary"
                variant="bordered"
                size="sm"
                startContent={<Plus size={16} />}
                onPress={handleAddTimelineTask}
              >
                Add Task
              </Button>
            )}
          </div>
          <Table aria-label="Timeline table">
            <TableHeader>
              <TableColumn>Title</TableColumn>
              <TableColumn>Assignee</TableColumn>
              <TableColumn>Start</TableColumn>
              <TableColumn>Due</TableColumn>
              <TableColumn>Status</TableColumn>
              <TableColumn>Note</TableColumn>
              <TableColumn>{isEditMode ? 'Actions' : ''}</TableColumn>
            </TableHeader>
            <TableBody>
              {projectData.timeline.map((task, index) => (
                <TableRow key={index}>
                  <TableCell>
                    {isEditMode ? (
                      <Input
                        size="sm"
                        value={task.title}
                        onValueChange={(value) => handleTimelineTaskChange(index, 'title', value)}
                        placeholder="Task title"
                      />
                    ) : (
                      task.title
                    )}
                  </TableCell>
                  <TableCell>
                    {isEditMode ? (
                      <Input
                        size="sm"
                        value={task.assignee}
                        onValueChange={(value) => handleTimelineTaskChange(index, 'assignee', value)}
                        placeholder="Assignee"
                      />
                    ) : (
                      task.assignee
                    )}
                  </TableCell>
                  <TableCell>
                    {isEditMode ? (
                      <Input
                        type="date"
                        size="sm"
                        value={task.start}
                        onValueChange={(value) => handleTimelineTaskChange(index, 'start', value)}
                      />
                    ) : (
                      task.start
                    )}
                  </TableCell>
                  <TableCell>
                    {isEditMode ? (
                      <Input
                        type="date"
                        size="sm"
                        value={task.due}
                        onValueChange={(value) => handleTimelineTaskChange(index, 'due', value)}
                      />
                    ) : (
                      task.due
                    )}
                  </TableCell>
                  <TableCell>
                    {isEditMode ? (
                      <Select
                        size="sm"
                        selectedKeys={[task.status]}
                        onSelectionChange={(keys: any) => {
                          const selectedKey = Array.from(keys)[0] as string;
                          if (selectedKey) {
                            handleTimelineTaskChange(index, 'status', selectedKey);
                          }
                        }}
                      >
                        <SelectItem key="Active" textValue="Active">Active</SelectItem>
                        <SelectItem key="To do" textValue="To do">To do</SelectItem>
                        <SelectItem key="Completed" textValue="Completed">Completed</SelectItem>
                      </Select>
                    ) : (
                      <Chip 
                        color={
                          task.status === 'Completed' ? 'success' : 
                          task.status === 'Active' ? 'primary' : 
                          task.status === 'To do' ? 'warning' : 
                          'default'
                        } 
                        variant="flat" 
                        size="sm"
                      >
                        {task.status}
                      </Chip>
                    )}
                  </TableCell>
                  <TableCell>
                    {isEditMode ? (
                      <Input
                        size="sm"
                        value={task.note}
                        onValueChange={(value) => handleTimelineTaskChange(index, 'note', value)}
                        placeholder="Note"
                      />
                    ) : (
                      task.note
                    )}
                  </TableCell>
                  <TableCell>
                    {isEditMode && (
                      <Button
                        isIconOnly
                        color="danger"
                        variant="light"
                        size="sm"
                        onPress={() => handleRemoveTimelineTask(index)}
                        aria-label="Delete task"
                      >
                        <Trash2 size={16} />
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardBody>
      </Card>

      {/* Fourth Row: Materials */}
      <Card>
        <CardBody>
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">Materials</h3>
            {isEditMode && (
              <Button
                color="primary"
                variant="bordered"
                size="sm"
                startContent={<Plus size={16} />}
                onPress={handleAddMaterial}
              >
                Add Material
              </Button>
            )}
          </div>
          <Table aria-label="Materials table">
            <TableHeader>
              <TableColumn>Description</TableColumn>
              <TableColumn>SKU</TableColumn>
              <TableColumn>Quantity</TableColumn>
              <TableColumn>Unit Price</TableColumn>
              <TableColumn>Amount</TableColumn>
              <TableColumn>Note</TableColumn>
              <TableColumn>{isEditMode ? 'Actions' : ''}</TableColumn>
            </TableHeader>
            <TableBody>
              {projectData.materials.map((material, index) => (
                <TableRow key={index}>
                  <TableCell>
                    <span className="font-medium">{material.description}</span>
                  </TableCell>
                  <TableCell>
                    <span className="text-gray-600">{material.sku}</span>
                  </TableCell>
                  <TableCell>
                    <span className="text-center">{material.quantity}</span>
                  </TableCell>
                  <TableCell>
                    <span className="font-medium">${material.unitPrice.toFixed(2)}</span>
                  </TableCell>
                  <TableCell>
                    <span className="font-medium">${material.amount.toFixed(2)}</span>
                  </TableCell>
                  <TableCell>
                    <span className="text-gray-600">{material.note}</span>
                  </TableCell>
                  <TableCell>
                    {isEditMode && (
                      <Button
                        isIconOnly
                        color="danger"
                        variant="light"
                        size="sm"
                        onPress={() => handleRemoveMaterial(index)}
                        aria-label="Delete material"
                      >
                        <Trash2 size={16} />
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardBody>
      </Card>

      {/* Fifth Row: Tabs */}
      <Card>
        <CardBody>
          <Tabs aria-label="Project details tabs" color="primary" variant="underlined">
            <Tab key="description" title="Description">
              <div className="p-4">
                <Textarea
                  label="Project Description"
                  placeholder="Enter project description..."
                  value={projectData.description}
                  onValueChange={(value) => handleProjectInfoChange('description', value)}
                  isReadOnly={!isEditMode}
                  minRows={4}
                />
              </div>
            </Tab>
            <Tab key="documents" title="Documents">
              <div className="p-4">
                <h4 className="text-md font-semibold mb-3">Project Documents</h4>
                <div className="space-y-2">
                  {projectData.documents.map((doc, index) => (
                    <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                      <span className="text-sm">{doc}</span>
                      <Button size="sm" variant="light" color="primary">
                        Download
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            </Tab>
            <Tab key="orders" title="Orders">
              <div className="p-4">
                <h4 className="text-md font-semibold mb-3">Related Orders</h4>
                <div className="space-y-2">
                  {projectData.orders.map((order, index) => (
                    <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                      <span className="text-sm font-medium">{order}</span>
                      <Button size="sm" variant="light" color="primary">
                        View
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            </Tab>
          </Tabs>
        </CardBody>
      </Card>

      {/* Sixth Row: Project Navigation */}
      {!isNewProject && allProjects.length > 0 && (
        <div className="flex items-center justify-center space-x-4">
          <Button 
            color="default" 
            variant="bordered"
            disabled={currentProjectIndex === 0}
            onPress={handlePreviousProject}
          >
            Previous Project
          </Button>
          
          <span className="text-gray-600">
            Project {currentProjectIndex + 1} of {allProjects.length}
          </span>
          
          <Button 
            color="default" 
            variant="bordered"
            disabled={currentProjectIndex === allProjects.length - 1}
            onPress={handleNextProject}
          >
            Next Project
          </Button>
        </div>
      )}
    </div>
  );
}
