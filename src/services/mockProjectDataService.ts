import mockProjectData from '@/data/mockProjectData.json';

// Simulate API delay
const simulateApiDelay = (ms: number = 500) =>
  new Promise(resolve => setTimeout(resolve, ms));

// Get projects from localStorage or use default mock data
const getProjectsFromStorage = () => {
  try {
    const stored = localStorage.getItem('mockProjects');
    return stored ? JSON.parse(stored) : mockProjectData;
  } catch (error) {
    console.error('Error reading from localStorage:', error);
    return mockProjectData;
  }
};

// Save projects to localStorage
const saveProjectsToStorage = (projects: any[]) => {
  try {
    localStorage.setItem('mockProjects', JSON.stringify(projects));
    return true;
  } catch (error) {
    console.error('Error saving to localStorage:', error);
    return false;
  }
};

export const mockProjectService = {
  // Get all projects
  async getAllProjects() {
    await simulateApiDelay();
    return getProjectsFromStorage();
  },

  // Get project by ID
  async getProjectById(id: number) {
    await simulateApiDelay();
    const projects = getProjectsFromStorage();
    return projects.find((project: any) => project.id === id);
  },

  // Create new project
  async createProject(projectData: any) {
    await simulateApiDelay();
    const projects = getProjectsFromStorage();
    const newProject = {
      id: projects.length > 0 ? Math.max(...projects.map((p: any) => p.id)) + 1 : 1,
      ...projectData,
      startDate: projectData.startDate || new Date().toISOString().split('T')[0]
    };
    
    projects.push(newProject);
    
    const saved = saveProjectsToStorage(projects);
    if (!saved) {
      throw new Error('Failed to save project to storage');
    }
    
    console.log('Project created and saved:', newProject);
    return newProject;
  },

  // Update project
  async updateProject(id: number, projectData: any) {
    await simulateApiDelay();
    const projects = getProjectsFromStorage();
    const projectIndex = projects.findIndex((project: any) => project.id === id);
    
    if (projectIndex === -1) {
      throw new Error('Project not found');
    }
    
    const updatedProject = { ...projects[projectIndex], ...projectData };
    projects[projectIndex] = updatedProject;
    
    const saved = saveProjectsToStorage(projects);
    if (!saved) {
      throw new Error('Failed to update project in storage');
    }
    
    console.log('Project updated and saved:', updatedProject);
    return updatedProject;
  },

  // Delete project
  async deleteProject(id: number) {
    await simulateApiDelay();
    const projects = getProjectsFromStorage();
    const projectIndex = projects.findIndex((project: any) => project.id === id);
    
    if (projectIndex === -1) {
      throw new Error('Project not found');
    }
    
    projects.splice(projectIndex, 1);
    
    const saved = saveProjectsToStorage(projects);
    if (!saved) {
      throw new Error('Failed to delete project from storage');
    }
    
    console.log('Project deleted:', id);
    return { success: true };
  }
};

export default mockProjectService;
