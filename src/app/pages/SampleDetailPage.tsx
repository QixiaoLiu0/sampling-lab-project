import React, { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router';
import { ArrowLeft, Droplet, CheckCircle, XCircle, AlertCircle, Edit2, Download, Plus, MoreVertical, ClipboardList, LogOut, Settings, Trash2, FileText } from 'lucide-react';
import { mockSamples, TestResult } from '../data/mockData';
import { useUser } from '../contexts/UserContext';
import { useTestResults } from '../contexts/TestResultsContext';
import { useTestTypes } from '../contexts/TestTypesContext';
import SampleReportModal from '../components/SampleReportModal';
import SettingsModal from '../components/SettingsModal';
import Breadcrumbs from '../components/Breadcrumbs';
import { useSample } from '../contexts/SampleContext';
import { useCOC } from '../contexts/COCContext';

export default function SampleDetailPage() {
  const { cocNumber, sampleId } = useParams();
  const navigate = useNavigate();
  const { user, logout, allUsers, addUser, deleteUser, updateUserRole } = useUser();
  const { testResults: contextTestResults, addTest, deleteTest } = useTestResults();
  const { testTypes } = useTestTypes();
  const { getSample } = useSample();
  const { getCOC } = useCOC();
  const [showSettings, setShowSettings] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [showAddTestDropdown, setShowAddTestDropdown] = useState(false);
  const [activeTestMenu, setActiveTestMenu] = useState<string | null>(null);

  const sample = sampleId ? getSample(sampleId) : undefined;
  
  // Use context test results filtered by sample ID
  const testResults = useMemo(() => 
    contextTestResults.filter(t => t.sampleId === sampleId),
    [contextTestResults, sampleId]
  );

  // Group tests by category
  const testsByCategory = useMemo(() => {
    const categories: { [key: string]: TestResult[] } = {};

    testResults.filter(t => !t.retestNumber).forEach(test => {
      const category = test.category || 'Other';
      if (!categories[category]) {
        categories[category] = [];
      }
      categories[category].push(test);
    });

    return categories;
  }, [testResults]);

  // Get all categories (fixed + custom)
  const allCategories = useMemo(() => {
    const fixed = ['ICP', 'IC', 'Alkalinity', 'TICTOC', 'pH-Conductivity'];
    const custom = Object.keys(testsByCategory).filter(cat => !fixed.includes(cat));
    return [...fixed, ...custom.sort()];
  }, [testsByCategory]);

  // Helper to get category colors
  const getCategoryColor = (category: string) => {
    const colorMap: { [key: string]: any } = {
      'ICP': { bg: 'bg-purple-100', text: 'text-purple-700', border: 'border-purple-400', hover: 'hover:border-purple-500' },
      'IC': { bg: 'bg-blue-100', text: 'text-blue-700', border: 'border-blue-400', hover: 'hover:border-blue-500' },
      'Alkalinity': { bg: 'bg-green-100', text: 'text-green-700', border: 'border-green-400', hover: 'hover:border-green-500' },
      'TICTOC': { bg: 'bg-orange-100', text: 'text-orange-700', border: 'border-orange-400', hover: 'hover:border-orange-500' },
      'pH-Conductivity': { bg: 'bg-pink-100', text: 'text-pink-700', border: 'border-pink-400', hover: 'hover:border-pink-500' }
    };
    return colorMap[category] || { bg: 'bg-indigo-100', text: 'text-indigo-700', border: 'border-indigo-400', hover: 'hover:border-indigo-500' };
  };

  // Check permissions
  const canEdit = user?.role === 'admin' || user?.role === 'superadmin';

  // Handle adding new test from test type
  const handleAddTestFromType = (testType: any) => {
    // Generate new test ID
    const testNumbers = contextTestResults.map(t => {
      const match = t.id.match(/^T-(\d+)$/);
      return match ? parseInt(match[1], 10) : 0;
    });
    const maxNumber = Math.max(...testNumbers, 0);
    const newId = `T-${String(maxNumber + 1).padStart(2, '0')}`;

    // Create test with empty parameter results - parameters can be added later
    const newTest: TestResult = {
      id: newId,
      sampleId: sampleId || '',
      testName: testType.name,
      result: '',
      unit: '',
      limit: '',
      status: 'Warning',
      category: testType.category,
      hasSubtests: testType.hasSubtests || false,
      parameterResults: [] // Start with 0 parameters - can be added via "Add Parameter" button
    };

    addTest(newTest);
    setShowAddTestDropdown(false);
  };

  if (!sample) {
    return (
      <div className="min-h-screen bg-[#e1e4eb] flex items-center justify-center">
        <div className="text-center bg-[#262835] rounded-2xl p-4 shadow-2xl border-4 border-slate-600">
          <p className="text-gray-900 text-lg mb-4">Sample not found</p>
          <button
            onClick={() => navigate(`/coc/${cocNumber}`)}
            className="text-blue-600 hover:text-blue-700"
          >
            Return to COC
          </button>
        </div>
      </div>
    );
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Pass':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'Fail':
        return <XCircle className="w-5 h-5 text-red-600" />;
      case 'Warning':
        return <AlertCircle className="w-5 h-5 text-yellow-600" />;
      default:
        return <AlertCircle className="w-5 h-5 text-gray-400" />;
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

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
                <h1 className="text-3xl font-bold text-white">Sample Details</h1>
                <p className="text-base text-white">{sampleId}</p>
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
          { label: cocNumber || '', path: `/coc/${cocNumber}` },
          { label: sampleId || '', path: undefined }
        ]} />

        {/* Sample Information & Summary - Combined */}
        <div className="bg-[#C0D0DF] rounded-xl p-6 shadow-xl mb-4 border-2 border-slate-300">
          <h2 className="font-semibold text-slate-900 mb-4">Detailed Test Analysis</h2>

          {/* Sample Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-2 pb-3 border-b border-slate-400">
            <div>
              <p className="text-base text-slate-700 mb-1">Sample ID</p>
              <p className="font-semibold text-slate-900">{sample.id}</p>
            </div>
            <div>
              <p className="text-base text-slate-700 mb-1">Type</p>
              <p className="font-semibold text-slate-900">{sample.type}</p>
            </div>
            <div>
              <p className="text-base text-slate-700 mb-1">Collection Time</p>
              <p className="font-semibold text-slate-900">{sample.collectionTime}</p>
            </div>
            <div>
              <p className="text-base text-slate-700 mb-1">Status</p>
              <span className={`inline-block px-3 py-1 rounded-full text-base font-medium ${
                sample.status === 'Completed' ? 'bg-green-100 text-green-700' :
                sample.status === 'Testing' ? 'bg-yellow-100 text-yellow-700' :
                'bg-gray-100 text-gray-700'
              }`}>
                {sample.status}
              </span>
            </div>
          </div>

          {/* Test Results Summary */}
          <div>
            <h3 className="text-base font-semibold text-slate-700 mb-2">Test Results Summary</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center gap-3">
                <CheckCircle className="w-8 h-8 text-green-500" />
                <div>
                  <p className="text-3xl font-bold text-slate-900">
                    {testResults.filter(t => t.status === 'Pass').length}
                  </p>
                  <p className="text-base text-slate-700">Passed</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <AlertCircle className="w-8 h-8 text-yellow-500" />
                <div>
                  <p className="text-3xl font-bold text-slate-900">
                    {testResults.filter(t => t.status === 'Warning').length}
                  </p>
                  <p className="text-base text-slate-700">Warnings</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <XCircle className="w-8 h-8 text-red-500" />
                <div>
                  <p className="text-3xl font-bold text-slate-900">
                    {testResults.filter(t => t.status === 'Fail').length}
                  </p>
                  <p className="text-base text-slate-700">Failed</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tests Conducted */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-3xl font-bold text-slate-900 drop-shadow-sm">
              Tests ({testResults.filter(t => !t.retestNumber).length})
            </h2>
            <div className="flex gap-3">
              <button
                onClick={() => setShowReport(true)}
                className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition shadow-lg"
              >
                <FileText className="w-4 h-4" />
                Generate Summary
              </button>
              <div className="relative">
                <button
                  onClick={() => setShowAddTestDropdown(!showAddTestDropdown)}
                  className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-yellow-500 to-yellow-600 text-slate-900 font-bold rounded-lg hover:from-yellow-400 hover:to-yellow-500 transition shadow-lg"
                >
                  <Plus className="w-4 h-4" />
                  Add Test to Report
                </button>

                {/* Test Type Dropdown */}
                {showAddTestDropdown && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setShowAddTestDropdown(false)}
                    />
                    <div className="absolute right-0 top-full mt-2 w-72 bg-white rounded-xl shadow-2xl border-2 border-slate-300 py-2 z-50 max-h-96 overflow-y-auto">
                      <div className="px-4 py-2 border-b border-slate-300">
                        <h3 className="text-base font-semibold text-slate-900">Select Test Type</h3>
                        <p className="text-sm text-slate-600 mt-1">Choose from available test types</p>
                      </div>
                      {testTypes.filter(tt => tt.isActive).length === 0 ? (
                        <div className="px-4 py-6 text-center">
                          <p className="text-slate-700 text-base">No active test types available</p>
                          <p className="text-slate-600 text-sm mt-1">Configure test types in Settings</p>
                        </div>
                      ) : (
                        testTypes
                          .filter(tt => tt.isActive)
                          .map(testType => (
                            <button
                              key={testType.id}
                              onClick={() => handleAddTestFromType(testType)}
                              className="w-full px-4 py-3 text-left hover:bg-slate-100 transition flex items-center gap-3"
                            >
                              <div className={`w-3 h-3 rounded-full ${testType.iconColor}`} />
                              <div className="flex-1">
                                <p className="font-semibold text-slate-900">{testType.name}</p>
                                <p className="text-sm text-slate-600">{testType.description}</p>
                              </div>
                            </button>
                          ))
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Individual Test Cards */}
          {testResults.filter(t => !t.retestNumber).length === 0 ? (
            <div className="bg-[#C0D0DF] rounded-xl p-6 shadow-xl border-2 border-slate-300 text-center">
              <Plus className="w-12 h-12 text-slate-600 mx-auto mb-2" />
              <h3 className="text-3xl font-bold text-slate-900 mb-2">No Tests Added Yet</h3>
              <p className="text-slate-700 mb-2 max-w-md mx-auto">
                This sample has no tests assigned. Click "Add Test to Report" to start adding tests for this sample.
              </p>
              <button
                onClick={() => setShowAddTestDropdown(true)}
                className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-yellow-500 to-yellow-600 text-slate-900 font-bold rounded-lg hover:from-yellow-400 hover:to-yellow-500 transition shadow-lg"
              >
                <Plus className="w-5 h-5" />
                Add Your First Test
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {testResults.filter(t => !t.retestNumber).map((test) => {
                const color = getCategoryColor(test.category || 'Other');
                return (
                  <div
                    key={test.id}
                    className="bg-[#C0D0DF] rounded-xl p-6 shadow-xl border-2 border-slate-300 transition hover:shadow-2xl hover:border-slate-400 relative"
                  >
                  {/* Header with 3-dot menu */}
                  <div className="flex items-start justify-between mb-4">
                    <h3
                      className="font-bold text-slate-900 text-lg flex-1 cursor-pointer"
                      onClick={() => navigate(`/coc/${cocNumber}/sample/${sampleId}/test/${test.id}`)}
                    >
                      {test.testName}
                    </h3>
                    {canEdit && (
                      <div className="relative">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveTestMenu(activeTestMenu === test.id ? null : test.id);
                          }}
                          className="p-1 hover:bg-slate-400 rounded transition"
                        >
                          <MoreVertical className="w-4 h-4 text-slate-700" />
                        </button>

                        {activeTestMenu === test.id && (
                          <div className="absolute right-0 top-full mt-1 bg-white rounded-lg shadow-2xl border border-slate-300 py-2 min-w-[180px] z-50">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                if (confirm('Are you sure you want to delete this test? All associated results will be lost.')) {
                                  deleteTest(test.id);
                                  setActiveTestMenu(null);
                                }
                              }}
                              className="w-full px-4 py-2 text-left text-base hover:bg-red-900/30 transition flex items-center gap-2 text-red-400"
                            >
                              <Trash2 className="w-4 h-4" />
                              Delete Test
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  
                  {/* Test Type Badge */}
                  <div 
                    className="mb-4 cursor-pointer"
                    onClick={() => navigate(`/coc/${cocNumber}/sample/${sampleId}/test/${test.id}`)}
                  >
                    <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${color.bg} ${color.text}`}>
                      {test.category || 'Other'}
                    </span>
                  </div>

                  {/* Test Status */}
                  <div
                    className="flex items-center justify-between text-base cursor-pointer mb-2"
                    onClick={() => navigate(`/coc/${cocNumber}/sample/${sampleId}/test/${test.id}`)}
                  >
                    <span className="text-slate-700">Status:</span>
                    <span className={`px-2 py-1 rounded text-sm font-medium ${
                      test.status === 'Pass' ? 'bg-green-100 text-green-700' :
                      test.status === 'Fail' ? 'bg-red-100 text-red-700' :
                      test.status === 'Warning' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {test.status}
                    </span>
                  </div>

                  {/* View/Edit Icons */}
                  <div
                    className="flex items-center gap-3 pt-3 border-t border-slate-400 cursor-pointer"
                    onClick={() => navigate(`/coc/${cocNumber}/sample/${sampleId}/test/${test.id}`)}
                  >
                    <button className="text-slate-700 hover:text-blue-600 transition text-base flex items-center gap-1">
                      <Edit2 className="w-4 h-4" />
                      <span>View</span>
                    </button>
                  </div>
                </div>
              );
              })}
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

      {/* Sample Report Modal */}
      {showReport && (
        <SampleReportModal
          isOpen={showReport}
          onClose={() => setShowReport(false)}
          sample={sample}
          testResults={testResults}
        />
      )}
    </div>
  );
}