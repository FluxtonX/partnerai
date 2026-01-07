import React, { useState } from 'react';
import { X, Sparkles, Loader2, CheckCircle } from 'lucide-react';

const AIEstimateModal = ({ isOpen, onClose, projectName, onEstimateGenerated }) => {
  const [step, setStep] = useState(1); // 1: Input, 2: Generating, 3: Result
  const [formData, setFormData] = useState({
    projectType: 'kitchen-renovation',
    squareFootage: '',
    scope: {
      demolition: true,
      cabinets: true,
      countertops: true,
      plumbing: true,
      electrical: true,
      flooring: false,
      painting: false,
      appliances: false
    },
    budgetLevel: 'standard',
    additionalDetails: ''
  });
  const [generatedEstimate, setGeneratedEstimate] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const projectTypes = [
    { value: 'kitchen-renovation', label: 'Kitchen Renovation' },
    { value: 'bathroom-remodel', label: 'Bathroom Remodel' },
    { value: 'addition', label: 'Home Addition' },
    { value: 'deck', label: 'Deck Construction' },
    { value: 'basement-finish', label: 'Basement Finishing' },
    { value: 'roofing', label: 'Roofing' },
    { value: 'siding', label: 'Siding' },
    { value: 'custom', label: 'Custom Project' }
  ];

  const budgetLevels = [
    { value: 'economy', label: 'Economy', description: 'Budget-friendly materials' },
    { value: 'standard', label: 'Standard', description: 'Quality mid-range materials' },
    { value: 'premium', label: 'Premium', description: 'High-end materials & finishes' }
  ];

  const handleGenerate = async () => {
    setIsGenerating(true);
    setStep(2);

    try {
      // Call your AI API here (OpenAI, Anthropic, or custom model)
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': process.env.REACT_APP_ANTHROPIC_API_KEY,
          'anthropic-version': '2023-06-01'
        },
        body: JSON.stringify({
          model: 'claude-3-5-sonnet-20241022',
          max_tokens: 2000,
          messages: [{
            role: 'user',
            content: `Generate a detailed construction estimate for: ${projectName}

Project Type: ${formData.projectType}
Square Footage: ${formData.squareFootage} sqft
Budget Level: ${formData.budgetLevel}
Scope of Work: ${Object.keys(formData.scope).filter(k => formData.scope[k]).join(', ')}
Additional Details: ${formData.additionalDetails}

Please provide:
1. Detailed line items with quantities and costs
2. Labor costs
3. Material costs
4. Any permits or fees
5. Total estimate

Format as JSON array with structure:
[
  { "item": "Item name", "quantity": 1, "unit": "EA", "unitCost": 100, "costType": "Labor + Material", "builderCost": 100, "markup": 20, "clientCost": 120 }
]`
          }]
        })
      });

      const data = await response.json();
      
      // Parse AI response
      const content = data.content[0].text;
      const jsonMatch = content.match(/\[[\s\S]*\]/);
      
      if (jsonMatch) {
        const items = JSON.parse(jsonMatch[0]);
        setGeneratedEstimate(items);
        setStep(3);
      } else {
        throw new Error('Could not parse AI response');
      }
    } catch (error) {
      console.error('Error generating estimate:', error);
      
      // Fallback: Use template-based estimate
      const templateEstimate = generateTemplateEstimate(formData);
      setGeneratedEstimate(templateEstimate);
      setStep(3);
    } finally {
      setIsGenerating(false);
    }
  };

  // Template-based estimate generator (fallback or for testing)
  const generateTemplateEstimate = (data) => {
    const sqft = parseFloat(data.squareFootage) || 200;
    const multiplier = data.budgetLevel === 'economy' ? 1 : data.budgetLevel === 'premium' ? 1.5 : 1.2;
    
    const items = [];
    
    if (data.scope.demolition) {
      items.push({
        item: 'Demolition and Disposal',
        quantity: 1,
        unit: 'LS',
        unitCost: sqft * 3 * multiplier,
        costType: 'Labor',
        builderCost: sqft * 3 * multiplier,
        markup: 0,
        clientCost: sqft * 3 * multiplier
      });
    }
    
    if (data.scope.cabinets) {
      items.push({
        item: 'Custom Cabinets (Upper)',
        quantity: 8,
        unit: 'LF',
        unitCost: 150 * multiplier,
        costType: 'Material',
        builderCost: 1200 * multiplier,
        markup: 25,
        clientCost: 1200 * multiplier * 1.25
      });
      items.push({
        item: 'Custom Cabinets (Lower)',
        quantity: 12,
        unit: 'LF',
        unitCost: 200 * multiplier,
        costType: 'Material',
        builderCost: 2400 * multiplier,
        markup: 25,
        clientCost: 2400 * multiplier * 1.25
      });
    }
    
    if (data.scope.countertops) {
      const countertopType = data.budgetLevel === 'economy' ? 'Laminate' : 
                            data.budgetLevel === 'premium' ? 'Granite' : 'Quartz';
      items.push({
        item: `${countertopType} Countertops`,
        quantity: sqft * 0.15,
        unit: 'SF',
        unitCost: data.budgetLevel === 'economy' ? 40 : data.budgetLevel === 'premium' ? 100 : 75,
        costType: 'Labor + Material',
        builderCost: sqft * 0.15 * (data.budgetLevel === 'economy' ? 40 : data.budgetLevel === 'premium' ? 100 : 75),
        markup: 20,
        clientCost: sqft * 0.15 * (data.budgetLevel === 'economy' ? 40 : data.budgetLevel === 'premium' ? 100 : 75) * 1.2
      });
    }
    
    if (data.scope.plumbing) {
      items.push({
        item: 'Plumbing Work',
        quantity: 1,
        unit: 'LS',
        unitCost: 1500 * multiplier,
        costType: 'Subcontractor',
        builderCost: 1500 * multiplier,
        markup: 15,
        clientCost: 1500 * multiplier * 1.15
      });
    }
    
    if (data.scope.electrical) {
      items.push({
        item: 'Electrical Work',
        quantity: 1,
        unit: 'LS',
        unitCost: 1200 * multiplier,
        costType: 'Subcontractor',
        builderCost: 1200 * multiplier,
        markup: 15,
        clientCost: 1200 * multiplier * 1.15
      });
    }
    
    if (data.scope.flooring) {
      items.push({
        item: 'Tile Flooring Installation',
        quantity: sqft * 0.8,
        unit: 'SF',
        unitCost: data.budgetLevel === 'economy' ? 5 : data.budgetLevel === 'premium' ? 12 : 8,
        costType: 'Labor + Material',
        builderCost: sqft * 0.8 * (data.budgetLevel === 'economy' ? 5 : data.budgetLevel === 'premium' ? 12 : 8),
        markup: 20,
        clientCost: sqft * 0.8 * (data.budgetLevel === 'economy' ? 5 : data.budgetLevel === 'premium' ? 12 : 8) * 1.2
      });
    }
    
    if (data.scope.painting) {
      items.push({
        item: 'Interior Painting',
        quantity: sqft * 2,
        unit: 'SF',
        unitCost: 2 * multiplier,
        costType: 'Labor + Material',
        builderCost: sqft * 2 * 2 * multiplier,
        markup: 15,
        clientCost: sqft * 2 * 2 * multiplier * 1.15
      });
    }
    
    // Add permits and fees
    items.push({
      item: 'Permits and Fees',
      quantity: 1,
      unit: 'LS',
      unitCost: 500,
      costType: 'Material',
      builderCost: 500,
      markup: 0,
      clientCost: 500
    });
    
    return items;
  };

  const handleUseEstimate = () => {
    onEstimateGenerated(generatedEstimate);
    onClose();
  };

  const totalClientCost = generatedEstimate?.reduce((sum, item) => sum + (item.clientCost || 0), 0) || 0;

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-neutral-900/50 backdrop-blur-sm z-40"
        onClick={step !== 2 ? onClose : undefined}
      />

      {/* Modal */}
      <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col">
          {/* Header */}
          <div className="px-6 py-4 border-b border-neutral-200 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-neutral-900">AI Estimate Generator</h2>
                <p className="text-sm text-neutral-600 mt-0.5">{projectName}</p>
              </div>
            </div>
            {step !== 2 && (
              <button
                onClick={onClose}
                className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-neutral-100 transition-colors"
              >
                <X className="w-5 h-5 text-neutral-600" />
              </button>
            )}
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6">
            {step === 1 && (
              <div className="space-y-6">
                {/* Project Type */}
                <div>
                  <label className="block text-sm font-semibold text-neutral-900 mb-2">
                    Project Type
                  </label>
                  <select
                    value={formData.projectType}
                    onChange={(e) => setFormData({ ...formData, projectType: e.target.value })}
                    className="w-full px-4 py-2 border border-neutral-200 rounded-lg focus:border-primary-500 focus:outline-none"
                  >
                    {projectTypes.map(type => (
                      <option key={type.value} value={type.value}>{type.label}</option>
                    ))}
                  </select>
                </div>

                {/* Square Footage */}
                <div>
                  <label className="block text-sm font-semibold text-neutral-900 mb-2">
                    Square Footage
                  </label>
                  <input
                    type="number"
                    value={formData.squareFootage}
                    onChange={(e) => setFormData({ ...formData, squareFootage: e.target.value })}
                    placeholder="Enter square footage"
                    className="w-full px-4 py-2 border border-neutral-200 rounded-lg focus:border-primary-500 focus:outline-none"
                  />
                </div>

                {/* Scope of Work */}
                <div>
                  <label className="block text-sm font-semibold text-neutral-900 mb-3">
                    Scope of Work
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {Object.keys(formData.scope).map(key => (
                      <label key={key} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formData.scope[key]}
                          onChange={(e) => setFormData({
                            ...formData,
                            scope: { ...formData.scope, [key]: e.target.checked }
                          })}
                          className="w-4 h-4 text-primary-600 rounded"
                        />
                        <span className="text-sm text-neutral-700 capitalize">
                          {key.replace(/([A-Z])/g, ' $1').trim()}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Budget Level */}
                <div>
                  <label className="block text-sm font-semibold text-neutral-900 mb-3">
                    Budget Level
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    {budgetLevels.map(level => (
                      <button
                        key={level.value}
                        onClick={() => setFormData({ ...formData, budgetLevel: level.value })}
                        className={`p-4 rounded-xl border-2 text-left transition-all ${
                          formData.budgetLevel === level.value
                            ? 'border-primary-500 bg-primary-50'
                            : 'border-neutral-200 hover:border-neutral-300'
                        }`}
                      >
                        <div className="font-semibold text-neutral-900 mb-1">
                          {level.label}
                        </div>
                        <div className="text-xs text-neutral-600">
                          {level.description}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Additional Details */}
                <div>
                  <label className="block text-sm font-semibold text-neutral-900 mb-2">
                    Additional Details (Optional)
                  </label>
                  <textarea
                    value={formData.additionalDetails}
                    onChange={(e) => setFormData({ ...formData, additionalDetails: e.target.value })}
                    placeholder="Any specific requirements or details..."
                    rows="3"
                    className="w-full px-4 py-2 border border-neutral-200 rounded-lg focus:border-primary-500 focus:outline-none resize-none"
                  />
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="text-center py-12">
                <Loader2 className="w-16 h-16 text-primary-600 animate-spin mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-neutral-900 mb-2">
                  Generating Your Estimate...
                </h3>
                <p className="text-neutral-600">
                  AI is analyzing your project requirements
                </p>
              </div>
            )}

            {step === 3 && generatedEstimate && (
              <div className="space-y-6">
                <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-center gap-3">
                  <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0" />
                  <div>
                    <p className="font-semibold text-green-900">Estimate Generated!</p>
                    <p className="text-sm text-green-700">Review and edit before saving</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="font-semibold text-neutral-900">Line Items ({generatedEstimate.length})</h3>
                  <div className="border border-neutral-200 rounded-xl overflow-hidden">
                    <div className="max-h-64 overflow-y-auto">
                      {generatedEstimate.map((item, index) => (
                        <div key={index} className="px-4 py-3 border-b border-neutral-200 last:border-0">
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <p className="font-medium text-neutral-900">{item.item}</p>
                              <p className="text-sm text-neutral-600">
                                {item.quantity} {item.unit} × ${item.unitCost.toFixed(2)}
                              </p>
                            </div>
                            <p className="font-semibold text-primary-600">
                              ${item.clientCost.toFixed(2)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="px-4 py-3 bg-neutral-50 border-t-2 border-neutral-200">
                      <div className="flex items-center justify-between">
                        <p className="font-semibold text-neutral-900">Total Estimate</p>
                        <p className="text-2xl font-bold text-primary-600">
                          ${totalClientCost.toFixed(2)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-neutral-200 flex items-center justify-end gap-3">
            {step === 1 && (
              <>
                <button
                  onClick={onClose}
                  className="px-4 py-2 text-neutral-700 font-semibold rounded-lg hover:bg-neutral-100 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleGenerate}
                  disabled={!formData.squareFootage}
                  className="px-6 py-2 bg-gradient-to-r from-primary-500 to-primary-600 text-white font-semibold rounded-lg shadow-primary hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Generate Estimate</span>
                </button>
              </>
            )}
            {step === 3 && (
              <>
                <button
                  onClick={() => setStep(1)}
                  className="px-4 py-2 text-neutral-700 font-semibold rounded-lg hover:bg-neutral-100 transition-colors"
                >
                  Back
                </button>
                <button
                  onClick={handleUseEstimate}
                  className="px-6 py-2 bg-gradient-to-r from-primary-500 to-primary-600 text-white font-semibold rounded-lg shadow-primary hover:shadow-lg transition-all"
                >
                  Use This Estimate
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default AIEstimateModal;