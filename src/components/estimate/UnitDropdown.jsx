import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';

const UnitDropdown = ({ value, onChange, disabled }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const units = [
    { value: 'EA', label: 'EA', description: 'Each' },
    { value: 'CY', label: 'CY', description: 'Cubic Yard' },
    { value: 'TON', label: 'TON', description: 'Ton' },
    { value: 'SF', label: 'SF', description: 'Square Foot' },
    { value: 'LF', label: 'LF', description: 'Linear Foot' },
    { value: 'SY', label: 'SY', description: 'Square Yard' },
    { value: 'LB', label: 'LB', description: 'Pound' },
    { value: 'GAL', label: 'GAL', description: 'Gallon' },
    { value: 'HR', label: 'HR', description: 'Hour' },
    { value: 'KG', label: 'KG', description: 'Kilogram' },
    { value: 'DAY', label: 'DAY', description: 'Day' }
  ];

  const selectedUnit = units.find(unit => unit.value === value) || units[0];

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div ref={dropdownRef} className="relative">
      <label className="block text-sm font-medium text-neutral-700 mb-2">
        Unit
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
          <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)} />
          <div className="absolute z-20 w-full mt-2 bg-white border-2 border-neutral-200 rounded-xl shadow-xl overflow-hidden max-h-64 overflow-y-auto">
            {units.map((unit) => (
              <button
                key={unit.value}
                type="button"
                onClick={() => {
                  onChange(unit.value);
                  setIsOpen(false);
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