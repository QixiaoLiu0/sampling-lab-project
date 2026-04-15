import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router';
import { ArrowLeft, Droplet, CheckCircle, XCircle, AlertCircle, AlertTriangle, Edit2, Save, X, RotateCcw, Download, LogOut, Settings, TestTube, Trash2, Plus } from 'lucide-react';
import { mockSamples, TestResult } from '../data/mockData';
import * as XLSX from 'xlsx';
import { useUser } from '../contexts/UserContext';
import { useTestResults } from '../contexts/TestResultsContext';
import SettingsModal from '../components/SettingsModal';
import Breadcrumbs from '../components/Breadcrumbs';
import { useSample } from '../contexts/SampleContext';
import AddParameterModal from '../components/AddParameterModal';

export default function TestResultDetailPage() {
  const { cocNumber, sampleId, testId } = useParams();
  const navigate = useNavigate();
  const { user, logout, allUsers, addUser, deleteUser, updateUserRole } = useUser();
  const {
    testResults,
    updateTestResult,
    addRetest,
    deleteTest,
    getParameterResults,
    initializeParameterResults,
    updateParameterResult,
    addParameterRetest,
    addNewParameter,
    deleteParameter,
    getSubtestResults,
    initializeSubtestResults,
    updateSubtestResult,
    addSubtestRetest,
  } = useTestResults();
  const [showSettings, setShowSettings] = useState(false);
  const [showAddParameterModal, setShowAddParameterModal] = useState(false);

  const sample = mockSamples.find(s => s.id === sampleId);
  
  // Filter test results by sample ID
  const filteredTestResults = testResults.filter(t => t.sampleId === sampleId);

  // Find the specific test and any retests
  const mainTest = filteredTestResults.find(t => t.id === testId && !t.retestNumber);
  const retests = filteredTestResults.filter(t => 
    (t.originalTestId === testId || t.id === testId) && t.retestNumber
  ).sort((a, b) => (a.retestNumber || 0) - (b.retestNumber || 0));

  const allTests = mainTest ? [mainTest, ...retests] : [];

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editedResult, setEditedResult] = useState('');
  const [editedStatus, setEditedStatus] = useState<'Pass' | 'Fail' | 'Warning'>('Pass');

  // Check permissions
  const canEdit = user?.role === 'admin' || user?.role === 'superadmin';
  const canRetest = true;

  // State for editing subtest results
  const [editingSubtestIndex, setEditingSubtestIndex] = useState<number | null>(null);
  const [editedSubtestValue, setEditedSubtestValue] = useState('');
  const [editedSubtestStatus, setEditedSubtestStatus] = useState<'Pass' | 'Fail' | 'Warning'>('Pass');

  // State for editing parameter results
  const [editingParameterIndex, setEditingParameterIndex] = useState<number | null>(null);
  const [editedParameterValue, setEditedParameterValue] = useState('');
  const [editedParameterStatus, setEditedParameterStatus] = useState<'Pass' | 'Fail' | 'Warning'>('Pass');

  // Initialize parameter and subtest results when testId changes
  useEffect(() => {
    if (testId) {
      initializeParameterResults(testId);
      initializeSubtestResults(testId);
    }
  }, [testId, initializeParameterResults, initializeSubtestResults]);

  // Get parameter and subtest results from context
  const subtestResultsWithRetests = testId ? getSubtestResults(testId) : [];
  const parameterResultsWithRetests = testId ? getParameterResults(testId) : [];

  if (!sample || !mainTest) {
    return (
      <div className="min-h-screen bg-[#e1e4eb] flex items-center justify-center">
        <div className="text-center bg-[#262835] rounded-2xl p-4 shadow-2xl border-4 border-slate-600">
          <p className="text-gray-900 text-lg mb-4">Test result not found</p>
          <button
            onClick={() => navigate(`/coc/${cocNumber}/sample/${sampleId}`)}
            className="text-blue-600 hover:text-blue-700"
          >
            Return to Sample
          </button>
        </div>
      </div>
    );
  }

  const handleEdit = (test: TestResult) => {
    setEditingId(`${test.id}-${test.retestNumber || 0}`);
    setEditedResult(test.result);
    setEditedStatus(test.status);
  };

  const handleSave = (testResultId: string, retestNumber?: number) => {
    updateTestResult(testResultId, retestNumber, editedResult, editedStatus);
    setEditingId(null);
  };

  const handleCancel = () => {
    setEditingId(null);
    setEditedResult('');
    setEditedStatus('Pass');
  };

  const handleRetest = (originalTest: TestResult) => {
    const originalTestId = originalTest.originalTestId || originalTest.id;
    const allRelatedTests = testResults.filter(t => 
      t.id === originalTestId || t.originalTestId === originalTestId
    );
    const retestNumbers = allRelatedTests.map(t => t.retestNumber || 0);
    const maxRetestNumber = Math.max(...retestNumbers, 0);
    const newRetestNumber = maxRetestNumber + 1;

    const retestResult: TestResult = {
      ...originalTest,
      id: originalTestId,
      originalTestId: originalTestId,
      retestNumber: newRetestNumber,
      result: '',
      status: 'Pass'
    };

    addRetest(retestResult);
  };

  // Handler for retesting parameter results
  const handleParameterRetest = (paramIndex: number) => {
    if (testId) {
      addParameterRetest(testId, paramIndex);
    }
  };

  // Handler for retesting subtest results
  const handleSubtestRetest = (subtestIndex: number) => {
    if (testId) {
      addSubtestRetest(testId, subtestIndex);
    }
  };

  // Handler for adding a new parameter
  const handleAddParameter = (parameterData: {
    parameter: string;
    result: string;
    unit: string;
    limit: string;
    status: 'Pass' | 'Fail' | 'Warning';
  }) => {
    if (testId) {
      addNewParameter(testId, parameterData);
      setShowAddParameterModal(false);
    }
  };

  const handleExport = () => {
    const exportData = allTests.map(test => ({
      'Test ID': test.id,
      'Test Name': test.testName,
      'Retest': test.retestNumber ? `Retest ${test.retestNumber}` : 'Original',
      'Result': test.result,
      'Unit': test.unit,
      'Limit': test.limit,
      'Status': test.status,
      'Method': test.method || 'N/A'
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Test Results');
    XLSX.writeFile(wb, `${sampleId}_${testId}_results.xlsx`);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Pass':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'Fail':
        return <XCircle className="w-5 h-5 text-red-600" />;
      case 'Warning':
        return <AlertCircle className="w-5 h-5 text-yellow-600" />;
      default:
        return null;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Pass':
        return 'bg-green-100 text-green-700';
      case 'Fail':
        return 'bg-red-100 text-red-700';
      case 'Warning':
        return 'bg-yellow-100 text-yellow-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="min-h-screen bg-[#e1e4eb]">
      {/* Header - Simple header matching the dashboard */}
      <div className="bg-[#262835] border-b border-slate-600 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-yellow-500 p-3 rounded-lg">
                <TestTube className="w-6 h-6 text-slate-900" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white">Test Results</h1>
                <p className="text-base text-white">{mainTest.testName || 'Test Details'}</p>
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
          { label: sampleId || '', path: `/coc/${cocNumber}/sample/${sampleId}` },
          { label: mainTest.testName, path: undefined }
        ]} />

        {/* Sample Info Card */}
        <div className="bg-[#C0D0DF] rounded-xl shadow-xl border-2 border-slate-300 p-6 mb-2">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold text-slate-900 mb-2">
                Sample: {sampleId}
              </h2>
              <div className="flex items-center gap-4 text-base text-slate-700">
                <span>Type: <span className="text-slate-900">{sample.type}</span></span>
                <span>Collection: <span className="text-slate-900">{sample.collectionTime}</span></span>
                <span>COC: <span className="text-slate-900">{cocNumber}</span></span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={handleExport}
                className="flex items-center gap-2 px-4 py-2.5 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 transition shadow-lg"
              >
                <Download className="w-4 h-4" />
                Export Results
              </button>
            </div>
          </div>
        </div>

        {/* Test Results Table */}
        <div className="bg-[#C0D0DF] rounded-xl shadow-xl border-2 border-slate-300 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-400 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
              Results ({mainTest.hasSubtests ? subtestResultsWithRetests.length : parameterResultsWithRetests.length} Parameter{(mainTest.hasSubtests ? subtestResultsWithRetests.length : parameterResultsWithRetests.length) !== 1 ? 's' : ''})
            </h3>
            {!mainTest.hasSubtests && (
              <button
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-base shadow-lg"
                onClick={() => setShowAddParameterModal(true)}
              >
                <Plus className="w-4 h-4" />
                Add Parameter
              </button>
            )}
          </div>
          <div className="overflow-x-auto">
            {mainTest.hasSubtests && mainTest.subtestResults ? (
              // Table for tests with subtests - only show subtests
              <table className="w-full">
                <thead className="border-b border-slate-400 bg-slate-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-base font-semibold text-slate-900">
                      Parameter
                    </th>
                    <th className="px-6 py-4 text-left text-base font-semibold text-slate-900">
                      Result
                    </th>
                    <th className="px-6 py-4 text-left text-base font-semibold text-slate-900">
                      Unit
                    </th>
                    <th className="px-6 py-4 text-left text-base font-semibold text-slate-900">
                      Status
                    </th>
                    <th className="px-6 py-4 text-left text-base font-semibold text-slate-900">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-400">
                  {subtestResultsWithRetests.length > 0 ? (
                    subtestResultsWithRetests.map((subtest, idx) => {
                      const isOriginal = subtest.retestNumber === undefined;
                      const globalIdx = isOriginal ? subtest.originalIndex !== undefined ? subtest.originalIndex : idx : -1;

                      return (
                      <tr key={`subtest-${idx}-${subtest.retestNumber || 0}`} className={`hover:bg-slate-300 transition ${subtest.retestNumber ? 'bg-blue-100' : ''}`}>
                      <td className="px-6 py-4">
                        <p className="font-medium text-slate-900">{subtest.name}</p>
                        {subtest.retestNumber && (
                          <p className="text-base text-blue-600 font-medium mt-1">
                            Retest {subtest.retestNumber}
                          </p>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {editingSubtestIndex === idx ? (
                          <input
                            type="text"
                            value={editedSubtestValue}
                            onChange={(e) => setEditedSubtestValue(e.target.value)}
                            className="px-3 py-2 bg-white border border-slate-400 text-slate-900 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none w-full max-w-[150px]"
                          />
                        ) : (
                          <p className="font-semibold text-slate-900">{subtest.result}</p>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-slate-700">{subtest.unit}</p>
                      </td>
                      <td className="px-6 py-4">
                        {editingSubtestIndex === idx ? (
                          <select
                            value={editedSubtestStatus}
                            onChange={(e) => setEditedSubtestStatus(e.target.value as 'Pass' | 'Fail' | 'Warning')}
                            className="px-3 py-2 bg-white border border-slate-400 text-slate-900 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                          >
                            <option value="Pass">Pass</option>
                            <option value="Warning">Warning</option>
                            <option value="Fail">Fail</option>
                          </select>
                        ) : (
                          <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(subtest.status)}`}>
                            {subtest.status}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {editingSubtestIndex === idx ? (
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => {
                                // Update the value using context
                                if (testId) {
                                  updateSubtestResult(testId, idx, editedSubtestValue, editedSubtestStatus);
                                }
                                setEditingSubtestIndex(null);
                                setEditedSubtestValue('');
                                setEditedSubtestStatus('Pass');
                              }}
                              className="p-2 text-green-600 hover:bg-green-100 rounded-lg transition"
                              title="Save"
                            >
                              <Save className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => {
                                setEditingSubtestIndex(null);
                                setEditedSubtestValue('');
                                setEditedSubtestStatus('Pass');
                              }}
                              className="p-2 text-slate-600 hover:bg-slate-300 rounded-lg transition"
                              title="Cancel"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            {canEdit && (
                              <button
                                onClick={() => {
                                  setEditingSubtestIndex(idx);
                                  setEditedSubtestValue(subtest.result);
                                  setEditedSubtestStatus(subtest.status);
                                }}
                                className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition"
                                title="Edit Value"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                            )}
                            {canRetest && isOriginal && (
                              <button
                                onClick={() => handleSubtestRetest(globalIdx)}
                                className="p-2 text-purple-600 hover:bg-purple-100 rounded-lg transition"
                                title="Retest"
                              >
                                <RotateCcw className="w-4 h-4" />
                              </button>
                            )}
                            {isOriginal && (
                              <button
                                onClick={() => {
                                  if (testId && confirm('Are you sure you want to delete this parameter?')) {
                                    deleteParameter(testId, idx);
                                  }
                                }}
                                className="px-3 py-1.5 text-base font-medium text-red-600 hover:bg-red-100 border border-red-500 rounded-lg transition"
                                title="Delete Parameter"
                              >
                                DEL
                              </button>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })) : (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center justify-center">
                      <Plus className="w-10 h-10 text-slate-600 mb-4" />
                      <h4 className="text-lg font-semibold text-slate-900 mb-2">No Subtests Added Yet</h4>
                      <p className="text-slate-700 text-base mb-4">This test has no subtests configured yet.</p>
                    </div>
                  </td>
                </tr>
              )}
                </tbody>
              </table>
            ) : (
              // Table for tests without subtests - show test results
              <table className="w-full">
                <thead className="border-b border-slate-400 bg-slate-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-base font-semibold text-slate-900">
                      Parameter
                    </th>
                    <th className="px-6 py-4 text-left text-base font-semibold text-slate-900">
                      Result
                    </th>
                    <th className="px-6 py-4 text-left text-base font-semibold text-slate-900">
                      Unit
                    </th>
                    <th className="px-6 py-4 text-left text-base font-semibold text-slate-900">
                      Limit
                    </th>
                    <th className="px-6 py-4 text-left text-base font-semibold text-slate-900">
                      Status
                    </th>
                    <th className="px-6 py-4 text-left text-base font-semibold text-slate-900">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-400">
                  {/* Display parameter results from context (includes both predefined and newly added parameters) */}
                  {parameterResultsWithRetests.length > 0 ? (
                    // Display parameter results for tests like ICP, IC, Alkalinity
                    parameterResultsWithRetests.map((param, idx) => {
                      const isOriginal = param.retestNumber === undefined;
                      const globalIdx = isOriginal ? param.originalIndex !== undefined ? param.originalIndex : idx : -1;

                      return (
                      <tr key={`param-${idx}-${param.retestNumber || 0}`} className={`hover:bg-slate-300 transition ${param.retestNumber ? 'bg-blue-100' : ''}`}>
                        <td className="px-6 py-4">
                          <p className="font-medium text-slate-900">{param.parameter}</p>
                          {param.retestNumber && (
                            <p className="text-base text-blue-600 font-medium mt-1">
                              Retest {param.retestNumber}
                            </p>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          {editingParameterIndex === idx ? (
                            <input
                              type="text"
                              value={editedParameterValue}
                              onChange={(e) => setEditedParameterValue(e.target.value)}
                              className="px-3 py-2 bg-white border border-slate-400 text-slate-900 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none w-full max-w-[150px]"
                            />
                          ) : (
                            <p className="font-semibold text-slate-900">{param.result}</p>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-slate-700">{param.unit}</p>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-slate-700">{param.limit}</p>
                        </td>
                        <td className="px-6 py-4">
                          {editingParameterIndex === idx ? (
                            <select
                              value={editedParameterStatus}
                              onChange={(e) => setEditedParameterStatus(e.target.value as 'Pass' | 'Fail' | 'Warning')}
                              className="px-3 py-2 bg-white border border-slate-400 text-slate-900 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                            >
                              <option value="Pass">Pass</option>
                              <option value="Warning">Warning</option>
                              <option value="Fail">Fail</option>
                            </select>
                          ) : (
                            <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(param.status)}`}>
                              {param.status}
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          {editingParameterIndex === idx ? (
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => {
                                  // Update the value using context
                                  if (testId) {
                                    updateParameterResult(testId, idx, editedParameterValue, editedParameterStatus);
                                  }
                                  setEditingParameterIndex(null);
                                  setEditedParameterValue('');
                                  setEditedParameterStatus('Pass');
                                }}
                                className="p-2 text-green-600 hover:bg-green-100 rounded-lg transition"
                                title="Save"
                              >
                                <Save className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => {
                                  setEditingParameterIndex(null);
                                  setEditedParameterValue('');
                                  setEditedParameterStatus('Pass');
                                }}
                                className="p-2 text-slate-600 hover:bg-slate-300 rounded-lg transition"
                                title="Cancel"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2">
                              {canEdit && (
                                <button
                                  onClick={() => {
                                    setEditingParameterIndex(idx);
                                    setEditedParameterValue(param.result);
                                    setEditedParameterStatus(param.status);
                                  }}
                                  className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition"
                                  title="Edit Parameter"
                                >
                                  <Edit2 className="w-4 h-4" />
                                </button>
                              )}
                              {canRetest && isOriginal && (
                                <button
                                  onClick={() => handleParameterRetest(globalIdx)}
                                  className="p-2 text-purple-600 hover:bg-purple-100 rounded-lg transition"
                                  title="Retest"
                                >
                                  <RotateCcw className="w-4 h-4" />
                                </button>
                              )}
                              {isOriginal && (
                                <button
                                  onClick={() => {
                                    if (testId && confirm('Are you sure you want to delete this parameter?')) {
                                      deleteParameter(testId, idx);
                                    }
                                  }}
                                  className="px-3 py-1.5 text-base font-medium text-red-600 hover:bg-red-100 border border-red-500 rounded-lg transition"
                                  title="Delete Parameter"
                                >
                                  DEL
                                </button>
                              )}
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })
                  ) : (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center">
                        <div className="flex flex-col items-center justify-center">
                          <Plus className="w-10 h-10 text-slate-600 mb-4" />
                          <h4 className="text-lg font-semibold text-slate-900 mb-2">No Parameters Added Yet</h4>
                          <p className="text-slate-700 text-base mb-4">This test has no parameters. Click "Add Parameter" to start adding test parameters.</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}
          </div>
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

      {/* Add Parameter Modal */}
      <AddParameterModal
        isOpen={showAddParameterModal}
        onClose={() => setShowAddParameterModal(false)}
        onAddParameter={handleAddParameter}
        testName={mainTest.testName}
      />
    </div>
  );
}