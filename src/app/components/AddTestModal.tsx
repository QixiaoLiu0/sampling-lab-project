import { useState } from 'react';
import { X, TestTube } from 'lucide-react';
import { useTestTypes } from '../contexts/TestTypesContext';

interface AddTestModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddTest: (testData: {
    testName: string;
    category: string;
    status: 'Pass' | 'Fail' | 'Warning';
  }) => void;
  sampleId: string | undefined;
}

export default function AddTestModal({ isOpen, onClose, onAddTest, sampleId }: AddTestModalProps) {
  const { testTypes } = useTestTypes();
  const [testName, setTestName] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState<'Pass' | 'Fail' | 'Warning'>('Pass');

  if (!isOpen) return null;

  // Get only active test types
  const activeTestTypes = testTypes.filter(tt => tt.isActive);

  // Set default category if not set
  if (!category && activeTestTypes.length > 0) {
    setCategory(activeTestTypes[0].category);
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!testName.trim()) {
      alert('Please fill in all required fields');
      return;
    }

    onAddTest({
      testName: testName.trim(),
      category: category,
      status
    });

    // Reset form
    setTestName('');
    setCategory('');
    setStatus('Pass');
  };

  const handleClose = () => {
    // Reset form
    setTestName('');
    setCategory('');
    setStatus('Pass');
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border-2 border-blue-300">
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-blue-500 to-purple-500 p-6 flex items-center justify-between rounded-t-2xl">
          <div className="flex items-center gap-3">
            <div className="bg-white/20 p-2 rounded-lg">
              <TestTube className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Add New Test</h2>
              <p className="text-sm text-white/90">Sample: {sampleId}</p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="text-white hover:bg-white/20 p-2 rounded-lg transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-3">
          {/* Test Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Test Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={testName}
              onChange={(e) => setTestName(e.target.value)}
              placeholder="e.g., ICP, IC, Alkalinity"
              className="w-full px-4 py-2.5 bg-white border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-400 outline-none transition"
              required
            />
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Test Category <span className="text-red-500">*</span>
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-4 py-2.5 bg-white border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-400 outline-none transition"
            >
              {activeTestTypes.map((tt) => (
                <option key={tt.category} value={tt.category}>
                  {tt.category}
                </option>
              ))}
            </select>
          </div>

          {/* Status */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Status <span className="text-red-500">*</span>
            </label>
            <div className="flex gap-4">
              {(['Pass', 'Warning', 'Fail'] as const).map((statusOption) => (
                <label
                  key={statusOption}
                  className="flex items-center gap-2 cursor-pointer"
                >
                  <input
                    type="radio"
                    name="status"
                    value={statusOption}
                    checked={status === statusOption}
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="w-4 h-4 text-blue-600"
                  />
                  <span className={`text-sm font-medium ${
                    statusOption === 'Pass' ? 'text-green-700' :
                    statusOption === 'Warning' ? 'text-yellow-700' :
                    'text-red-700'
                  }`}>
                    {statusOption}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={handleClose}
              className="flex-1 px-4 py-2.5 bg-gray-100 text-gray-700 font-medium rounded-lg hover:bg-gray-200 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-medium rounded-lg hover:from-blue-700 hover:to-purple-700 transition shadow-lg"
            >
              Add Test
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}