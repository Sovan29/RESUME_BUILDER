import React, { useState } from "react";
import { Briefcase, Loader2, Plus, Sparkles, Trash2 } from "lucide-react";
import {toast} from 'react-hot-toast'
import api from "../configs/api.js";
import { useSelector } from "react-redux"; 
const ExperienceForm = ({ data = [], onChange }) => {

  const {token} = useSelector(state => state.auth)
  const[generatingIndex, setIsGeneratingIndex] = useState(-1)

  const addExperience = () => {
    const newExperience = {
      company: "",
      role: "",   // ✅ fix
      start_date: "",
      end_date: "",
      description: "",
      is_current: false,
    };

    onChange([...data, newExperience]);
  };

  const removeExperience = (index) => {
    const updated = data.filter((_, i) => i !== index);
    onChange(updated);
  };

  const updateExperience = (index, field, value) => {
    const updated = [...data];
    updated[index] = { ...updated[index], [field]: value };
    onChange(updated);
  };

const generateDescription = async (index)=>{
  setIsGeneratingIndex(index)
  const experience =data[index]
 const prompt = `Enhance this job description: ${experience.description} for the role of ${experience.role} at ${experience.company}.`

  try {

    const {data} = await api.post(
      "/api/ai/enhance-job-description", 
      { userContent: prompt }, 
      { headers: { Authorization: `Bearer ${token}` } }
    );
    updateExperience(index,"description",data.enhancedContent)
      
  } catch (error) {
    toast.error( error.message);
  }finally {
    setIsGeneratingIndex(-1);
  }
} 

  return (
    <div className="space-y-4">  

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="flex items-center gap-2 text-lg font-semibold text-gray-900">
          <Briefcase className="w-4 h-4" />
            Professional Experience
          </h3>

          <p className="text-sm text-gray-500">
            Add your job experience
          </p>
        </div>

        <button
          type="button"
          onClick={addExperience}
          className="flex items-center gap-1 px-3 py-2 text-sm bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors"
        >
          <Plus className="h-4 w-4" />
          Add Experience
        </button>
      </div>

      {/* Empty State */}
      {data.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          <Briefcase className="w-12 h-12 mx-auto mb-3 text-gray-300" />
          <p>No work experience added yet.</p>
          <p className="text-sm">Click "Add Experience" to get started.</p>
        </div>
      ) : (
        <div className="space-y-4">

          {data.map((experience, index) => (
            <div
              key={index}
              className="p-4 border border-gray-200 rounded-lg space-y-3"
            >

              {/* Experience Header */}
              <div className="flex justify-between items-start">
                <h4 className="font-medium text-gray-800">
                  Experience #{index + 1}
                </h4>

                <button
                  type="button"
                  onClick={() => removeExperience(index)}
                  className="text-red-500 hover:text-red-700 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {/* Input Fields */}
              <div className="grid md:grid-cols-2 gap-3">

                <input
                  value={experience.company || ""}
                  onChange={(e) =>
                    updateExperience(index, "company", e.target.value)
                  }
                  type="text"
                  placeholder="Company Name"
                  className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                />

                <input
                  value={experience.role || ""}
                  onChange={(e) =>
                    updateExperience(index, "role", e.target.value)
                  
                  }
                  type="text"
                  placeholder="Job Title"
                  className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                />

                <input
                  value={experience.start_date || ""}
                  onChange={(e) =>
                    updateExperience(index, "start_date", e.target.value)
                  }
                  type="month"
                  className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                />

                <input
                  value={experience.end_date || ""}
                  onChange={(e) =>
                    updateExperience(index, "end_date", e.target.value)
                  }
                  type="month"
                  disabled={experience.is_current}
                  className="px-3 py-2 text-sm border border-gray-300 rounded-lg disabled:bg-gray-100 focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>

              {/* Current Job Checkbox */}
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={experience.is_current || false}
                  onChange={(e) =>
                    updateExperience(index, "is_current", e.target.checked)
                  }
                />
                <span className="text-sm text-gray-700">
                  Currently working here
                </span>
              </label>

              {/* Job Description */}
              <div className="space-y-2">

                <div className="flex items-center justify-between px-2 py-1 text-xs">

                  <label className="font-medium">
                    Job Description
                  </label>

                  <button
                 disabled={
                  generatingIndex === index ||
                  !experience.role ||
                  !experience.company
                }
                  onClick={()=>generateDescription(index)}
                    type="button"
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-purple-100 text-purple-700 rounded-md hover:bg-purple-200 hover:text-purple-900 transition-all duration-200"
                  >
                  {generatingIndex=== index ? (<Loader2 className="h-4 w-4 animate-spin"/>):(<Sparkles className="w-3 h-3" />)}

                    Enhance with AI
                  </button>

                </div>

                <textarea
                  value={experience.description || ""}
                  onChange={(e) =>
                    updateExperience(index, "description", e.target.value)
                  }
                  rows={4}
                  className="w-full text-sm px-3 py-2 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none"
                  placeholder="Describe your responsibilities..."
                />

              </div>

            </div>
          ))}

        </div>
      )}
    </div>
  );
};

export default ExperienceForm;