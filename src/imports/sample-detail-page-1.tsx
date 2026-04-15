import { useState } from 'react';

import { useParams, useNavigate } from 'react-router';

import { ArrowLeft, Droplet, CheckCircle, XCircle, AlertCircle, Edit2, Save, X, Plus, Download, RotateCcw } from 'lucide-react';

import { mockSamples, mockTestResults, TestResult } from '../data/mockData';

import { availableTestTypes, TestType } from '../data/testTypes';

import * as XLSX from 'xlsx';

import { useUser } from '../contexts/UserContext';
 
export default function SampleDetailPage() {

  const { cocNumber, sampleId } = useParams<{ cocNumber: string; sampleId: string }>();

  const navigate = useNavigate();

  const { user, setUserRole } = useUser();
 
  const sample = mockSamples.find(s => s.id === sampleId);

  const [testResults, setTestResults] = useState<TestResult[]>(

    mockTestResults.filter(t => t.sampleId === sampleId)

  );

  const [editingId, setEditingId] = useState<string | null>(null);

  const [editedResult, setEditedResult] = useState('');

  const [editedStatus, setEditedStatus] = useState<'Pass' | 'Fail' | 'Warning'>('Pass');

  // States for adding new test

  const [isAddingNew, setIsAddingNew] = useState(false);

  const [selectedTestType, setSelectedTestType] = useState<TestType | null>(null);

  const [isCustomTest, setIsCustomTest] = useState(false);

  const [newTest, setNewTest] = useState({

    result: '',

    status: 'Pass' as 'Pass' | 'Fail' | 'Warning'

  });

  const [customTest, setCustomTest] = useState({

    testName: '',

    unit: '',

    limit: '',

    method: ''

  });
 
  // Check permissions

  const canEdit = user?.role === 'admin' || user?.role === 'superadmin'; // Only admin and superadmin can edit existing results

  const canAddTest = true; // All users can add new tests

  const canRetest = true; // All users can create retests

  const canEditRetest = true; // All users can edit retests they just created (staff can only edit during initial creation)
 
  if (!sample) {

    return (
<div className="min-h-screen bg-gray-50 flex items-center justify-center">
<div className="text-center">
<p className="text-gray-600 text-lg mb-4">Sample not found</p>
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
 
  const handleEdit = (test: TestResult) => {

    setEditingId(`${test.id}-${test.retestNumber || 0}`);

    setEditedResult(test.result);

    setEditedStatus(test.status);

  };
 
  const handleSave = (testId: string, retestNumber?: number) => {

    setTestResults(testResults.map(test => 

      (test.id === testId && test.retestNumber === retestNumber)

        ? { ...test, result: editedResult, status: editedStatus }

        : test

    ));

    setEditingId(null);

  };
 
  const handleCancel = () => {

    setEditingId(null);

    setEditedResult('');

    setEditedStatus('Pass');

  };
 
  const handleAddNew = () => {

    setIsAddingNew(true);

  };
 
  const handleSaveNew = () => {

    if (isCustomTest) {

      // Validate custom test fields

      if (!customTest.testName || !customTest.unit || !customTest.limit || !newTest.result) {

        alert('Please fill in all required fields');

        return;

      }
 
      // Add custom test type to available types

      const newTestType: TestType = {

        name: customTest.testName,

        unit: customTest.unit,

        limit: customTest.limit,

        method: customTest.method || undefined

      };

      availableTestTypes.push(newTestType);
 
      // Generate sequential ID

      const testNumbers = mockTestResults.map(t => {

        const match = t.id.match(/^T-(\d+)$/);

        return match ? parseInt(match[1]) : 0;

      });

      const maxTestNumber = Math.max(...testNumbers, 0);

      const newTestNumber = maxTestNumber + 1;

      const newId = `T-${String(newTestNumber).padStart(2, '0')}`;
 
      const newTestResult: TestResult = {

        id: newId,

        sampleId: sampleId!,

        testName: customTest.testName,

        result: newTest.result,

        unit: customTest.unit,

        limit: customTest.limit,

        status: newTest.status,

        method: customTest.method || undefined

      };
 
      setTestResults([...testResults, newTestResult]);

      mockTestResults.push(newTestResult);

      setIsAddingNew(false);

      setIsCustomTest(false);

      setCustomTest({

        testName: '',

        unit: '',

        limit: '',

        method: ''

      });

      setNewTest({

        result: '',

        status: 'Pass'

      });

    } else {

      // Handle predefined test type

      if (!selectedTestType || !newTest.result) {

        alert('Please select a test type and enter a result');

        return;

      }
 
      // Generate sequential ID

      const testNumbers = mockTestResults.map(t => {

        const match = t.id.match(/^T-(\d+)$/);

        return match ? parseInt(match[1]) : 0;

      });

      const maxTestNumber = Math.max(...testNumbers, 0);

      const newTestNumber = maxTestNumber + 1;

      const newId = `T-${String(newTestNumber).padStart(2, '0')}`;
 
      const newTestResult: TestResult = {

        id: newId,

        sampleId: sampleId!,

        testName: selectedTestType.name,

        result: newTest.result,

        unit: selectedTestType.unit,

        limit: selectedTestType.limit,

        status: newTest.status,

        method: selectedTestType.method

      };
 
      setTestResults([...testResults, newTestResult]);

      mockTestResults.push(newTestResult);

      setIsAddingNew(false);

      setSelectedTestType(null);

      setNewTest({

        result: '',

        status: 'Pass'

      });

    }

  };
 
  const handleCancelNew = () => {

    setIsAddingNew(false);

    setIsCustomTest(false);

    setSelectedTestType(null);

    setCustomTest({

      testName: '',

      unit: '',

      limit: '',

      method: ''

    });

    setNewTest({

      result: '',

      status: 'Pass'

    });

  };
 
  const handleTestTypeChange = (testName: string) => {

    if (testName === '__CUSTOM__') {

      setIsCustomTest(true);

      setSelectedTestType(null);

    } else {

      setIsCustomTest(false);

      const testType = availableTestTypes.find(t => t.name === testName);

      setSelectedTestType(testType || null);

    }

  };
 
  const handleRetest = (originalTest: TestResult) => {

    // Find all retests for this test (including the original)

    const originalTestId = originalTest.originalTestId || originalTest.id;

    const allRetests = testResults.filter(t => 

      t.id === originalTestId || t.originalTestId === originalTestId

    );

    // Determine the next retest number

    const retestNumbers = allRetests.map(t => t.retestNumber || 0);

    const nextRetestNumber = Math.max(...retestNumbers) + 1;
 
    // Create new retest with same test ID but new retest number

    const newRetest: TestResult = {

      ...originalTest,

      id: originalTestId, // Keep the same test ID

      originalTestId: originalTestId,

      retestNumber: nextRetestNumber,

      result: '', // Clear result for new retest

      status: 'Pass' // Default status

    };
 
    setTestResults([...testResults, newRetest]);

    mockTestResults.push(newRetest);

    // Automatically enter edit mode for the new retest for all users

    setEditingId(`${originalTestId}-${nextRetestNumber}`);

    setEditedResult('');

    setEditedStatus('Pass');

  };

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

        return <AlertCircle className="w-5 h-5 text-gray-400" />;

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
 
  const handleExportToExcel = () => {

    if (!sample) return;
 
    // Prepare data for Excel

    const excelData = testResults.map(test => ({

      'Test ID': test.id,

      'Test Name': test.testName + (test.retestNumber ? ` (Retest ${test.retestNumber})` : ''),

      'Result': test.result,

      'Unit': test.unit,

      'Limit': test.limit,

      'Status': test.status,

      'Method': test.method || '-',

      'Retest Number': test.retestNumber || 0

    }));
 
    // Create worksheet

    const ws = XLSX.utils.json_to_sheet(excelData);
 
    // Set column widths

    ws['!cols'] = [

      { wch: 10 },  // Test ID

      { wch: 30 },  // Test Name (increased for retest label)

      { wch: 15 },  // Result

      { wch: 15 },  // Unit

      { wch: 15 },  // Limit

      { wch: 10 },  // Status

      { wch: 20 },  // Method

      { wch: 12 }   // Retest Number

    ];
 
    // Create workbook

    const wb = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(wb, ws, 'Test Results');
 
    // Add sample information sheet

    const sampleInfo = [

      ['Sample Information'],

      ['Sample ID', sample.id],

      ['Sample Letter', sample.sampleLetter],

      ['Type', sample.type],

      ['Collection Time', sample.collectionTime],

      ['Status', sample.status],

      [''],

      ['Summary'],

      ['Total Tests', testResults.length.toString()],

      ['Passed', testResults.filter(t => t.status === 'Pass').length.toString()],

      ['Warnings', testResults.filter(t => t.status === 'Warning').length.toString()],

      ['Failed', testResults.filter(t => t.status === 'Fail').length.toString()]

    ];
 
    const wsInfo = XLSX.utils.aoa_to_sheet(sampleInfo);

    wsInfo['!cols'] = [{ wch: 20 }, { wch: 30 }];

    XLSX.utils.book_append_sheet(wb, wsInfo, 'Sample Info');
 
    // Generate Excel file

    const fileName = `Sample_${sample.sampleLetter}_${sample.id}_Report.xlsx`;

    XLSX.writeFile(wb, fileName);

  };
 
  return (
<div className="min-h-screen bg-gray-50">

      {/* Header */}
<div className="bg-white border-b border-gray-200">
<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
<div className="flex items-center justify-between mb-4">
<button

              onClick={() => navigate(`/coc/${cocNumber}`)}

              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition"
>
<ArrowLeft className="w-5 h-5" />
<span>Back to COC {cocNumber}</span>
</button>
<div className="flex items-center gap-4">

              {user && (
<div className="flex items-center gap-3">
<label className="text-sm font-medium text-gray-700">Demo Role:</label>
<select

                    value={user.role}

                    onChange={(e) => setUserRole(e.target.value as any)}

                    className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
>
<option value="staff">Staff (View Only)</option>
<option value="admin">Admin (Full Access)</option>
<option value="superadmin">Super Admin (+ Account Mgmt)</option>
</select>
</div>

              )}
</div>
</div>
<div className="flex items-center gap-3">
<div className="bg-blue-600 p-3 rounded-lg">
<Droplet className="w-6 h-6 text-white" />
</div>
<div>
<h1 className="text-2xl font-bold text-gray-900">Sample {sample.sampleLetter}</h1>
<p className="text-gray-600">Test Results & Analysis</p>
</div>
</div>
</div>
</div>
 
      {/* Main Content */}
<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Sample Information */}
<div className="bg-white rounded-xl p-6 shadow-sm mb-8 border border-gray-200">
<h2 className="text-lg font-semibold text-gray-900 mb-4">Sample Information</h2>
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
<div>
<p className="text-sm text-gray-600 mb-1">Sample ID</p>
<p className="font-medium text-gray-900">{sample.id}</p>
</div>
<div>
<p className="text-sm text-gray-600 mb-1">Type</p>
<p className="font-medium text-gray-900">{sample.type}</p>
</div>
<div>
<p className="text-sm text-gray-600 mb-1">Collection Time</p>
<p className="font-medium text-gray-900">{sample.collectionTime}</p>
</div>
<div>
<p className="text-sm text-gray-600 mb-1">Status</p>
<span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${

                sample.status === 'Completed' ? 'bg-green-100 text-green-700' :

                sample.status === 'Testing' ? 'bg-yellow-100 text-yellow-700' :

                'bg-gray-100 text-gray-700'

              }`}>

                {sample.status}
</span>
</div>
</div>
</div>
 
        {/* Test Results */}
<div>
<div className="flex items-center justify-between mb-4">
<h2 className="text-xl font-semibold text-gray-900">

              Test Results ({testResults.length})
</h2>
<div className="flex gap-3">
<button

                onClick={handleExportToExcel}

                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
>
<Download className="w-4 h-4" />

                Export to Excel
</button>

              {canAddTest && (
<button

                  onClick={handleAddNew}

                  disabled={isAddingNew}

                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:bg-gray-400 disabled:cursor-not-allowed"
>
<Plus className="w-4 h-4" />

                  Add New Test
</button>

              )}
</div>
</div>
<div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
<div className="overflow-x-auto">
<table className="w-full">
<thead className="bg-gray-50 border-b border-gray-200">
<tr>
<th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">

                      Test Name
</th>
<th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">

                      Result
</th>
<th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">

                      Unit
</th>
<th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">

                      Limit
</th>
<th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">

                      Status
</th>
<th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">

                      Actions
</th>
</tr>
</thead>
<tbody className="divide-y divide-gray-200">

                  {testResults.map((test, index) => (
<tr key={`${test.id}-${test.retestNumber || 0}-${index}`} className={`hover:bg-gray-50 transition ${test.retestNumber ? 'bg-blue-50' : ''}`}>
<td className="px-6 py-4">
<p className="font-medium text-gray-900">

                          {test.testName}

                          {test.retestNumber ? (
<span className="ml-2 text-blue-600 font-semibold">

                              (Retest {test.retestNumber})
</span>

                          ) : null}
</p>
<p className="text-sm text-gray-500 mt-1">ID: {test.id}</p>
</td>
<td className="px-6 py-4">

                        {editingId === `${test.id}-${test.retestNumber || 0}` ? (
<input

                            type="text"

                            value={editedResult}

                            onChange={(e) => setEditedResult(e.target.value)}

                            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none w-full max-w-[150px]"

                          />

                        ) : (
<p className="font-semibold text-gray-900">{test.result}</p>

                        )}
</td>
<td className="px-6 py-4">
<p className="text-gray-700">{test.unit}</p>
</td>
<td className="px-6 py-4">
<p className="text-gray-700">{test.limit}</p>
</td>
<td className="px-6 py-4">

                        {editingId === `${test.id}-${test.retestNumber || 0}` ? (
<select

                            value={editedStatus}

                            onChange={(e) => setEditedStatus(e.target.value as 'Pass' | 'Fail' | 'Warning')}

                            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
>
<option value="Pass">Pass</option>
<option value="Warning">Warning</option>
<option value="Fail">Fail</option>
</select>

                        ) : (
<div className="flex items-center gap-2">

                            {getStatusIcon(test.status)}
<span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(test.status)}`}>

                              {test.status}
</span>
</div>

                        )}
</td>
<td className="px-6 py-4">

                        {editingId === `${test.id}-${test.retestNumber || 0}` ? (
<div className="flex items-center gap-2">
<button

                              onClick={() => handleSave(test.id, test.retestNumber)}

                              className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition"

                              title="Save"
>
<Save className="w-4 h-4" />
</button>
<button

                              onClick={handleCancel}

                              className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition"

                              title="Cancel"
>
<X className="w-4 h-4" />
</button>
</div>

                        ) : (
<div className="flex items-center gap-2">

                            {canEdit && (
<button

                                onClick={() => handleEdit(test)}

                                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"

                                title="Edit"
>
<Edit2 className="w-4 h-4" />
</button>

                            )}

                            {canRetest && (
<button

                                onClick={() => handleRetest(test)}

                                className="p-2 text-purple-600 hover:bg-purple-50 rounded-lg transition"

                                title="Retest"
>
<RotateCcw className="w-4 h-4" />
</button>

                            )}

                            {!canEdit && !canRetest && (
<span className="text-sm text-gray-500">View only</span>

                            )}
</div>

                        )}
</td>
</tr>

                  ))}

                  {/* New Test Row */}

                  {isAddingNew && (
<tr className="bg-blue-50">
<td className="px-6 py-4">

                        {isCustomTest ? (
<div className="space-y-2">
<input

                              type="text"

                              value={customTest.testName}

                              onChange={(e) => setCustomTest({ ...customTest, testName: e.target.value })}

                              placeholder="Test Name*"

                              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none w-full"

                            />
<input

                              type="text"

                              value={customTest.method}

                              onChange={(e) => setCustomTest({ ...customTest, method: e.target.value })}

                              placeholder="Method (optional)"

                              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none w-full text-sm"

                            />
</div>

                        ) : (
<select

                            value={selectedTestType?.name || ''}

                            onChange={(e) => handleTestTypeChange(e.target.value)}

                            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none w-full"
>
<option value="">Select Test Type*</option>

                            {availableTestTypes.map((testType) => (
<option key={testType.name} value={testType.name}>

                                {testType.name}
</option>

                            ))}
<option value="__CUSTOM__">➕ Create Custom Test</option>
</select>

                        )}
</td>
<td className="px-6 py-4">
<input

                          type="text"

                          value={newTest.result}

                          onChange={(e) => setNewTest({ ...newTest, result: e.target.value })}

                          placeholder="Result*"

                          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none w-full"

                        />
</td>
<td className="px-6 py-4">

                        {isCustomTest ? (
<input

                            type="text"

                            value={customTest.unit}

                            onChange={(e) => setCustomTest({ ...customTest, unit: e.target.value })}

                            placeholder="Unit*"

                            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none w-full"

                          />

                        ) : (
<p className="text-gray-700 px-3 py-2">{selectedTestType?.unit || '-'}</p>

                        )}
</td>
<td className="px-6 py-4">

                        {isCustomTest ? (
<input

                            type="text"

                            value={customTest.limit}

                            onChange={(e) => setCustomTest({ ...customTest, limit: e.target.value })}

                            placeholder="Limit*"

                            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none w-full"

                          />

                        ) : (
<p className="text-gray-700 px-3 py-2">{selectedTestType?.limit || '-'}</p>

                        )}
</td>
<td className="px-6 py-4">
<select

                          value={newTest.status}

                          onChange={(e) => setNewTest({ ...newTest, status: e.target.value as 'Pass' | 'Fail' | 'Warning' })}

                          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none w-full"
>
<option value="Pass">Pass</option>
<option value="Warning">Warning</option>
<option value="Fail">Fail</option>
</select>
</td>
<td className="px-6 py-4">
<div className="flex items-center gap-2">
<button

                            onClick={handleSaveNew}

                            className="p-2 text-green-600 hover:bg-green-100 rounded-lg transition"

                            title="Save"
>
<Save className="w-4 h-4" />
</button>
<button

                            onClick={handleCancelNew}

                            className="p-2 text-gray-600 hover:bg-gray-200 rounded-lg transition"

                            title="Cancel"
>
<X className="w-4 h-4" />
</button>
</div>
</td>
</tr>

                  )}
</tbody>
</table>
</div>
</div>
 
          {/* Summary */}
<div className="mt-6 bg-white rounded-xl p-6 shadow-sm border border-gray-200">
<h3 className="font-semibold text-gray-900 mb-3">Summary</h3>
<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
<div className="flex items-center gap-3">
<CheckCircle className="w-8 h-8 text-green-600" />
<div>
<p className="text-2xl font-bold text-gray-900">

                    {testResults.filter(t => t.status === 'Pass').length}
</p>
<p className="text-sm text-gray-600">Passed</p>
</div>
</div>
<div className="flex items-center gap-3">
<AlertCircle className="w-8 h-8 text-yellow-600" />
<div>
<p className="text-2xl font-bold text-gray-900">

                    {testResults.filter(t => t.status === 'Warning').length}
</p>
<p className="text-sm text-gray-600">Warnings</p>
</div>
</div>
<div className="flex items-center gap-3">
<XCircle className="w-8 h-8 text-red-600" />
<div>
<p className="text-2xl font-bold text-gray-900">

                    {testResults.filter(t => t.status === 'Fail').length}
</p>
<p className="text-sm text-gray-600">Failed</p>
</div>
</div>
</div>
</div>
</div>
</div>
</div>

  );

}

 