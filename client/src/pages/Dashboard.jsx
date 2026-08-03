import {
  FilePenIcon,
  PencilIcon,
  PlusIcon,
  TrashIcon,
  UploadCloudIcon,
  UploadCloud,
  XIcon,
  LoaderCircleIcon,
} from "lucide-react";
import React, { useEffect, useState } from "react";
import { dummyResumeData } from "../assets /assets";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import api from "/src/configs/api.js";
import toast from "react-hot-toast";
import pdfToText from "react-pdftotext";

const Dashboard = () => {
  const { user, token } = useSelector((state) => state.auth);

  const colors = ["#9333ea", "#d97706", "#dc2626", "#0284c7", "#16a34a"];

  const [allResume, setAllResume] = useState([]);
  const [showCreateResume, setShowCreateResume] = useState(false);
  const [showUploadResume, setShowUploadResume] = useState(false);
  const [editResumeId, setEditResumeId] = useState("");
  const [title, setTitle] = useState("");
  const [resume, setResume] = useState(null);

  const [isLoading, setIsLoading] = useState(false);

  const navigate = useNavigate();

  const loadAllResumes = async () => {
    try {
      const { data } = await api.get("/api/user/resumes", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setAllResume(data.resumes); // also fix this (see below)
    } catch (error) {
      toast.error(error?.response?.data?.message || error.message);
    }
  };

  ////////////////////////////
  const createResume = async (event) => {
    try {
      event.preventDefault();
      const { data } = await api.post(
        "/api/resume/create",
        { title },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setAllResume((prev) => [...prev, data.resume]); // also fix this
      toast.success("Resume created successfully ");
      setTitle("");
      setShowCreateResume(false);
      navigate(`/app/builder/${data.resume._id}`);
    } catch (error) {
      toast.error(error?.response?.data?.message || error.message);
    }
  };

  ////////////////////////////////////////////////////////
  const uploadResume = async (event) => {
    event.preventDefault();
    setIsLoading(true);
    try {
      const resumeText = await pdfToText(resume);

      const { data } = await api.post(
        "/api/ai/upload-resume",
        { title, resumeText },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setTitle("");
      setResume(null);
      setShowUploadResume(false);
      navigate(`/app/builder/${data.resumeId}`);
    } catch (error) {
      toast.error(error?.response?.data?.message || error.message);
    }
    setIsLoading(false);
  };
//////////////////////////////////////////editTitle
  const editTitle = async (event) => {
    try {
      event.preventDefault();
      const { data } = await api.put(
        `/api/resume/update`,{resumeId:editResumeId,resumeData:{title}},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },});
          setAllResume(allResume.map(resume=> resume._id === editResumeId ? {...resume,title}:resume))
          setTitle('')
          setEditResumeId('')
          toast.success(data.message)

    } catch (error) {
      toast.error(error?.response?.data?.message || error.message);
    }
    

    const updated = allResume.map((item) =>
      item._id === editResumeId ? { ...item, title } : item
    );

    setAllResume(updated);
    setEditResumeId("");
    setTitle("");
  };
  
  const handleFileChange = (e) => {
    setResume(e.target.files[0]);
  };
///////////////////////////////////////////deleteResume
  const deleteResume = async (resumeId) => {
    try {
      const confirmDelete = window.confirm(
        "Are you sure you want to delete this resume?"
      );
  
      if (confirmDelete) {
        const { data } = await api.delete(
          `/api/resume/delete/${resumeId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },});
             setAllResume(allResume.filter(resume=>resume._id !==resumeId))
             toast.success(data.message)
      }
    
    } catch (error) {
      toast.error(error?.response?.data?.message || error.message);
    }
  }

  useEffect(() => {
    loadAllResumes();
  }, []);

  return (
    <div>
      <div className="max-w-7xl mx-auto py-8 px-4">
        <p className="text-2xl font-medium mb-6 bg-gradient-to-r from-slate-600 to-slate-700 bg-clip-text text-transparent sm:hidden">
          Welcome, Sovan Dalui
        </p>

        {/* Buttons */}
        <div className="flex flex-col sm:flex-row gap-6">
          {/* Create Resume */}
          <button
            onClick={() => setShowCreateResume(true)}
            className="w-full sm:max-w-40 h-48 flex flex-col items-center justify-center rounded-lg gap-3 text-slate-600 border-2 border-dashed border-slate-300 bg-white hover:border-indigo-500 hover:shadow-lg transition-all duration-300 cursor-pointer group"
          >
            <PlusIcon className="size-12 p-3 bg-gradient-to-br from-indigo-300 to-indigo-500 text-white rounded-full group-hover:scale-110 transition-all" />
            <p className="text-sm group-hover:text-indigo-600">Create Resume</p>
          </button>

          {/* Upload Resume */}
          <button
            onClick={() => setShowUploadResume(true)}
            className="w-full sm:max-w-40 h-48 flex flex-col items-center justify-center rounded-lg gap-3 text-slate-600 border-2 border-dashed border-slate-300 bg-white hover:border-purple-500 hover:shadow-lg transition-all duration-300 cursor-pointer group"
          >
            <UploadCloudIcon className="size-12 p-3 bg-gradient-to-br from-purple-300 to-purple-500 text-white rounded-full group-hover:scale-110 transition-all" />
            <p className="text-sm group-hover:text-purple-600">
              Upload Existing
            </p>
          </button>
        </div>

        <hr className="border-slate-300 my-6 sm:w-[350px]" />

        {/* Resume Cards */}
        <div className="grid grid-cols-2 sm:flex flex-wrap gap-4">
          {allResume.map((resumeItem, index) => {
            const baseColor = colors[index % colors.length];

            return (
              <button
                key={index}
                onClick={() => navigate(`/app/builder/${resumeItem._id}`)}
                className="relative w-full sm:max-w-36 h-48 flex flex-col items-center justify-center rounded-lg gap-2 border group hover:shadow-lg transition-all duration-300 cursor-pointer"
                style={{
                  background: `linear-gradient(135deg, ${baseColor}10, ${baseColor}40)`,
                  borderColor: `${baseColor}40`,
                }}
              >
                <FilePenIcon
                  className="size-7 group-hover:scale-105"
                  style={{ color: baseColor }}
                />

                <p
                  className="text-sm px-2 text-center"
                  style={{ color: baseColor }}
                >
                  {resumeItem.title}
                </p>

                <p
                  className="absolute bottom-1 text-[11px] px-2 text-center"
                  style={{ color: `${baseColor}90` }}
                >
                  Updated on{" "}
                  {new Date(resumeItem.updatedAt).toLocaleDateString()}
                </p>

                <div
                  onClick={(e) => e.stopPropagation()}
                  className="absolute top-1 right-1 group-hover:flex hidden items-center"
                >
                  <TrashIcon
                    onClick={() => deleteResume(resumeItem._id)}
                    className="size-7 p-1.5 hover:bg-white/50 rounded text-slate-700"
                  />

                  <PencilIcon
                    onClick={() => {
                      setEditResumeId(resumeItem._id);
                      setTitle(resumeItem.title);
                    }}
                    className="size-7 p-1.5 hover:bg-white/50 rounded text-slate-700"
                  />
                </div>
              </button>
            );
          })}
        </div>

        {/* Create Resume Modal */}
        {showCreateResume && (
          <div
            onClick={() => setShowCreateResume(false)}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-10"
          >
            <form
              onSubmit={createResume}
              onClick={(e) => e.stopPropagation()}
              className="relative bg-slate-50 border shadow-md rounded-lg w-full max-w-sm p-6"
            >
              <h2 className="text-xl font-bold mb-4">Create a Resume</h2>

              <input
                type="text"
                placeholder="Enter resume title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-2 mb-4 border rounded focus:border-green-600 outline-none"
                required
              />

              <button className="w-full py-2 bg-green-600 text-white rounded hover:bg-green-700">
                Create Resume
              </button>

              <XIcon
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 cursor-pointer"
                onClick={() => {
                  setShowCreateResume(false);
                  setTitle("");
                }}
              />
            </form>
          </div>
        )}

        {/* Upload Resume Modal */}
        {showUploadResume && (
          <div
            onClick={() => setShowUploadResume(false)}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-10"
          >
            <form
              onSubmit={uploadResume}
              onClick={(e) => e.stopPropagation()}
              className="relative bg-slate-50 border shadow-md rounded-lg w-full max-w-sm p-6"
            >
              <h2 className="text-xl font-bold mb-4">Upload Resume</h2>

              <input
                type="text"
                placeholder="Enter resume title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-2 mb-4 border rounded focus:border-green-600 outline-none"
                required
              />

              <input
                type="file"
                id="resumeInput"
                className="hidden"
                accept=".pdf"
                onChange={handleFileChange}
              />

              <label
                htmlFor="resumeInput"
                className="flex flex-col items-center justify-center gap-2 border text-slate-400 border-slate-400 border-dashed rounded-md p-4 py-10 my-4 hover:border-green-500 hover:text-green-700 cursor-pointer transition-colors"
              >
                {resume ? (
                  <p className="text-green-700">{resume.name}</p>
                ) : (
                  <>
                    <UploadCloud className="size-14 stroke-1" />
                    <p>Upload resume</p>
                  </>
                )}
              </label>

              <button
                disabled={isLoading}
                className="w-full py-2 bg-green-600 text-white rounded hover:bg-green-700 flex items-center justify-center gap-2"
              >
                {isLoading && (
                  <LoaderCircleIcon className="animate-spin size-4 text-white" />
                )}
                {isLoading ? "Uploading..." : "Upload Resume"}
              </button>

              <XIcon
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 cursor-pointer"
                onClick={() => {
                  setShowUploadResume(false);
                  setTitle("");
                }}
              />
            </form>
          </div>
        )}

        {/* Edit Resume Modal */}
        {editResumeId && (
          <div
            onClick={() => setEditResumeId("")}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-10"
          >
            <form
              onSubmit={editTitle}
              onClick={(e) => e.stopPropagation()}
              className="relative bg-slate-50 border shadow-md rounded-lg w-full max-w-sm p-6"
            >
              <h2 className="text-xl font-bold mb-4">Edit Resume Title</h2>

              <input
                type="text"
                placeholder="Enter resume title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-2 mb-4 border rounded focus:border-green-600 outline-none"
                required
              />

              <button className="w-full py-2 bg-green-600 text-white rounded hover:bg-green-700">
                Update
              </button>

              <XIcon
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 cursor-pointer"
                onClick={() => {
                  setEditResumeId("");
                  setTitle("");
                }}
              />
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
