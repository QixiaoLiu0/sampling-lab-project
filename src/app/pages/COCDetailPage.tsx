import { useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router';
import { ArrowLeft, FileText, Calendar, User, MapPin, Droplet, LogOut, Settings, Download, Plus, Edit2, Check, X, MoreVertical, Trash2 } from 'lucide-react';
import { mockTestResults } from '../data/mockData';
import { useUser } from '../contexts/UserContext';
import { useCOC } from '../contexts/COCContext';
import { useSample } from '../contexts/SampleContext';
import SettingsModal from '../components/SettingsModal';
import AddSampleModal from '../components/AddSampleModal';
import { BottleIcon } from '../components/BottleIcon';
import * as XLSX from 'xlsx';
import Breadcrumbs from '../components/Breadcrumbs';

const mockCOCDetails = {
  'COC-2024-001': {
    clientName: 'City Water Department',
    dateReceived: '2024-01-15',
    location: 'Downtown Treatment Plant',
    status: 'Completed',
    projectName: 'Water Quality Assessment 2024',
    receivedBy: 'Sarah Johnson',
    relinquishedBy: 'Mike Chen',
    receivedTime: '09:30 AM',
    dateRequired: '2024-01-22',
    isRush: false,
    createdAt: '2024-01-15 09:30:00'
  },
  'COC-2024-002': {
    clientName: 'ABC Manufacturing',
    dateReceived: '2024-01-18',
    location: 'Industrial District',
    status: 'In Progress',
    projectName: 'Industrial Wastewater Monitoring',
    receivedBy: 'John Smith',
    relinquishedBy: 'Emily Davis',
    receivedTime: '02:15 PM',
    dateRequired: '2024-01-25',
    isRush: true,
    dateForRush: '2024-01-20',
    createdAt: '2024-01-18 14:15:00'
  },
  'COC-2024-003': {
    clientName: 'Green Valley Community',
    dateReceived: '2024-01-20',
    location: 'Residential Area',
    status: 'Completed',
    projectName: 'Community Water Safety Check',
    receivedBy: 'Sarah Johnson',
    relinquishedBy: 'Robert Lee',
    receivedTime: '10:00 AM',
    dateRequired: '2024-01-27',
    isRush: false,
    createdAt: '2024-01-20 10:00:00'
  },
  'COC-2024-004': {
    clientName: 'River Basin Authority',
    dateReceived: '2024-01-22',
    location: 'Basin Monitoring Site',
    status: 'In Progress',
    projectName: 'Environmental Impact Study',
    receivedBy: 'John Smith',
    relinquishedBy: 'Amanda White',
    receivedTime: '11:45 AM',
    dateRequired: '2024-01-29',
    isRush: false,
    createdAt: '2024-01-22 11:45:00'
  }
};

export default function COCDetailPage() {
  const { cocNumber } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout, allUsers, addUser, deleteUser, updateUserRole } = useUser();
  const { getCOCDetails, cocs, updateCOCDetails, updateCOC } = useCOC();
  const { getSamplesByCOC, addSample, updateSampleVolume, deleteSample } = useSample();
  const [showSettings, setShowSettings] = useState(false);
  const [showAddSampleModal, setShowAddSampleModal] = useState(false);
  const [activeSampleMenu, setActiveSampleMenu] = useState<string | null>(null);
  const [isEditingCOC, setIsEditingCOC] = useState(false);
  const [editedCOCData, setEditedCOCData] = useState<any>(null);

  const cocInfo = cocNumber ? getCOCDetails(cocNumber) : null;
  const samples = cocNumber ? getSamplesByCOC(cocNumber) : [];

  // Group samples by category
  const inletSamples = samples.filter(s => s.category === 'Inlet');
  const outletSamples = samples.filter(s => s.category === 'Outlet');

  // Get COC data from state if available (for newly created COCs)
  const stateData = location.state?.cocData;
  
  // If COC doesn't exist in mockCOCDetails, create default data or use state data
  const cocData = cocInfo || (stateData ? {
    clientName: stateData.clientName,
    dateReceived: stateData.dateReceived,
    location: 'Not specified',
    status: stateData.status || 'Pending',
    projectName: 'New Project',
    receivedBy: user?.name || 'Unknown',
    relinquishedBy: 'Not specified',
    receivedTime: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }),
    dateRequired: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    isRush: false,
    createdAt: new Date().toISOString()
  } : {
    clientName: 'New Client',
    dateReceived: new Date().toISOString().split('T')[0],
    location: 'Not specified',
    status: 'Pending',
    projectName: 'New Project',
    receivedBy: user?.name || 'Unknown',
    relinquishedBy: 'Not specified',
    receivedTime: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }),
    dateRequired: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    isRush: false,
    createdAt: new Date().toISOString()
  });

  if (!cocNumber) {
    return (
      <div className="min-h-screen bg-[#e1e4eb] flex items-center justify-center">
        <div className="text-center bg-[#262835] rounded-2xl p-4 shadow-2xl border-4 border-slate-600">
          <p className="text-gray-900 text-lg mb-4">COC not found</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="text-yellow-400 hover:text-yellow-300 font-medium"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Completed':
        return 'bg-green-100 text-green-700';
      case 'Testing':
        return 'bg-yellow-100 text-yellow-700';
      case 'Pending':
        return 'bg-gray-100 text-gray-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  // Get sample card color - uniform blue for all samples
  const getSampleTypeColor = (sampleType: string) => {
    return {
      bg: 'bg-[#5B8DB8]',
      border: 'border-[#4A7BA7]',
      hover: 'hover:border-[#3A6B8F]',
      text: 'text-white',
      icon: 'bg-[#446A8C]'
    };
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleAddSample = (newSample: any) => {
    addSample(newSample);
    setShowAddSampleModal(false);
  };

  const handleVolumeChange = (sampleId: string, newVolume: number) => {
    updateSampleVolume(sampleId, newVolume);
  };

  const handleDeleteSample = (sampleId: string) => {
    deleteSample(sampleId);
    setActiveSampleMenu(null);
  };

  const handleEditCOC = () => {
    setEditedCOCData({ ...cocData });
    setIsEditingCOC(true);
  };

  const handleSaveCOC = () => {
    if (cocNumber && editedCOCData) {
      // Update COC details
      updateCOCDetails(cocNumber, editedCOCData);

      // Also update main COC object for fields that exist in both places
      updateCOC(cocNumber, {
        clientName: editedCOCData.clientName,
        dateReceived: editedCOCData.dateReceived,
        status: editedCOCData.status as 'Completed' | 'In Progress' | 'Pending' | 'Pending Review'
      });

      setIsEditingCOC(false);
    }
  };

  const handleCancelEdit = () => {
    setEditedCOCData(null);
    setIsEditingCOC(false);
  };

  // Count tests for each sample (mock data)
  const getTestCount = (sampleId: string) => {
    // Dynamically count actual test results for this sample (excluding retests)
    return mockTestResults.filter(test => test.sampleId === sampleId && !test.retestNumber).length;
  };

  // Get assigned tests for a sample from COC data
  const getAssignedTests = (sampleId: string): string[] => {
    const coc = cocNumber ? cocs.find(c => c.cocNumber === cocNumber) : null;
    const sample = coc?.samples.find(s => s.id === sampleId);
    return sample?.assignedTests || [];
  };

  // Helper to get test badge colors
  const getTestBadgeColor = (testId: string) => {
    const colorMap: { [key: string]: string } = {
      'ICP': 'bg-blue-500/20 text-blue-300 border-blue-500/50',
      'IC': 'bg-purple-500/20 text-purple-300 border-purple-500/50',
      'ALKALINITY': 'bg-green-500/20 text-green-300 border-green-500/50',
      'TICTOC': 'bg-orange-500/20 text-orange-300 border-orange-500/50',
      'pH-CONDUCTIVITY': 'bg-pink-500/20 text-pink-300 border-pink-500/50'
    };
    return colorMap[testId] || 'bg-gray-500/20 text-gray-800 border-gray-500/50';
  };

  // Helper to get test display name
  const getTestDisplayName = (testId: string) => {
    const nameMap: { [key: string]: string } = {
      'ICP': 'ICP',
      'IC': 'IC',
      'ALKALINITY': 'Alkalinity',
      'TICTOC': 'TIC/TOC',
      'pH-CONDUCTIVITY': 'pH-Cond'
    };
    return nameMap[testId] || testId;
  };

  const handleExportAllResults = () => {
    if (!cocNumber || !cocInfo) return;

    // Prepare data for export
    const exportData: any[] = [];

    // Add COC header information
    exportData.push({
      'COC Number': cocNumber,
      'Client Name': cocInfo.clientName,
      'Date Received': cocInfo.dateReceived,
      'Location': cocInfo.location,
      'Status': cocInfo.status,
      '': '',
      ' ': '',
      '  ': '',
      '   ': ''
    });

    // Add empty row
    exportData.push({});

    // Add headers for test results
    exportData.push({
      'COC Number': 'Sample ID',
      'Client Name': 'Sample Type',
      'Date Received': 'Collection Time',
      'Location': 'Test Parameter',
      'Status': 'Result',
      '': 'Unit',
      ' ': 'Min Limit',
      '  ': 'Max Limit',
      '   ': 'Status'
    });

    // Add test results for each sample
    samples.forEach(sample => {
      const sampleTests = mockTestResults.filter(test => test.sampleId === sample.id);
      
      if (sampleTests.length > 0) {
        sampleTests.forEach((test, index) => {
          exportData.push({
            'COC Number': index === 0 ? sample.id : '',
            'Client Name': index === 0 ? sample.type : '',
            'Date Received': index === 0 ? sample.collectionTime : '',
            'Location': test.parameter,
            'Status': test.result,
            '': test.unit,
            ' ': test.limits?.min ?? 'N/A',
            '  ': test.limits?.max ?? 'N/A',
            '   ': test.status
          });
        });
        // Add empty row between samples
        exportData.push({});
      }
    });

    // Create worksheet
    const ws = XLSX.utils.json_to_sheet(exportData, { skipHeader: true });

    // Set column widths
    ws['!cols'] = [
      { wch: 15 }, // COC Number / Sample ID
      { wch: 20 }, // Client Name / Sample Type
      { wch: 18 }, // Date / Collection Time
      { wch: 25 }, // Location / Test Parameter
      { wch: 12 }, // Status / Result
      { wch: 10 }, // Unit
      { wch: 12 }, // Min Limit
      { wch: 12 }, // Max Limit
      { wch: 12 }  // Status
    ];

    // Create workbook
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'COC Test Results');

    // Generate filename with COC number and date
    const date = new Date().toISOString().split('T')[0];
    const filename = `${cocNumber}_All_Test_Results_${date}.xlsx`;

    // Download file
    XLSX.writeFile(wb, filename);
  };

  return (
    <div className="min-h-screen bg-[#e1e4eb]">
      {/* Header */}
      <div className="bg-[#262835] border-b border-slate-600 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-yellow-500 p-3 rounded-lg">
                <FileText className="w-6 h-6 text-slate-900" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white">COC: {cocNumber}</h1>
                <p className="text-base text-white">Chain of Custody Details</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {user && (
                <>
                  <div className="text-right">
                    <p className="text-base font-medium text-white">
                      {user.role === 'staff' ? 'Staff' : user.role === 'admin' ? 'Admin' : 'Super Admin'}
                    </p>
                    <p className="text-sm text-white">{user.name}</p>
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
        <Breadcrumbs items={[
          { label: cocNumber || '', path: undefined }
        ]} />

        {/* COC Information */}
        <div className="bg-[#C0D0DF] rounded-xl p-6 shadow-xl mb-4 border-2 border-slate-300">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-900">COC Information</h2>
            {(user?.role === 'admin' || user?.role === 'superadmin') && (
              <div className="flex gap-2">
                {!isEditingCOC ? (
                  <button
                    onClick={handleEditCOC}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                  >
                    <Edit2 className="w-4 h-4" />
                    Edit
                  </button>
                ) : (
                  <>
                    <button
                      onClick={handleSaveCOC}
                      className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                    >
                      <Check className="w-4 h-4" />
                      Save
                    </button>
                    <button
                      onClick={handleCancelEdit}
                      className="flex items-center gap-2 px-4 py-2 bg-slate-500 text-white rounded-lg hover:bg-slate-600 transition"
                    >
                      <X className="w-4 h-4" />
                      Cancel
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <div className="flex items-center gap-2 text-base text-slate-700 mb-1">
                <User className="w-4 h-4 text-slate-600" />
                <span>Client</span>
              </div>
              {isEditingCOC ? (
                <input
                  type="text"
                  value={editedCOCData?.clientName || ''}
                  onChange={(e) => setEditedCOCData({ ...editedCOCData, clientName: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-slate-300 text-slate-900 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              ) : (
                <p className="font-semibold text-slate-900">{cocData.clientName}</p>
              )}
            </div>
            <div>
              <div className="flex items-center gap-2 text-base text-slate-700 mb-1">
                <Calendar className="w-4 h-4 text-slate-600" />
                <span>Date</span>
              </div>
              {isEditingCOC ? (
                <input
                  type="date"
                  value={editedCOCData?.dateReceived || ''}
                  onChange={(e) => setEditedCOCData({ ...editedCOCData, dateReceived: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-slate-300 text-slate-900 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              ) : (
                <p className="font-semibold text-slate-900">{cocData.dateReceived}</p>
              )}
            </div>
            <div>
              <div className="flex items-center gap-2 text-base text-slate-700 mb-1">
                <MapPin className="w-4 h-4 text-slate-600" />
                <span>Location</span>
              </div>
              {isEditingCOC ? (
                <input
                  type="text"
                  value={editedCOCData?.location || ''}
                  onChange={(e) => setEditedCOCData({ ...editedCOCData, location: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-slate-300 text-slate-900 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              ) : (
                <p className="font-semibold text-slate-900">{cocData.location}</p>
              )}
            </div>
            <div>
              <div className="flex items-center gap-2 text-base text-slate-700 mb-1">
                <Droplet className="w-4 h-4 text-slate-600" />
                <span>Status</span>
              </div>
              {isEditingCOC ? (
                <select
                  value={editedCOCData?.status || ''}
                  onChange={(e) => setEditedCOCData({ ...editedCOCData, status: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-slate-300 text-slate-900 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Pending">Pending</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Testing">Testing</option>
                  <option value="Completed">Completed</option>
                </select>
              ) : (
                <span className={`inline-block px-3 py-1 rounded-full text-base font-medium ${getStatusColor(cocData.status)}`}>
                  {cocData.status}
                </span>
              )}
            </div>
          </div>

          {/* Second Row - Additional Fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-3 pt-3 border-t border-slate-400">
            <div>
              <div className="flex items-center gap-2 text-base text-slate-700 mb-1">
                <FileText className="w-4 h-4 text-slate-600" />
                <span>Project Name</span>
              </div>
              {isEditingCOC ? (
                <input
                  type="text"
                  value={editedCOCData?.projectName || ''}
                  onChange={(e) => setEditedCOCData({ ...editedCOCData, projectName: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-slate-300 text-slate-900 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              ) : (
                <p className="font-semibold text-slate-900">{cocData.projectName}</p>
              )}
            </div>
            <div>
              <div className="flex items-center gap-2 text-base text-slate-700 mb-1">
                <User className="w-4 h-4 text-slate-600" />
                <span>Received By</span>
              </div>
              {isEditingCOC ? (
                <input
                  type="text"
                  value={editedCOCData?.receivedBy || ''}
                  onChange={(e) => setEditedCOCData({ ...editedCOCData, receivedBy: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-slate-300 text-slate-900 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              ) : (
                <p className="font-semibold text-slate-900">{cocData.receivedBy}</p>
              )}
            </div>
            <div>
              <div className="flex items-center gap-2 text-base text-slate-700 mb-1">
                <User className="w-4 h-4 text-slate-600" />
                <span>Relinquished By</span>
              </div>
              {isEditingCOC ? (
                <input
                  type="text"
                  value={editedCOCData?.relinquishedBy || ''}
                  onChange={(e) => setEditedCOCData({ ...editedCOCData, relinquishedBy: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-slate-300 text-slate-900 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              ) : (
                <p className="font-semibold text-slate-900">{cocData.relinquishedBy}</p>
              )}
            </div>
            <div>
              <div className="flex items-center gap-2 text-base text-slate-700 mb-1">
                <Calendar className="w-4 h-4 text-slate-600" />
                <span>Date Required</span>
              </div>
              {isEditingCOC ? (
                <input
                  type="date"
                  value={editedCOCData?.dateRequired || ''}
                  onChange={(e) => setEditedCOCData({ ...editedCOCData, dateRequired: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-slate-300 text-slate-900 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              ) : (
                <p className="font-semibold text-slate-900">{cocData.dateRequired}</p>
              )}
            </div>
          </div>

          {/* Third Row - Rush Status */}
          {cocData.isRush && (
            <div className="mt-3 pt-3 border-t border-slate-400">
              <div className="flex items-center gap-3">
                <div className="bg-red-500/20 px-4 py-2 rounded-lg border border-red-500">
                  <span className="text-red-600 font-semibold text-base">🚨 RUSH ORDER</span>
                </div>
                {cocData.dateForRush && (
                  <div>
                    <span className="text-base text-slate-700">Rush Date: </span>
                    <span className="font-semibold text-slate-900">{cocData.dateForRush}</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Samples */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-3xl font-bold text-slate-900 drop-shadow-sm">Samples ({samples.length})</h2>
            <div className="flex gap-2">
              <button
                onClick={() => setShowAddSampleModal(true)}
                className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition shadow-lg"
              >
                <Plus className="w-4 h-4" />
                Add Sample
              </button>
              <button
                onClick={handleExportAllResults}
                className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition shadow-lg"
              >
                <Download className="w-4 h-4" />
                Export All Results
              </button>
            </div>
          </div>
          
          {/* Inlet Samples */}
          {inletSamples.length > 0 && (
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2 drop-shadow-sm">
                <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                Inlet Samples ({inletSamples.length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {inletSamples.map((sample) => {
                  const sampleColors = getSampleTypeColor(sample.type);
                  return (
                  <div
                    key={sample.id}
                    className={`${sampleColors.bg} rounded-xl p-6 border-2 ${sampleColors.border} hover:shadow-2xl ${sampleColors.hover} transition shadow-lg relative`}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div
                        className="flex items-center gap-3 cursor-pointer flex-1"
                        onClick={() => navigate(`/coc/${cocNumber}/sample/${sample.id}`)}
                      >
                        <div className={`${sampleColors.icon} p-3 rounded-lg`}>
                          <Droplet className="w-6 h-6 text-white" />
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(sample.status)}`}>
                          {sample.status}
                        </span>
                        {(user?.role === 'admin' || user?.role === 'superadmin') && (
                          <div className="relative">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setActiveSampleMenu(activeSampleMenu === sample.id ? null : sample.id);
                              }}
                              className={`p-1 hover:bg-black/20 rounded transition`}
                            >
                              <MoreVertical className={`w-4 h-4 ${sampleColors.text}`} />
                            </button>
                            
                            {activeSampleMenu === sample.id && (
                              <div className="absolute right-0 top-full mt-1 bg-white rounded-lg shadow-2xl border border-slate-300 py-2 min-w-[180px] z-50">
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (confirm('Are you sure you want to delete this sample? All associated tests will be lost.')) {
                                      handleDeleteSample(sample.id);
                                    }
                                  }}
                                  className="w-full px-4 py-2 text-left text-base hover:bg-red-900/30 transition flex items-center gap-2 text-red-400"
                                >
                                  <Trash2 className="w-4 h-4" />
                                  Delete Sample
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                    <div
                      className="cursor-pointer"
                      onClick={() => navigate(`/coc/${cocNumber}/sample/${sample.id}`)}
                    >
                      <h3 className={`font-bold ${sampleColors.text} text-lg mb-1`}>Sample : {sample.id}</h3>
                      <div className="space-y-2 text-base mb-4">
                        <div>
                          <span className={`${sampleColors.text} opacity-80`}>Type: </span>
                          <span className={`font-semibold ${sampleColors.text}`}>{sample.type}</span>
                        </div>
                        <div>
                          <span className={`${sampleColors.text} opacity-80`}>Category: </span>
                          <span className={`font-semibold ${sampleColors.text}`}>Inlet</span>
                        </div>
                        <div>
                          <span className={`${sampleColors.text} opacity-80`}>Collected: </span>
                          <span className={`font-semibold ${sampleColors.text}`}>{sample.collectionTime}</span>
                        </div>
                        <div>
                          <span className={`${sampleColors.text} opacity-80`}>Tests: </span>
                          <span className={`font-semibold ${sampleColors.text}`}>{getTestCount(sample.id)} tests</span>
                        </div>
                      </div>

                      {/* Assigned Tests Badges */}
                      {getAssignedTests(sample.id).length > 0 && (
                        <div className="mb-2">
                          <p className={`text-sm ${sampleColors.text} opacity-70 mb-2`}>Assigned Tests:</p>
                          <div className="flex flex-wrap gap-2">
                            {getAssignedTests(sample.id).map(testId => (
                              <span
                                key={testId}
                                className={`px-2 py-1 rounded-md text-sm font-medium border ${getTestBadgeColor(testId)}`}
                              >
                                {getTestDisplayName(testId)}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Bottle Icon with Remaining Volume */}
                    <div onClick={(e) => e.stopPropagation()}>
                      <BottleIcon
                        remainingVolume={sample.remainingVolume ?? 1000}
                        maxVolume={1000}
                        onVolumeChange={(newVolume) => handleVolumeChange(sample.id, newVolume)}
                        editable={true}
                      />
                    </div>
                  </div>
                );
                })}
              </div>
            </div>
          )}

          {/* Outlet Samples */}
          {outletSamples.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2 drop-shadow-sm">
                <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                Outlet Samples ({outletSamples.length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {outletSamples.map((sample) => {
                  const sampleColors = getSampleTypeColor(sample.type);
                  return (
                  <div
                    key={sample.id}
                    className={`${sampleColors.bg} rounded-xl p-6 border-2 ${sampleColors.border} hover:shadow-2xl ${sampleColors.hover} transition shadow-lg relative`}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div
                        className="flex items-center gap-3 cursor-pointer flex-1"
                        onClick={() => navigate(`/coc/${cocNumber}/sample/${sample.id}`)}
                      >
                        <div className={`${sampleColors.icon} p-3 rounded-lg`}>
                          <Droplet className="w-6 h-6 text-white" />
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(sample.status)}`}>
                          {sample.status}
                        </span>
                        {(user?.role === 'admin' || user?.role === 'superadmin') && (
                          <div className="relative">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setActiveSampleMenu(activeSampleMenu === sample.id ? null : sample.id);
                              }}
                              className={`p-1 hover:bg-black/20 rounded transition`}
                            >
                              <MoreVertical className={`w-4 h-4 ${sampleColors.text}`} />
                            </button>
                            
                            {activeSampleMenu === sample.id && (
                              <div className="absolute right-0 top-full mt-1 bg-white rounded-lg shadow-2xl border border-slate-300 py-2 min-w-[180px] z-50">
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (confirm('Are you sure you want to delete this sample? All associated tests will be lost.')) {
                                      handleDeleteSample(sample.id);
                                    }
                                  }}
                                  className="w-full px-4 py-2 text-left text-base hover:bg-red-900/30 transition flex items-center gap-2 text-red-400"
                                >
                                  <Trash2 className="w-4 h-4" />
                                  Delete Sample
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                    <div
                      className="cursor-pointer"
                      onClick={() => navigate(`/coc/${cocNumber}/sample/${sample.id}`)}
                    >
                      <h3 className={`font-bold ${sampleColors.text} text-lg mb-1`}>Sample : {sample.id}</h3>
                      <div className="space-y-2 text-base mb-4">
                        <div>
                          <span className={`${sampleColors.text} opacity-80`}>Type: </span>
                          <span className={`font-semibold ${sampleColors.text}`}>{sample.type}</span>
                        </div>
                        <div>
                          <span className={`${sampleColors.text} opacity-80`}>Category: </span>
                          <span className={`font-semibold ${sampleColors.text}`}>Outlet</span>
                        </div>
                        <div>
                          <span className={`${sampleColors.text} opacity-80`}>Collected: </span>
                          <span className={`font-semibold ${sampleColors.text}`}>{sample.collectionTime}</span>
                        </div>
                        <div>
                          <span className={`${sampleColors.text} opacity-80`}>Tests: </span>
                          <span className={`font-semibold ${sampleColors.text}`}>{getTestCount(sample.id)} tests</span>
                        </div>
                      </div>

                      {/* Assigned Tests Badges */}
                      {getAssignedTests(sample.id).length > 0 && (
                        <div className="mb-2">
                          <p className={`text-sm ${sampleColors.text} opacity-70 mb-2`}>Assigned Tests:</p>
                          <div className="flex flex-wrap gap-2">
                            {getAssignedTests(sample.id).map(testId => (
                              <span
                                key={testId}
                                className={`px-2 py-1 rounded-md text-sm font-medium border ${getTestBadgeColor(testId)}`}
                              >
                                {getTestDisplayName(testId)}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Bottle Icon with Remaining Volume */}
                    <div onClick={(e) => e.stopPropagation()}>
                      <BottleIcon
                        remainingVolume={sample.remainingVolume ?? 1000}
                        maxVolume={1000}
                        onVolumeChange={(newVolume) => handleVolumeChange(sample.id, newVolume)}
                        editable={true}
                      />
                    </div>
                  </div>
                );
                })}
              </div>
            </div>
          )}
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

      {/* Add Sample Modal */}
      {showAddSampleModal && cocNumber && (
        <AddSampleModal
          onClose={() => setShowAddSampleModal(false)}
          onAdd={handleAddSample}
          cocNumber={cocNumber}
          existingSampleCount={samples.length}
          existingSamples={samples}
        />
      )}
    </div>
  );
}