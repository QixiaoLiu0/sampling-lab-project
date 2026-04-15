import { useState } from 'react';
import { X } from 'lucide-react';

interface Sample {
  id: string;
  sampleLetter: string;
  type: string;
  collectionTime: string;
  status: 'Completed' | 'Testing' | 'Pending';
  cocNumber: string;
  category?: 'Inlet' | 'Outlet';
}

interface AddSampleModalProps {
  onClose: () => void;
  onAdd: (sample: Sample) => void;
  cocNumber: string;
  existingSampleCount: number;
  existingSamples: Sample[];
}

const waterTypes = [
  'Drinking Water',
  'Wastewater',
  'Surface Water',
  'Groundwater',
  'Industrial Effluent',
  'Process Water',
  'Distribution',
  'Effluent'
];

const waterTypeAbbreviations: { [key: string]: string } = {
  'Drinking Water': 'DW',
  'Wastewater': 'WW',
  'Surface Water': 'SW',
  'Groundwater': 'GW',
  'Industrial Effluent': 'IE',
  'Process Water': 'PW',
  'Distribution': 'DIS',
  'Effluent': 'EF'
};

const sampleLetters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export default function AddSampleModal({ onClose, onAdd, cocNumber, existingSampleCount, existingSamples }: AddSampleModalProps) {
  const [sampleType, setSampleType] = useState('Drinking Water');
  const [category, setCategory] = useState<'Inlet' | 'Outlet'>('Inlet');
  const [collectionTime, setCollectionTime] = useState(
    new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })
  );

  const generateSampleId = (type: string) => {
    const abbr = waterTypeAbbreviations[type] || 'XX';
    // Count existing samples of the same type in this COC
    const sameTypeSamples = existingSamples.filter(s => s.type === type);
    const num = String(sameTypeSamples.length + 1).padStart(2, '0');
    return `S_${abbr}_${num}`;
  };

  const getSampleLetter = (index: number) => {
    if (index < 26) {
      return sampleLetters[index];
    } else {
      // For more than 26 samples, use AA, AB, AC, etc.
      const firstLetter = sampleLetters[Math.floor(index / 26) - 1];
      const secondLetter = sampleLetters[index % 26];
      return `${firstLetter}${secondLetter}`;
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const newSample: Sample = {
      id: generateSampleId(sampleType),
      sampleLetter: getSampleLetter(existingSampleCount),
      type: sampleType,
      collectionTime: collectionTime,
      status: 'Pending',
      cocNumber: cocNumber,
      category: category
    };

    onAdd(newSample);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl max-w-md w-full">
        {/* Header */}
        <div className="border-b border-gray-200 p-6 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">Add New Sample</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-3">
          {/* Sample Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Water Sample Type *
            </label>
            <select
              value={sampleType}
              onChange={(e) => setSampleType(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            >
              {waterTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Category *
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as 'Inlet' | 'Outlet')}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            >
              <option value="Inlet">Inlet</option>
              <option value="Outlet">Outlet</option>
            </select>
          </div>

          {/* Collection Time */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Collection Time *
            </label>
            <input
              type="time"
              value={collectionTime.replace(/\s?(AM|PM)$/i, '')}
              onChange={(e) => {
                const time = e.target.value;
                const [hours, minutes] = time.split(':');
                const hour = parseInt(hours);
                const isPM = hour >= 12;
                const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
                setCollectionTime(`${displayHour}:${minutes} ${isPM ? 'PM' : 'AM'}`);
              }}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          {/* Preview */}
          <div className="bg-blue-50 rounded-lg p-4">
            <h3 className="text-sm font-medium text-gray-900 mb-2">Sample Preview</h3>
            <div className="space-y-1 text-sm text-gray-600">
              <div className="flex justify-between">
                <span>Sample ID:</span>
                <span className="font-mono font-medium text-gray-900">
                  {generateSampleId(sampleType)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Sample Letter:</span>
                <span className="font-medium text-gray-900">
                  Sample {getSampleLetter(existingSampleCount)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>COC Number:</span>
                <span className="font-medium text-gray-900">{cocNumber}</span>
              </div>
              <div className="flex justify-between">
                <span>Status:</span>
                <span className="px-2 py-0.5 bg-gray-100 text-gray-700 rounded-full text-xs font-medium">
                  Pending
                </span>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              Add Sample
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}