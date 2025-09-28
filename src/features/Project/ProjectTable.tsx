import { useState, useMemo, useEffect } from 'react';
import {
  Table,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
  Pagination,
  Select,
  SelectItem,
  Input,
  Chip,
} from '@heroui/react';
import CalendarButton from '@/features/sharedComponents/CalendarButton';
import FiltersButton from '../sharedComponents/FiltersButton';
import AddEntityButton from '../sharedComponents/AddEntityButton';
import DeleteButton from '../sharedComponents/DeleteButton';
import ExportButton from '../sharedComponents/ExportButton';
import { parseDate } from "@internationalized/date";
import { getKeyValue, CircularProgress } from "@heroui/react";
import { mockProjectService } from '@/services/mockProjectDataService';
import { useNavigate } from 'react-router-dom';

const columns = [
  { key: 'projectName', label: 'Project' },
  { key: 'leader', label: 'Leader' },
  { key: 'priority', label: 'Priority' },
  { key: 'startDate', label: 'Start' },
  { key: 'dueDate', label: 'Due' },
  { key: 'budget', label: 'Budget' },
  { key: 'status', label: 'Status' },
];

const PAGE_SIZE_OPTIONS = [10, 15, 20];

// Statistics component
interface ProjectStatisticsProps {
  projects: any[];
}

function ProjectStatistics({ projects }: ProjectStatisticsProps) {
  const statistics = useMemo(() => {
    const activeProjects = projects.filter(p => p.status === 'Active').length;
    const totalSpend = projects
      .filter(p => p.status === 'Completed' || p.status === 'Active')
      .reduce((sum, p) => sum + (p.budget * 0.6), 0);
    const totalBudget = projects.reduce((sum, p) => sum + p.budget, 0);
    const burnRate = totalBudget > 0 ? ((totalSpend / totalBudget) * 100) : 0;
    const overdueProjects = projects.filter(p => {
      if (p.status === 'Overdue') return true;
      if (p.status === 'Active' || p.status === 'To Do') {
        const dueDate = new Date(p.dueDate);
        return dueDate < new Date();
      }
      return false;
    }).length;
    const runway = burnRate > 0 ? (totalBudget - totalSpend) / (totalSpend / 12) : 0;

    return {
      activeProjects,
      totalSpend,
      totalBudget,
      burnRate,
      overdueProjects,
      runway
    };
  }, [projects]);

  return (
    <div className="w-full mb-4 p-4 bg-white rounded-lg shadow-sm border">
      <div className="grid grid-cols-6 gap-8 items-center justify-center">
        <div className="text-center group cursor-pointer flex flex-col items-center">
          <div className="text-2xl font-bold text-default-800">{statistics.activeProjects}</div>
          <div className="text-sm font-medium text-default-600 mt-1">Active Project</div>
        </div>
        <div className="text-center group cursor-pointer flex flex-col items-center">
          <div className="text-2xl font-bold text-default-800">${statistics.totalSpend.toLocaleString()}</div>
          <div className="text-sm font-medium text-default-600 mt-1">Spend</div>
        </div>
        <div className="text-center group cursor-pointer flex flex-col items-center">
          <div className="text-2xl font-bold text-default-800">${statistics.totalBudget.toLocaleString()}</div>
          <div className="text-sm font-medium text-default-600 mt-1">Total budge</div>
        </div>
        <div className="text-center group cursor-pointer flex flex-col items-center">
          <div className="text-2xl font-bold text-success-600">{statistics.burnRate.toFixed(1)}%</div>
          <div className="text-sm font-medium text-default-600 mt-1">Burn rate</div>
        </div>
        <div className="text-center group cursor-pointer flex flex-col items-center">
          <div className="text-2xl font-bold text-default-800">{statistics.overdueProjects}</div>
          <div className="text-sm font-medium text-default-600 mt-1">Overdue</div>
        </div>
        <div className="text-center group cursor-pointer flex flex-col items-center">
          <div className="text-2xl font-bold text-success-600">
            {statistics.runway.toFixed(1)} <span className="text-sm font-normal text-default-600">months</span>
          </div>
          <div className="text-sm font-medium text-default-600 mt-1">Runway</div>
        </div>
      </div>
    </div>
  );
}

export default function ProjectTable() {
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterValue, setFilterValue] = useState('');
  const [tagFilter, setTagFilter] = useState('all');
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [page, setPage] = useState(1);
  const [selectedKeys, setSelectedKeys] = useState<Set<string> | 'all'>(new Set());
  const [selectedRange, setSelectedRange] = useState<any>(null);
  const [sortDescriptor, setSortDescriptor] = useState<{ column: string; direction: 'ascending' | 'descending' } | null>(null);
  const [deleting, setDeleting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    setLoading(true);
    
    const loadProjects = async () => {
      try {
        const data = await mockProjectService.getAllProjects();
        console.log('mock project data:', data);
        setProjects(data);
        setLoading(false);
      } catch (error) {
        console.error('load project data failed:', error);
        setProjects([]);
        setLoading(false);
      }
    };

    loadProjects();
  }, []);

  const availableTags = useMemo(() => Array.from(new Set(projects.map((p) => p.status))), [projects]);

  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      const matchesSearch =
        !filterValue ||
        p.projectName.toLowerCase().includes(filterValue.toLowerCase()) ||
        p.leader.toLowerCase().includes(filterValue.toLowerCase()) ||
        p.description.toLowerCase().includes(filterValue.toLowerCase());
      const matchesTag = tagFilter === 'all' || p.status === tagFilter;
      let matchesDate = true;
      if (selectedRange && selectedRange.start && selectedRange.end) {
        try {
          const projectDate = parseDate(p.startDate.slice(0, 10));
          const start = selectedRange.start;
          const end = selectedRange.end;
          matchesDate = (start.compare(projectDate) <= 0) && (end.compare(projectDate) >= 0);
        } catch {
          matchesDate = true;
        }
      }
      return matchesSearch && matchesTag && matchesDate;
    });
  }, [projects, filterValue, tagFilter, selectedRange]);

  const sortedProjects = useMemo(() => {
    if (!sortDescriptor) return filteredProjects;
    const { column, direction } = sortDescriptor;
    return [...filteredProjects].sort((a, b) => {
      const col = column as keyof typeof a;
      let first = a[col];
      let second = b[col];
      if (col === 'startDate' || col === 'dueDate') {
        const aDate = new Date(first as string);
        const bDate = new Date(second as string);
        if (aDate < bDate) return direction === 'descending' ? 1 : -1;
        if (aDate > bDate) return direction === 'descending' ? -1 : 1;
        return 0;
      }
      if (typeof first === 'string' && typeof second === 'string') {
        const aStr = first.toLowerCase();
        const bStr = second.toLowerCase();
        if (aStr < bStr) return direction === 'descending' ? 1 : -1;
        if (aStr > bStr) return direction === 'descending' ? -1 : 1;
        return 0;
      }
      if (typeof first === 'number' && typeof second === 'number') {
        if (first < second) return direction === 'descending' ? 1 : -1;
        if (first > second) return direction === 'descending' ? -1 : 1;
        return 0;
      }
      return 0;
    });
  }, [filteredProjects, sortDescriptor]);

  const pagedProjects = useMemo(() => {
    const start = (page - 1) * rowsPerPage;
    return sortedProjects.slice(start, start + rowsPerPage);
  }, [sortedProjects, page, rowsPerPage]);

  const pages = Math.ceil(filteredProjects.length / rowsPerPage) || 1;

  // handle delete selected projects
  const handleDeleteSelected = async () => {
    const selectedCount = selectedKeys === 'all' ? filteredProjects.length : selectedKeys.size;
    
    if (selectedCount === 0) {
      return;
    }

    const isConfirmed = window.confirm(
      selectedKeys === 'all' 
        ? 'Are you sure you want to delete all projects?' 
        : `Are you sure you want to delete ${selectedCount} selected project(s)?`
    );

    if (!isConfirmed) {
      return;
    }

    setDeleting(true);
    try {
      if (selectedKeys === 'all') {
        // delete all filtered projects
        for (const project of filteredProjects) {
          await mockProjectService.deleteProject(project.id);
        }
      } else {
        // delete selected projects
        for (const projectId of selectedKeys) {
          const project = projects.find(p => p.id.toString() === projectId);
          if (project) {
            await mockProjectService.deleteProject(project.id);
          }
        }
      }

      // refresh projects data
      const updatedData = await mockProjectService.getAllProjects();
      setProjects(updatedData);
      
      // Clear selection
      setSelectedKeys(new Set());
      
      // Reset to first page if current page is empty
      const remainingProjects = filteredProjects.length - selectedCount;
      if (page > 1 && Math.ceil(remainingProjects / rowsPerPage) < page) {
        setPage(1);
      }
    } catch (error) {
      console.error('Failed to delete projects:', error);
      alert('Failed to delete projects. Please try again.');
    } finally {
      setDeleting(false);
    }
  };

  const topContent = (
    <div className="flex flex-col gap-3">
      <div className="flex justify-between gap-3 items-end">
        <Input
          variant="bordered"
          isClearable
          className="w-full sm:max-w-[44%]"
          placeholder="Search by Project Name, Leader or Description"
          value={filterValue}
          onClear={() => setFilterValue('')}
          onValueChange={setFilterValue}
        />
        <div className="flex gap-3">
          <CalendarButton value={selectedRange} onChange={setSelectedRange} onClear={() => setSelectedRange(null)} />
          <AddEntityButton entityType="project" pageUrl="/project-details" />
          <DeleteButton 
            selectedKeys={selectedKeys}
            onDelete={handleDeleteSelected}
            loading={deleting}
          />
          <FiltersButton
            tagFilter={tagFilter}
            setTagFilter={setTagFilter}
            availableTags={availableTags}
          />
          <ExportButton selectedKeys={selectedKeys} data={filteredProjects} columns={columns} />
        </div>
      </div>
      <div className="flex justify-between items-center">
        <span className="text-default-400 text-small">
          Total {filteredProjects.length} projects
        </span>
        <Select
          variant="bordered"
          label="Rows per page"
          size="sm"
          className="max-w-[220px]"
          selectedKeys={[String(rowsPerPage)]}
          onChange={e => {
            const value = Number(e.target.value);
            if (value === rowsPerPage) {
              setRowsPerPage(10);
              setPage(1);
            } else {
              setRowsPerPage(value);
              setPage(1);
            }
          }}
        >
          {PAGE_SIZE_OPTIONS.map(size => (
            <SelectItem key={String(size)} textValue={String(size)}>{size}</SelectItem>
          ))}
        </Select>
      </div>
    </div>
  );

  const bottomContent = (
    <div className="py-2 px-2 flex justify-center items-center">
      <Pagination
        variant="bordered"
        color="primary"
        page={page}
        total={pages}
        onChange={setPage}
      />
    </div>
  );

  return (
    <div className="w-full h-full flex flex-col">
      {topContent}
      <ProjectStatistics projects={projects} />
      <Table
        isHeaderSticky
        aria-label="Projects Table"
        bottomContent={bottomContent}
        bottomContentPlacement="outside"
        classNames={{ wrapper: 'max-h-[calc(100vh-370px)] h-full' }}
        selectedKeys={selectedKeys}
        selectionMode="multiple"
        onSelectionChange={keys => {
          if (keys === 'all') {
            setSelectedKeys('all');
          } else {
            setSelectedKeys(new Set(keys as Iterable<string>));
          }
        }}
        sortDescriptor={sortDescriptor || undefined}
        onSortChange={desc => {
          if (!desc || !desc.column) {
            setSortDescriptor(null);
          } else if (
            sortDescriptor &&
            sortDescriptor.column === desc.column &&
            sortDescriptor.direction === desc.direction
          ) {
            if (desc.direction === 'descending') {
              setSortDescriptor({ column: desc.column as string, direction: 'ascending' });
            } else if (desc.direction === 'ascending') {
              setSortDescriptor(null);
            }
          } else {
            setSortDescriptor({ column: desc.column as string, direction: desc.direction });
          }
        }}
      >
        <TableHeader>
          {columns.map(col => (
            <TableColumn key={col.key} allowsSorting className="text-lg text-center" align="center">{col.label}</TableColumn>
          ))}
        </TableHeader>
        <TableBody
          items={loading ? [] : pagedProjects}
          emptyContent={loading ? (
            <div className="w-full h-[200px] flex items-center justify-center">
              <CircularProgress label="Loading..." />
            </div>
          ) : "No projects found."}
        >
          {(row: typeof projects[0]) => (
            <TableRow key={row.id} onClick={() => navigate('/project-details', { state: { existProject: row } })} style={{ cursor: 'pointer' }}>
              {(columnKey) => {
                let value = getKeyValue(row, columnKey);
                if (columnKey === 'startDate' || columnKey === 'dueDate') {
                  value = new Date(value as string).toLocaleDateString();
                }
                
                if (columnKey === 'budget' && value !== undefined && value !== null) {
                  const num = typeof value === 'number' ? value : parseFloat(String(value));
                  value = isNaN(num) ? '-' : `$${num.toLocaleString()}`;
                }
                
                // Special handling for priority column to show colored chip
                if (columnKey === 'priority' && value) {
                  const priorityColor = 
                    value === 'High' ? 'danger' :
                    value === 'Moderate' ? 'warning' :
                    value === 'Low' ? 'success' :
                    'default';
                  
                  return (
                    <TableCell className="text-center">
                      <Chip 
                        color={priorityColor} 
                        variant="flat" 
                        size="sm"
                        className="capitalize"
                      >
                        {value}
                      </Chip>
                    </TableCell>
                  );
                }
                
                // Special handling for status column to show colored chip
                if (columnKey === 'status' && value) {
                  const statusColor = 
                    value === 'Active' ? 'success' :
                    value === 'To Do' ? 'warning' :
                    value === 'Completed' ? 'primary' :
                    value === 'Overdue' ? 'danger' :
                    'default';
                  
                  return (
                    <TableCell className="text-center">
                      <Chip 
                        color={statusColor} 
                        variant="flat" 
                        size="sm"
                        className="capitalize"
                      >
                        {value}
                      </Chip>
                    </TableCell>
                  );
                }
                
                return <TableCell className="text-center">{value ?? '-'}</TableCell>;
              }}
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
