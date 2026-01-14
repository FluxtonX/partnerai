import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';

const CostTypeDropdown = ({ value, onChange, disabled }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const costTypes = [
    { value: 'Labor + Material', label: 'Labor + Material', color: 'text-purple-700' },
    { value: 'Material', label: 'Material', color: 'text-blue-700' },
    { value: 'Labor', label: 'Labor', color: 'text-orange-700' },
    { value: 'Equipment', label: 'Equipment', color: 'text-green-700' },
    { value: 'Subcontractor', label: 'Subcontractor', color: 'text-indigo-700' }
  ];

  const selectedType = costTypes.find(type => type.value === value) || costTypes[0];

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
        Cost Type
      </label>
      
      <button
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none transition-all bg-white ${
          isOpen ? 'border-primary-500' : 'border-neutral-200'
        } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:border-neutral-300'} flex items-center justify-between`}
      >
        <span className={`font-medium ${selectedType.color}`}>{selectedType.label}</span>
        <ChevronDown className={`w-5 h-5 text-neutral-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && !disabled && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)} />
          <div className="absolute z-20 w-full mt-2 bg-white border-2 border-neutral-200 rounded-xl shadow-xl overflow-hidden">
            {costTypes.map((type) => (
              <button
                key={type.value}
                type="button"
                onClick={() => {
                  onChange(type.value);
                  setIsOpen(false);
                }}
                className={`w-full px-4 py-2.5 text-left font-medium transition-colors ${
                  type.value === value 
                    ? 'bg-primary-50 text-primary-700' 
                    : `${type.color} hover:bg-neutral-50`
                }`}
              >
                {type.label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default CostTypeDropdown;