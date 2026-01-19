import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Plus } from 'lucide-react';

const UnitDropdown = ({ value, onChange, disabled }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customUnit, setCustomUnit] = useState('');
  const dropdownRef = useRef(null);

  const predefinedUnits = [
    // Core
    { value: 'EA', label: 'EA', description: 'Each' },
    { value: 'LS', label: 'LS', description: 'Lump Sum' },
    { value: 'HR', label: 'HR', description: 'Hour' },
    { value: 'DAY', label: 'DAY', description: 'Day' },
    { value: 'WK', label: 'WK', description: 'Week' },
    { value: 'MO', label: 'MO', description: 'Month' },

    // Area
    { value: 'SF', label: 'SF', description: 'Square Foot' },
    { value: 'SY', label: 'SY', description: 'Square Yard' },
    { value: 'SM', label: 'SM', description: 'Square Meter' },
    { value: 'AC', label: 'AC', description: 'Acre' },

    // Length
    { value: 'RFT', label: 'RFT', description: 'Running Foot' },
    { value: 'M', label: 'M', description: 'Meter' },
    { value: 'CM', label: 'CM', description: 'Centimeter' },
    { value: 'IN', label: 'IN', description: 'Inch' },
    { value: 'FT', label: 'FT', description: 'Foot' },
    { value: 'YD', label: 'YD', description: 'Yard' },

    // Volume
    { value: 'CFT', label: 'CFT', description: 'Cubic Foot' },
    { value: 'CY', label: 'CY', description: 'Cubic Yard' },
    { value: 'CBM', label: 'CBM', description: 'Cubic Meter' },
    { value: 'L', label: 'L', description: 'Liter' },
    { value: 'GAL', label: 'GAL', description: 'Gallon' },

    // Weight
    { value: 'LB', label: 'LB', description: 'Pound' },
    { value: 'KG', label: 'KG', description: 'Kilogram' },
    { value: 'MT', label: 'MT', description: 'Metric Ton' },
    { value: 'TON', label: 'TON', description: 'Ton' },

    // Material
    { value: 'BAG', label: 'BAG', description: 'Bag' },
    { value: 'ROLL', label: 'ROLL', description: 'Roll' },
    { value: 'SHEET', label: 'SHEET', description: 'Sheet' },
    { value: 'PANEL', label: 'PANEL', description: 'Panel' },
    { value: 'BOX', label: 'BOX', description: 'Box' },
    { value: 'BUNDLE', label: 'BUNDLE', description: 'Bundle' },
    { value: 'PALLET', label: 'PALLET', description: 'Pallet' },

    // Labor / Service
    { value: 'JOB', label: 'JOB', description: 'Job' },
    { value: 'VISIT', label: 'VISIT', description: 'Visit' },
    { value: 'SHIFT', label: 'SHIFT', description: 'Shift' },
    { value: 'CREW', label: 'CREW', description: 'Crew' },
  ];

  // Check if current value is a custom unit (not in predefined list)
  const isCustomUnit = !predefinedUnits.find(unit => unit.value === value);
  
  const selectedUnit = predefinedUnits.find(unit => unit.value === value) || {
    value: value,
    label: value,
    description: 'Custom Unit'
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
        setShowCustomInput(false);
        setCustomUnit('');
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleCustomUnitSubmit = () => {
    if (customUnit.trim()) {
      onChange(customUnit.trim().toUpperCase());
      setIsOpen(false);
      setShowCustomInput(false);
      setCustomUnit('');
    }
  };

  return (
    <div ref={dropdownRef} className="relative">
      <label className="block text-sm font-medium text-neutral-700 mb-2">
        Unit {isCustomUnit && <span className="text-xs text-primary-600">(Custom)</span>}
      </label>
      
      <button
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none transition-all bg-white ${
          isOpen ? 'border-primary-500' : 'border-neutral-200'
        } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:border-neutral-300'} flex items-center justify-between`}
      >
        <div className="text-left">
          <span className="font-bold text-neutral-900">{selectedUnit.label}</span>
          <span className="text-sm text-neutral-500 ml-2">({selectedUnit.description})</span>
        </div>
        <ChevronDown className={`w-5 h-5 text-neutral-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && !disabled && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => {
            setIsOpen(false);
            setShowCustomInput(false);
            setCustomUnit('');
          }} />
          <div className="absolute z-20 w-full mt-2 bg-white border-2 border-neutral-200 rounded-xl shadow-xl overflow-hidden max-h-64 overflow-y-auto">
            {/* Custom Unit Input */}
            {showCustomInput ? (
              <div className="p-3 border-b-2 border-neutral-200 bg-primary-50">
                <label className="block text-xs font-medium text-neutral-700 mb-1">
                  Enter Custom Unit
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={customUnit}
                    onChange={(e) => setCustomUnit(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        handleCustomUnitSubmit();
                      }
                    }}
                    placeholder="e.g., SQM, PIECE"
                    className="flex-1 px-3 py-2 border-2 border-neutral-200 rounded-lg focus:border-primary-500 focus:outline-none text-sm"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={handleCustomUnitSubmit}
                    className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 text-sm font-medium"
                  >
                    Add
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowCustomInput(true)}
                className="w-full px-4 py-2.5 text-left transition-colors bg-primary-50 hover:bg-primary-100 text-primary-700 font-semibold border-b-2 border-neutral-200 flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                <span>Add Custom Unit</span>
              </button>
            )}

            {/* Predefined Units */}
            {predefinedUnits.map((unit) => (
              <button
                key={unit.value}
                type="button"
                onClick={() => {
                  onChange(unit.value);
                  setIsOpen(false);
                  setShowCustomInput(false);
                }}
                className={`w-full px-4 py-2.5 text-left transition-colors ${
                  unit.value === value 
                    ? 'bg-primary-50 text-primary-700 font-semibold' 
                    : 'text-neutral-700 hover:bg-neutral-50'
                }`}
              >
                <span className="font-bold">{unit.label}</span>
                <span className="text-sm text-neutral-500 ml-2">({unit.description})</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default UnitDropdown;