"use client";

import React, { useState } from "react";
import {
  FaFileUpload,
  FaClipboard,
  FaCheckCircle,
  FaInfoCircle,
} from "react-icons/fa";

export default function CoverLetterForm() {
  const [resume, setResume] = useState<File | null>(null);
  const [jobInfo, setJobInfo] = useState("");
  const [coverLetter, setCoverLetter] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleResumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setResume(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setCoverLetter("");
    const formData = new FormData();
    if (resume) formData.append("resume", resume);
    formData.append("jobInfo", jobInfo);
    try {
      console.log("Submitting to:", "/api/upload");
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      console.log("Response from server:", data);
      if (data.coverLetter) {
        setCoverLetter(data.coverLetter);
      } else {
        setError(data.error || "Failed to generate cover letter.");
      }
    } catch (err) {
      setError("Server error. Please try again.");
    }
    setLoading(false);
  };

  return (
    <div className="max-w-2xl mx-auto p-8 bg-white rounded-xl shadow-lg">
      <div className="flex items-center mb-6 border-b pb-4">
        <FaInfoCircle className="text-blue-600 mr-3" size={32} />
        <h2 className="text-3xl font-bold text-gray-800">
          AI Cover Letter Generator
        </h2>
      </div>
      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="bg-gray-50 p-5 rounded-lg">
          <label className="flex items-center font-semibold mb-3 text-gray-700">
            <FaFileUpload className="text-blue-500 mr-2" /> Resume File
          </label>
          <div className="border-2 border-dashed border-gray-300 rounded-lg px-4 py-6 flex flex-col items-center justify-center bg-white">
            {resume ? (
              <div className="flex items-center text-sm text-green-600 mb-2">
                <FaCheckCircle className="mr-2" />
                <span className="font-medium">{resume.name}</span>
              </div>
            ) : (
              <FaFileUpload className="h-12 w-12 text-gray-400 mb-2" />
            )}
            <input
              type="file"
              id="resume-upload"
              accept=".txt,.pdf,.doc,.docx"
              onChange={handleResumeChange}
              required
              className="hidden"
            />
            <label
              htmlFor="resume-upload"
              className="cursor-pointer px-4 py-2 bg-blue-50 text-blue-600 rounded-md hover:bg-blue-100 transition-colors text-sm font-medium"
            >
              {resume ? "Change File" : "Select File"}
            </label>
            <p className="text-xs text-gray-500 mt-2">
              Accepted formats: .txt, .pdf, .doc, .docx
            </p>
          </div>
        </div>
        <div className="bg-gray-50 p-5 rounded-lg">
          <label className="flex items-center font-semibold mb-3 text-gray-700">
            <FaInfoCircle className="text-blue-500 mr-2" /> Job Information
          </label>
          <textarea
            value={jobInfo}
            onChange={(e) => setJobInfo(e.target.value)}
            required
            className="border border-gray-300 rounded px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
            rows={6}
            placeholder="Paste the job description, title, company name, and any other relevant details here."
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded shadow flex items-center justify-center gap-2 text-lg"
        >
          {loading ? (
            <span className="flex items-center">
              <FaFileUpload className="animate-bounce mr-2" /> Generating...
            </span>
          ) : (
            <span className="flex items-center">
              <FaFileUpload className="mr-2" /> Generate Cover Letter
            </span>
          )}
        </button>
      </form>
      {error && (
        <p className="text-red-600 mt-4 flex items-center">
          <FaInfoCircle className="mr-2" />
          {error}
        </p>
      )}
      {coverLetter && (
        <div className="mt-8 bg-blue-50 p-6 rounded-lg shadow">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-2xl font-semibold text-blue-900 flex items-center">
              <FaCheckCircle className="mr-2 text-green-600" />
              Generated Cover Letter
            </h3>
            <button
              onClick={() => {
                navigator.clipboard.writeText(coverLetter);
              }}
              className="flex items-center gap-2 px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm"
              title="Copy to clipboard"
            >
              <FaClipboard /> Copy
            </button>
          </div>
          <pre className="bg-white p-4 rounded text-gray-800 text-base whitespace-pre-wrap border border-blue-200 overflow-x-auto">
            {coverLetter}
          </pre>
        </div>
      )}
    </div>
  );
}
