import { useState, useMemo, useCallback, memo } from 'react';
import { useNavigate } from 'react-router';
import { FileText, Clock, Search, Plus, LogOut, Droplet, Settings, Calendar, MoreVertical, ChevronDown, TestTube, Trash2 } from 'lucide-react';
import { useUser } from '../contexts/UserContext';
import { useCOC } from '../contexts/COCContext';
import { useSample } from '../contexts/SampleContext';
import { useTestResults } from '../contexts/TestResultsContext';
import { useTestTypes } from '../contexts/TestTypesContext';
import SettingsModal from '../components/SettingsModal';
import AddCOCModal from '../components/AddCOCModal';
import AnimatedButton from '../components/AnimatedButton';
import Breadcrumbs from '../components/Breadcrumbs';
import ConfirmDeleteModal from '../components/ConfirmDeleteModal';

interface COC {
  cocNumber: string;
  clientName: string;
  dateReceived: string;
  sampleCount: number;
  status: 'Completed' | 'In Progress' | 'Pending Review';
  samples: {
    id: string;
    type: string;
    assignedTests?: string[];
  }[];
  testsCompleted: number;
  totalTests: number;
}

const getStatusColor = (status: string) => {
  switch (status) {
    case 'Completed':
      return 'bg-green-100 text-green-700';
    case 'In Progress':
      return 'bg-yellow-100 text-yellow-700';
    case 'Pending Review':
      return 'bg-gray-100 text-gray-700';
    default:
      return 'bg-gray-100 text-gray-700';
  }
};

// Memoized COC Card Component
const COCCard = memo(({ 
  coc, 
  onNavigate, 
  onMenuClick,
  activeMenu,
  onMenuAction,
  expandedSamples,
  onToggleSamples,
  canDelete
}: { 
  coc: COC;
  onNavigate: (cocNumber: string) => void;
  onMenuClick: (cocNumber: string) => void;
  activeMenu: boolean;
  onMenuAction: (action: string, cocNumber: string) => void;
  expandedSamples: boolean;
  onToggleSamples: (cocNumber: string) => void;
  canDelete: boolean;
}) => {
  const testProgress = useMemo(
    () => Math.round((coc.testsCompleted / coc.totalTests) * 100),
    [coc.testsCompleted, coc.totalTests]
  );

  const displayedSamples = useMemo(
    () => expandedSamples ? coc.samples : coc.samples.slice(0, 4),
    [expandedSamples, coc.samples]
  );

  return (
    <div className="bg-[#C0D0DF] rounded-xl p-5 border-2 border-slate-300 hover:shadow-2xl hover:border-slate-400 transition shadow-lg relative">
      <div className="flex items-start justify-between mb-2">
        <div 
          className="flex items-center gap-2 cursor-pointer flex-1"
          onClick={() => onNavigate(coc.cocNumber)}
        >
          <FileText className="w-4 h-4 text-slate-900" />
          <h3 className="font-semibold text-gray-900 text-base">COC: {coc.cocNumber}</h3>
        </div>
        <div className="flex items-center gap-2">
          <span className={`px-2 py-1 rounded-full text-sm font-medium ${getStatusColor(coc.status)}`}>
            {coc.status}
          </span>
          <div className="relative">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onMenuClick(coc.cocNumber);
              }}
              className="p-1 hover:bg-slate-600 rounded transition"
            >
              <MoreVertical className="w-4 h-4 text-gray-800" />
            </button>
            
            {activeMenu && (
              <div className="absolute right-0 top-full mt-1 bg-slate-800 rounded-lg shadow-2xl border border-slate-600 py-2 min-w-[180px] z-50">
                {canDelete && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onMenuAction('delete', coc.cocNumber);
                    }}
                    className="w-full px-4 py-2 text-left text-base hover:bg-red-900/30 transition flex items-center gap-2 text-red-400"
                  >
                    <Trash2 className="w-4 h-4" />
                    Delete COC
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
      
      <p 
        className="text-gray-900 font-medium mb-2 text-base cursor-pointer"
        onClick={() => onNavigate(coc.cocNumber)}
      >
        {coc.clientName}
      </p>
      
      <div 
        className="grid grid-cols-3 gap-3 text-sm text-gray-800 mb-2 cursor-pointer"
        onClick={() => onNavigate(coc.cocNumber)}
      >
        <div className="flex items-center gap-1">
          <Clock className="w-3 h-3" />
          <span>{coc.dateReceived}</span>
        </div>
        <div className="flex items-center gap-1">
          <Droplet className="w-3 h-3" />
          <span>{coc.sampleCount} samples</span>
        </div>
        <div className="flex items-center gap-1">
          <TestTube className="w-3 h-3" />
          <span>{coc.testsCompleted}/{coc.totalTests} tests</span>
        </div>
      </div>

      {/* Test Progress Bar */}
      <div 
        className="mb-2 cursor-pointer"
        onClick={() => onNavigate(coc.cocNumber)}
      >
        <div className="flex items-center justify-between text-sm text-gray-800 mb-1">
          <span>Progress</span>
          <span className="font-medium">{testProgress}%</span>
        </div>
        <div className="w-full bg-slate-900/50 rounded-full h-1.5">
          <div
            className={`h-1.5 rounded-full transition-all ${
              testProgress === 100 ? 'bg-emerald-500' : 'bg-yellow-500'
            }`}
            style={{ width: `${testProgress}%` }}
          />
        </div>
      </div>

      {/* Sample Details */}
      <div>
        <p className="text-sm font-medium text-[#138BCC] mb-2">Samples:</p>
        <div className="flex flex-wrap gap-1.5">
          {displayedSamples.map((sample) => {
            // Determine darker background based on sample type with white text
            const sampleType = sample.type.toLowerCase();
            let bgColor = 'bg-slate-600'; // default
            if (sampleType.includes('drinking water')) {
              bgColor = 'bg-[#8B6F47]'; // darker tan/brown
            } else if (sampleType.includes('industrial') || sampleType.includes('effluent')) {
              bgColor = 'bg-[#4A7BA7]'; // darker blue
            } else if (sampleType.includes('process water')) {
              bgColor = 'bg-[#4A7F4A]'; // darker green
            } else if (sampleType.includes('wastewater')) {
              bgColor = 'bg-[#7B5B8F]'; // darker purple
            }

            return (
            <div
              key={sample.id}
              className={`px-2 py-1 ${bgColor} border border-slate-600 rounded-md text-sm`}
            >
              <span className="font-medium text-white">{sample.id}</span>
              <span className="text-white"> - {sample.type}</span>
            </div>
            );
          })}
        </div>
        {coc.samples.length > 4 && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleSamples(coc.cocNumber);
            }}
            className="text-sm text-[#138BCC] hover:opacity-80 font-medium mt-2"
          >
            {expandedSamples ? 'Show less' : `Show all (${coc.samples.length}) samples`}
          </button>
        )}
      </div>
    </div>
  );
});

COCCard.displayName = 'COCCard';

export default function COCListPage() {
  const navigate = useNavigate();
  const { user, logout, allUsers, addUser, deleteUser, updateUserRole } = useUser();
  const { cocs, addCOC, deleteCOC } = useCOC();
  const { addSample } = useSample();
  const { addTest, deleteTestsBySampleId } = useTestResults();
  const { testTypes } = useTestTypes();
  const [searchQuery, setSearchQuery] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [showAddCOCModal, setShowAddCOCModal] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);
  const [activeMenuCOC, setActiveMenuCOC] = useState<string | null>(null);
  const [expandedSamplesCOC, setExpandedSamplesCOC] = useState<string | null>(null);
  const [cocToDelete, setCOCToDelete] = useState<string | null>(null);

  // Memoize filtered COCs
  const filteredCOCs = useMemo(() => {
    return cocs.filter(coc => {
      const matchesSearch = coc.cocNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        coc.clientName.toLowerCase().includes(searchQuery.toLowerCase());
      
      const cocDate = new Date(coc.dateReceived);
      const matchesStartDate = !startDate || cocDate >= new Date(startDate);
      const matchesEndDate = !endDate || cocDate <= new Date(endDate);
      
      const matchesStatus = statusFilter === 'All' || coc.status === statusFilter;
      
      return matchesSearch && matchesStartDate && matchesEndDate && matchesStatus;
    });
  }, [cocs, searchQuery, startDate, endDate, statusFilter]);

  // Memoized callbacks
  const handleLogout = useCallback(() => {
    logout();
    navigate('/');
  }, [logout, navigate]);

  const handleAddCOC = useCallback((newCOC: COC) => {
    // Create COC details
    const cocDetails = {
      clientName: newCOC.clientName,
      dateReceived: newCOC.dateReceived,
      location: 'Not specified',
      status: newCOC.status,
      projectName: (newCOC as any).projectName || 'New Project',
      receivedBy: user?.name || 'Unknown',
      relinquishedBy: 'Not specified',
      receivedTime: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }),
      dateRequired: (newCOC as any).dateRequired || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      isRush: false,
      createdAt: new Date().toISOString()
    };
    
    // Add the COC first
    addCOC(newCOC, cocDetails);

    // Create samples and tests from the COC data
    newCOC.samples.forEach((sampleData: any, sampleIndex: number) => {
      const sampleLetter = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[sampleIndex % 26];
      
      // Delete any existing tests for this sample ID to avoid duplicates
      deleteTestsBySampleId(sampleData.id);
      
      // Create the sample
      const newSample = {
        id: sampleData.id,
        cocNumber: newCOC.cocNumber,
        type: sampleData.type,
        collectionTime: sampleData.collectionTime || '10:00 AM',
        status: 'Pending' as 'Pending',
        category: sampleData.category || 'Inlet' as 'Inlet' | 'Outlet',
        remainingVolume: 1000,
        sampleLetter
      };
      
      addSample(newSample);

      // Create tests for this sample based on assignedTests
      const assignedTests = sampleData.assignedTests || [];
      assignedTests.forEach((testCategory: string, testIndex: number) => {
        const testId = `T-${newCOC.cocNumber}-${sampleData.id}-${testCategory}`;

        // Find the test type configuration
        const testType = testTypes.find(tt => tt.category === testCategory);

        // Create test with empty parameter results - parameters can be added later
        const newTest = {
          id: testId,
          sampleId: sampleData.id,
          testName: testCategory,
          result: '',
          unit: '',
          limit: '',
          status: 'Warning' as 'Warning',
          category: testCategory as 'ICP' | 'IC' | 'Alkalinity' | 'TICTOC' | 'pH-Conductivity',
          hasSubtests: testType?.hasSubtests || false,
          parameterResults: [] // Start with 0 parameters - can be added via "Add Parameter" button
        };

        addTest(newTest);
      });
    });
    
    setShowAddCOCModal(false);
    // Navigate to the newly created COC
    navigate(`/coc/${newCOC.cocNumber}`);
  }, [navigate, addCOC, addSample, addTest, deleteTestsBySampleId, user, testTypes]);

  const handleNavigate = useCallback((cocNumber: string) => {
    navigate(`/coc/${cocNumber}`);
  }, [navigate]);

  const handleMenuClick = useCallback((cocNumber: string) => {
    setActiveMenuCOC(prev => prev === cocNumber ? null : cocNumber);
  }, []);

  const handleMenuAction = useCallback((action: string, cocNumber: string) => {
    if (action === 'view') {
      navigate(`/coc/${cocNumber}`);
    } else if (action === 'delete') {
      setCOCToDelete(cocNumber);
    } else {
      setActiveMenuCOC(null);
    }
  }, [navigate]);

  const handleToggleSamples = useCallback((cocNumber: string) => {
    setExpandedSamplesCOC(prev => prev === cocNumber ? null : cocNumber);
  }, []);

  const handleClearFilters = useCallback(() => {
    setStartDate('');
    setEndDate('');
  }, []);

  const handleDeleteCOC = useCallback(() => {
    if (cocToDelete) {
      deleteCOC(cocToDelete);
      setCOCToDelete(null);
    }
  }, [deleteCOC, cocToDelete]);

  return (
    <div className="min-h-screen bg-[#e1e4eb]">
      {/* Header */}
      <div className="bg-[#262835] border-b border-slate-600 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-yellow-500 p-3 rounded-lg">
                <Droplet className="w-6 h-6 text-slate-900" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white">Water Testing LIMS</h1>
                <p className="text-base text-gray-300">Chain of Custody Management</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {user && (
                <>
                  <div className="text-right">
                    <p className="text-base font-medium text-white">
                      {user.role === 'staff' ? 'Staff' : user.role === 'admin' ? 'Admin' : 'Super Admin'}
                    </p>
                    <p className="text-sm text-gray-300">{user.name}</p>
                  </div>
                  <button
                    onClick={() => setShowSettings(true)}
                    className="p-2 text-white hover:bg-slate-600 rounded-lg transition"
                    title="Settings"
                  >
                    <Settings className="w-5 h-5" />
                  </button>
                  <button
                    onClick={handleLogout}
                    className="p-2 text-white hover:bg-slate-600 rounded-lg transition"
                    title="Logout"
                  >
                    <LogOut className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-4 py-4">
        {/* Breadcrumbs */}
        <Breadcrumbs items={[]} />

        {/* Search and Filters */}
        <div className="mb-4">
          <div className="flex gap-4 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by COC Number or Client Name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-white border-2 border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-400 outline-none shadow-lg text-gray-900 placeholder-gray-600"
              />
            </div>
            
            {/* Status Dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowStatusDropdown(!showStatusDropdown)}
                className="px-4 py-3 bg-white border-2 border-slate-300 rounded-xl shadow-lg hover:shadow-xl transition flex items-center gap-2 min-w-[180px] justify-between"
              >
                <span className="text-gray-900 font-medium">{statusFilter === 'All' ? 'Status' : statusFilter}</span>
                <ChevronDown className="w-4 h-4 text-gray-400" />
              </button>
              
              {showStatusDropdown && (
                <div className="absolute top-full mt-2 right-0 bg-white rounded-xl shadow-2xl border-2 border-slate-300 py-2 min-w-[180px] z-50">
                  {['All', 'Completed', 'In Progress', 'Pending Review'].map((status) => (
                    <button
                      key={status}
                      onClick={() => {
                        setStatusFilter(status);
                        setShowStatusDropdown(false);
                      }}
                      className={`w-full px-4 py-2 text-left text-base hover:bg-slate-600 transition ${
                        statusFilter === status ? 'bg-slate-600 text-white font-medium' : 'text-gray-900'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
          
          {/* Date Filter */}
          <div className="flex items-center gap-4 bg-white rounded-xl p-4 shadow-lg border-2 border-slate-300">
            <div className="flex items-center gap-2 text-base text-gray-900">
              <Calendar className="w-4 h-4 text-slate-600" />
              <span className="font-medium">Filter by Date:</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <label className="text-base text-gray-800">From:</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="px-3 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-base text-slate-900"
                />
              </div>
              <div className="flex items-center gap-2">
                <label className="text-base text-gray-800">To:</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="px-3 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-base text-slate-900"
                />
              </div>
              {(startDate || endDate) && (
                <button
                  onClick={handleClearFilters}
                  className="text-base text-blue-600 hover:text-blue-700 font-medium"
                >
                  Clear Filters
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Recent COCs Section */}
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-3xl font-bold text-slate-900 drop-shadow-sm">Recent COCs ({filteredCOCs.length})</h2>
          <AnimatedButton
            onClick={() => setShowAddCOCModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-yellow-500 to-yellow-600 text-slate-900 rounded-lg hover:from-yellow-400 hover:to-yellow-500 transition shadow-lg font-bold"
          >
            <Plus className="w-4 h-4" />
            Add New COC
          </AnimatedButton>
        </div>

        {/* COC List */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredCOCs.map((coc) => (
            <COCCard
              key={coc.cocNumber}
              coc={coc}
              onNavigate={handleNavigate}
              onMenuClick={handleMenuClick}
              activeMenu={activeMenuCOC === coc.cocNumber}
              onMenuAction={handleMenuAction}
              expandedSamples={expandedSamplesCOC === coc.cocNumber}
              onToggleSamples={handleToggleSamples}
              canDelete={user?.role === 'admin' || user?.role === 'superadmin'}
            />
          ))}
        </div>
      </div>

      {/* Settings Modal */}
      <SettingsModal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        users={allUsers}
        onAddUser={addUser}
        onDeleteUser={deleteUser}
        onUpdateUserRole={updateUserRole}
        isSuperAdmin={user?.role === 'superadmin'}
      />

      {/* Add COC Modal */}
      {showAddCOCModal && (
        <AddCOCModal
          onClose={() => setShowAddCOCModal(false)}
          onAdd={handleAddCOC}
        />
      )}

      {/* Confirm Delete Modal */}
      {cocToDelete && (
        <ConfirmDeleteModal
          title="Delete COC"
          message="Are you sure you want to delete this COC? All associated samples and test results will also be deleted."
          itemName={cocToDelete}
          onConfirm={handleDeleteCOC}
          onCancel={() => setCOCToDelete(null)}
        />
      )}
    </div>
  );
}