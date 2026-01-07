import React from 'react';
import { FileText, DollarSign, Users, User, Mail, Phone, MapPin, Plus } from 'lucide-react';

const ProjectOverview = ({ project, onClick, onAddClient }) => {
  return (
    <div className="grid lg:grid-cols-2 gap-6">
      {/* Client Details Card - NEW */}
      <div className="bg-white rounded-2xl border border-neutral-200 p-8">
        <h3 className="text-lg font-bold text-neutral-900 mb-6">Client details</h3>
        
        {project?.clients ? (
          // Has Client - Show Details
          <div className="space-y-6">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-600 rounded-full flex items-center justify-center text-white font-bold text-2xl">
                {project.clients.name?.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1">
                <h4 className="text-xl font-bold text-neutral-900 mb-2">
                  {project.clients.name}
                </h4>
                {project.clients.email && (
                  <div className="flex items-center gap-2 text-sm text-neutral-600 mb-1">
                    <Mail className="w-4 h-4" />
                    <a 
                      href={`mailto:${project.clients.email}`}
                      className="hover:text-primary-600 transition-colors"
                    >
                      {project.clients.email}
                    </a>
                  </div>
                )}
                {project.clients.phone && (
                  <div className="flex items-center gap-2 text-sm text-neutral-600 mb-1">
                    <Phone className="w-4 h-4" />
                    <a 
                      href={`tel:${project.clients.phone}`}
                      className="hover:text-primary-600 transition-colors"
                    >
                      {project.clients.phone}
                    </a>
                  </div>
                )}
                {project.clients.address && (
                  <div className="flex items-center gap-2 text-sm text-neutral-600">
                    <MapPin className="w-4 h-4" />
                    <span>{project.clients.address}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="flex gap-3 pt-4 border-t border-neutral-200">
              <button
                onClick={onAddClient}
                className="flex-1 px-4 py-2 bg-neutral-100 hover:bg-neutral-200 text-neutral-900 font-semibold rounded-xl transition-colors"
              >
                Change Client
              </button>
              <button
                onClick={() => window.location.href = `/clients/${project.clients.id}`}
                className="flex-1 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white font-semibold rounded-xl transition-colors"
              >
                View Profile
              </button>
            </div>
          </div>
        ) : (
          // No Client - Show Empty State
          <div className="flex flex-col items-center justify-center py-12">
            <div className="w-16 h-16 bg-neutral-100 rounded-2xl flex items-center justify-center mb-6">
              <Users className="w-8 h-8 text-neutral-400" />
            </div>
            
            <h4 className="text-xl font-bold text-neutral-900 mb-2">Client details</h4>
            <p className="text-neutral-600 text-center mb-8 max-w-md">
              Add client information to keep track of who you're working with and stay organized.
            </p>
            
            <button 
              onClick={onAddClient}
              className="px-6 py-3 bg-neutral-100 hover:bg-neutral-200 text-neutral-900 font-semibold rounded-xl transition-colors inline-flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Add client
            </button>
          </div>
        )}
      </div>

      {/* Estimates Card - ORIGINAL */}
      <div className="bg-white rounded-2xl border border-neutral-200 p-8">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-neutral-900">Estimates</h3>
          <span className="px-3 py-1 bg-neutral-100 text-neutral-600 rounded-lg text-sm font-semibold">
            0
          </span>
        </div>
        
        <div className="flex flex-col items-center justify-center py-12">
          <div className="w-16 h-16 bg-gradient-to-br from-secondary-100 to-secondary-200 rounded-2xl flex items-center justify-center mb-6">
            <FileText className="w-8 h-8 text-secondary-600" />
          </div>
          
          <h4 className="text-xl font-bold text-neutral-900 mb-2">AI-powered estimates</h4>
          <p className="text-neutral-600 text-center mb-8 max-w-md">
            Quickly create detailed, professional proposals and impress your customers with speed and accuracy.
          </p>
          
          <button 
            className="px-6 py-3 bg-neutral-100 hover:bg-neutral-200 text-neutral-900 font-semibold rounded-xl transition-colors"
            onClick={onClick}
          >
            Create Estimate
          </button>
        </div>
      </div>

      {/* Documents Card - ORIGINAL */}
      <div className="bg-white rounded-2xl border border-neutral-200 p-8">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-neutral-900">Documents</h3>
          <span className="px-3 py-1 bg-neutral-100 text-neutral-600 rounded-lg text-sm font-semibold">
            0
          </span>
        </div>
        
        <div className="flex flex-col items-center justify-center py-12">
          <div className="w-16 h-16 bg-gradient-to-br from-error/10 to-error/20 rounded-2xl flex items-center justify-center mb-6">
            <FileText className="w-8 h-8 text-error" />
          </div>
          
          <h4 className="text-xl font-bold text-neutral-900 mb-2">Project documents</h4>
          <p className="text-neutral-600 text-center mb-8 max-w-md">
            Create and organize project documents, contracts, and notes in one place.
          </p>
          
          <button className="px-6 py-3 bg-neutral-100 hover:bg-neutral-200 text-neutral-900 font-semibold rounded-xl transition-colors">
            Create document
          </button>
        </div>
      </div>

      {/* Invoices Card - ORIGINAL */}
      <div className="bg-white rounded-2xl border border-neutral-200 p-8">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-neutral-900">Invoices</h3>
          <span className="px-3 py-1 bg-neutral-100 text-neutral-600 rounded-lg text-sm font-semibold">
            0
          </span>
        </div>
        
        <div className="flex flex-col items-center justify-center py-12">
          <div className="w-16 h-16 bg-gradient-to-br from-success/10 to-success/20 rounded-2xl flex items-center justify-center mb-6">
            <DollarSign className="w-8 h-8 text-success" />
          </div>
          
          <h4 className="text-xl font-bold text-neutral-900 mb-2">Get paid with invoices</h4>
          <p className="text-neutral-600 text-center mb-8 max-w-md">
            Send professional invoices, track payments, and make billing effortless.
          </p>
          
          <button className="px-6 py-3 bg-neutral-100 hover:bg-neutral-200 text-neutral-900 font-semibold rounded-xl transition-colors">
            Create invoice
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProjectOverview;