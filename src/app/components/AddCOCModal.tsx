import { useState } from 'react';
import { X, Plus, Trash2, Calendar, User, FileText, Clock } from 'lucide-react';
import { useSample } from '../contexts/SampleContext';
import { useTestResults } from '../contexts/TestResultsContext';
import { useTestTypes } from '../contexts/TestTypesContext';
import type { TestResult } from '../data/mockData';

interface COC {
  cocNumber: string;
  clientName: string;
  dateReceived: string;
  sampleCount: number;
  status: 'Completed' | 'In Progress' | 'Pending';
  samples: {
    id: string;
    type: string;
    assignedTests: string[];
    category?: 'Inlet' | 'Outlet';
    collectionTime?: string;
  }[];
  testsCompleted: number;
  totalTests: number;
  projectName?: string;
  dateRequired?: string;
}

interface AddCOCModalProps {
  onClose: () => void;
  onAdd: (coc: COC) => void;
}

interface SampleRow {
  id: string;
  sampleId: string;
  waterType: string;
  category: 'Inlet' | 'Outlet';
  collectionTime: string;
  selectedTests: string[];
}

const waterTypes = [
  'Drinking Water',
  'Wastewater',
  'Surface Water',
  'Groundwater',
  'Industrial Effluent',
  'Process Water',
  'Raw Water',
  'Industrial Water'
];

const waterTypeAbbreviations: { [key: string]: string } = {
  'Drinking Water': 'DW',
  'Wastewater': 'WW',
  'Surface Water': 'SW',
  'Groundwater': 'GW',
  'Industrial Effluent': 'IE',
  'Process Water': 'PW',
  'Raw Water': 'RW',
  'Industrial Water': 'IW'
};

const sampleLetters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export default function AddCOCModal({ onClose, onAdd }: AddCOCModalProps) {
  const { testTypes } = useTestTypes();
  const [clientName, setClientName] = useState('');
  const [projectName, setProjectName] = useState('');
  const [dateReceived, setDateReceived] = useState(new Date().toISOString().split('T')[0]);
  const [dateRequired, setDateRequired] = useState('');
  const [samples, setSamples] = useState<SampleRow[]>([]);

  const generateCOCNumber = () => {
    const year = new Date().getFullYear();
    const random = Math.floor(Math.random() * 9000) + 1000;
    return `COC-${year}-${random}`;
  };

  const generateSampleId = (waterType: string, index: number) => {
    const abbreviation = waterTypeAbbreviations[waterType] || 'XX';
    return `S_${abbreviation}_${String(index + 1).padStart(2, '0')}`;
  };

  const addSample = () => {
    const newSample: SampleRow = {
      id: `temp-${Date.now()}`,
      sampleId: '',
      waterType: 'Drinking Water',
      category: 'Inlet',
      collectionTime: new Date().toTimeString().slice(0, 5),
      selectedTests: []
    };
    setSamples([...samples, newSample]);
  };

  const removeSample = (id: string) => {
    setSamples(samples.filter(s => s.id !== id));
  };

  const updateSample = (id: string, field: keyof SampleRow, value: any) => {
    setSamples(samples.map(s => {
      if (s.id === id) {
        const updated = { ...s, [field]: value };
        // Auto-generate sample ID when water type changes
        if (field === 'waterType') {
          const index = samples.findIndex(sample => sample.id === id);
          updated.sampleId = generateSampleId(value, index);
        }
        return updated;
      }
      return s;
    }));
  };

  const toggleTest = (sampleId: string, testId: string) => {
    setSamples(samples.map(s => {
      if (s.id === sampleId) {
        const selectedTests = s.selectedTests.includes(testId)
          ? s.selectedTests.filter(t => t !== testId)
          : [...s.selectedTests, testId];
        return { ...s, selectedTests };
      }
      return s;
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!clientName.trim()) {
      alert('Please enter a client name');
      return;
    }

    if (samples.length === 0) {
      alert('Please add at least one sample');
      return;
    }

    const cocNumber = generateCOCNumber();

    // Calculate total tests (tests can be added later)
    const totalTests = samples.reduce((sum, s) => sum + s.selectedTests.length, 0);

    const newCOC: COC = {
      cocNumber,
      clientName: clientName.trim(),
      projectName: projectName.trim(),
      dateReceived,
      dateRequired,
      sampleCount: samples.length,
      status: 'Pending',
      samples: samples.map((s, index) => ({
        id: s.sampleId || generateSampleId(s.waterType, index),
        type: s.waterType,
        assignedTests: s.selectedTests, // Include assigned tests
        category: s.category,
        collectionTime: s.collectionTime
      })),
      testsCompleted: 0,
      totalTests
    };

    onAdd(newCOC);
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-6xl w-full max-h-[95vh] overflow-hidden shadow-2xl border border-slate-300">
        {/* Header */}
        <div className="sticky top-0 bg-[#262835] backdrop-blur-sm border-b border-slate-600 p-6 flex items-center justify-between z-10">
          <div>
            <h2 className="text-2xl font-bold bg-gradient-to-r from-yellow-400 to-yellow-200 bg-clip-text text-transparent">
              Create New COC
            </h2>
            <p className="text-base text-slate-600 mt-1">
              Enter COC details and add samples. Tests can be assigned now or later.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-600 rounded-lg transition text-white hover:text-white"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="overflow-y-auto max-h-[calc(95vh-140px)] bg-[#e1e4eb]">
          <div className="p-6 space-y-8">
            {/* Section 1: COC General Information */}
            <div className="bg-[#C0D0DF] rounded-xl p-6 border border-slate-300">
              <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                <FileText className="w-5 h-5" />
                COC General Information
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Client Name */}
                <div>
                  <label className="block text-base font-medium text-slate-700 mb-2 flex items-center gap-2">
                    <User className="w-4 h-4" />
                    Client Name *
                  </label>
                  <input
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    className="w-full px-4 py-3 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900 placeholder-slate-500"
                    placeholder="Enter client name"
                    required
                  />
                </div>

                {/* Project Name */}
                <div>
                  <label className="block text-base font-medium text-slate-700 mb-2 flex items-center gap-2">
                    <FileText className="w-4 h-4" />
                    Project Name
                  </label>
                  <input
                    type="text"
                    value={projectName}
                    onChange={(e) => setProjectName(e.target.value)}
                    className="w-full px-4 py-3 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900 placeholder-slate-500"
                    placeholder="Enter project name (optional)"
                  />
                </div>

                {/* Date Received */}
                <div>
                  <label className="block text-base font-medium text-slate-700 mb-2 flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    Date Received *
                  </label>
                  <input
                    type="date"
                    value={dateReceived}
                    onChange={(e) => setDateReceived(e.target.value)}
                    className="w-full px-4 py-3 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900"
                    required
                  />
                </div>

                {/* Date Required */}
                <div>
                  <label className="block text-base font-medium text-slate-700 mb-2 flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    Date Required
                  </label>
                  <input
                    type="date"
                    value={dateRequired}
                    onChange={(e) => setDateRequired(e.target.value)}
                    className="w-full px-4 py-3 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900"
                  />
                </div>
              </div>
            </div>

            {/* Section 2: Samples & Tests Matrix */}
            <div className="bg-[#C0D0DF] rounded-xl p-6 border border-slate-300">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                  <Plus className="w-5 h-5" />
                  Samples & Test Assignment
                </h3>
                <button
                  type="button"
                  onClick={addSample}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition flex items-center gap-2 font-medium shadow-lg"
                >
                  <Plus className="w-4 h-4" />
                  Add Sample
                </button>
              </div>

              {samples.length === 0 ? (
                <div className="text-center py-12 border-2 border-dashed border-slate-400 rounded-lg bg-white">
                  <Plus className="w-12 h-12 text-slate-500 mx-auto mb-3" />
                  <p className="text-slate-600 mb-4">No samples added yet</p>
                  <button
                    type="button"
                    onClick={addSample}
                    className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition font-medium shadow-lg"
                  >
                    Add Your First Sample
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {samples.map((sample, index) => (
                    <div
                      key={sample.id}
                      className="bg-white rounded-lg p-5 border border-slate-300 hover:border-blue-400 transition shadow-md"
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-blue-600 text-white rounded-lg flex items-center justify-center font-bold text-lg">
                            {sampleLetters[index % 26]}
                          </div>
                          <div>
                            <h4 className="font-semibold text-slate-900">Sample {index + 1}</h4>
                            <p className="text-sm text-slate-600">
                              {sample.sampleId || 'ID will be auto-generated'}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeSample(sample.id)}
                          className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition"
                          title="Remove sample"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                        {/* Water Sample Type */}
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-2">
                            Water Sample Type *
                          </label>
                          <select
                            value={sample.waterType}
                            onChange={(e) => updateSample(sample.id, 'waterType', e.target.value)}
                            className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900 text-base"
                            required
                          >
                            {waterTypes.map(type => (
                              <option key={type} value={type}>{type}</option>
                            ))}
                          </select>
                        </div>

                        {/* Category */}
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-2">
                            Category *
                          </label>
                          <select
                            value={sample.category}
                            onChange={(e) => updateSample(sample.id, 'category', e.target.value as 'Inlet' | 'Outlet')}
                            className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900 text-base"
                            required
                          >
                            <option value="Inlet">Inlet</option>
                            <option value="Outlet">Outlet</option>
                          </select>
                        </div>

                        {/* Collection Time */}
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-2 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            Collection Time *
                          </label>
                          <input
                            type="time"
                            value={sample.collectionTime}
                            onChange={(e) => updateSample(sample.id, 'collectionTime', e.target.value)}
                            className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900 text-base"
                            required
                          />
                        </div>

                        {/* Sample ID Preview */}
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-2">
                            Sample ID (Auto)
                          </label>
                          <div className="px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-base font-mono">
                            {sample.sampleId || generateSampleId(sample.waterType, index)}
                          </div>
                        </div>
                      </div>

                      {/* Test Assignment */}
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-3">
                          Assign Tests (Optional) <span className="text-slate-500">({sample.selectedTests.length} selected)</span>
                        </label>
                        <p className="text-sm text-slate-500 mb-2">Tests can be added later from the sample details page</p>
                        <div className="flex flex-wrap gap-2">
                          {testTypes.filter(tt => tt.isActive).map(test => (
                            <button
                              key={test.category}
                              type="button"
                              onClick={() => toggleTest(sample.id, test.category)}
                              className={`px-4 py-2 rounded-lg border-2 transition font-medium text-base ${
                                sample.selectedTests.includes(test.category)
                                  ? 'bg-blue-600 border-blue-600 text-white'
                                  : 'bg-white border-slate-300 text-slate-900 hover:border-blue-400'
                              }`}
                            >
                              {test.name}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Section 3: Action Footer */}
          <div className="sticky bottom-0 bg-white backdrop-blur-sm border-t border-slate-300 p-6 flex items-center justify-between">
            <div className="text-base text-slate-600">
              {samples.length > 0 ? (
                <span>
                  {samples.length} sample{samples.length !== 1 ? 's' : ''} • {' '}
                  {samples.reduce((sum, s) => sum + s.selectedTests.length, 0)} total test{samples.reduce((sum, s) => sum + s.selectedTests.length, 0) !== 1 ? 's' : ''}
                </span>
              ) : (
                <span>Add samples to continue</span>
              )}
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-3 border-2 border-slate-300 text-slate-700 rounded-lg hover:bg-slate-200 transition font-medium bg-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={samples.length === 0}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-bold disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
              >
                Create COC & Samples
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}