import { useState, useEffect } from "react";
import API from "../utils/api";

export default function MaterialManager({ courseId }) {
  const [file, setFile] = useState(null);
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const instructorId = localStorage.getItem("user_id");

  useEffect(() => {
    if (courseId) {
      fetchMaterials();
    }
  }, [courseId]);

  const fetchMaterials = () => {
    setLoading(true);
    API.get(`/materials/${courseId}`)
      .then((res) => setMaterials(res.data))
      .catch((err) => {
        console.error("Failed to load materials:", err);
        setError("Failed to load materials");
      })
      .finally(() => setLoading(false));
  };

  const handleUpload = async () => {
    if (!file || !title || !description || !courseId || !instructorId) {
      setError("Please fill all required fields and select a file.");
      return;
    }

    setUploading(true);
    setError("");
    setSuccess("");

    try {
      const formData = new FormData();
      
      // Append fields exactly as specified in the API
      formData.append("title", title.trim());
      formData.append("description", description.trim());
      formData.append("course_id", courseId);
      formData.append("instructor_id", instructorId);
      formData.append("file", file);

      console.log("📤 Upload attempt with:", {
        title: title.trim(),
        description: description.trim(),
        course_id: courseId,
        instructor_id: instructorId,
        file: { name: file.name, type: file.type, size: file.size }
      });

      const response = await API.post("/materials/upload/", formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        }
      });

      console.log("✅ Upload successful - Full response:", response);
      console.log("✅ Response data:", response.data);
      console.log("✅ Response status:", response.status);

      // Check if the response indicates success
      if (response.status === 200 || response.status === 201) {
        setSuccess("✅ Material uploaded successfully!");
        
        // Reset form and refresh materials
        clearForm();
        fetchMaterials();
      } else {
        setError(`Unexpected response: ${response.status}`);
      }

    } catch (err) {
      console.error("❌ Upload failed:", err);
      
      if (err.response?.status === 422) {
        const validationErrors = err.response.data;
        console.error("Validation errors:", validationErrors);
        
        if (typeof validationErrors === 'object') {
          const errorMessages = Object.values(validationErrors).flat().join(', ');
          setError(`Validation failed: ${errorMessages}`);
        } else if (typeof validationErrors === 'string') {
          setError(`Validation failed: ${validationErrors}`);
        } else {
          setError("Validation failed. Please check all fields and try again.");
        }
      } else if (err.response) {
        setError(`Server error: ${err.response.status} - ${err.response.statusText}`);
      } else if (err.request) {
        setError("No response from server. Check your connection.");
      } else {
        setError(`Upload failed: ${err.message}`);
      }
    } finally {
      setUploading(false);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      setFile(droppedFile);
      setError("");
    }
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return 'Unknown size';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (filename) => {
    if (!filename) return '📁';
    const ext = filename.split('.').pop()?.toLowerCase();
    const icons = {
      pdf: '📕',
      doc: '📄',
      docx: '📄',
      txt: '📝',
      ppt: '📊',
      pptx: '📊',
      xls: '📈',
      xlsx: '📈',
      zip: '📦',
      rar: '📦',
      jpg: '🖼️',
      jpeg: '🖼️',
      png: '🖼️',
      gif: '🖼️',
      mp4: '🎬',
      mov: '🎬',
      mp3: '🎵',
      wav: '🎵'
    };
    return icons[ext] || '📁';
  };

  const clearForm = () => {
    setFile(null);
    setTitle("");
    setDescription("");
    setError("");
    setSuccess("");
  };

  if (!courseId) {
    return (
      <div className="text-center py-12">
        <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-8 max-w-md mx-auto">
          <div className="text-yellow-500 text-5xl mb-4">⚠️</div>
          <h3 className="text-lg font-semibold text-yellow-800 mb-2">Course ID Required</h3>
          <p className="text-yellow-700 text-sm">Please select a course to manage materials.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-2xl mb-4">
          <span className="text-2xl">📁</span>
        </div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Course Materials</h2>
        <p className="text-gray-600">Upload and manage learning materials for your students</p>
      </div>

      {/* Success Message */}
      {success && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-4">
          <div className="flex items-center">
            <span className="text-green-500 text-lg mr-2">✅</span>
            <div>
              <p className="text-green-800 font-medium">Success!</p>
              <p className="text-green-700 text-sm">{success}</p>
            </div>
          </div>
        </div>
      )}

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <div className="flex items-center">
            <span className="text-red-500 text-lg mr-2">❌</span>
            <div>
              <p className="text-red-800 font-medium">Upload Error</p>
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          </div>
        </div>
      )}

      {/* Upload Section */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-6">Upload New Material</h3>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Text Fields */}
          <div className="space-y-4">
            {/* Title Field */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Material Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="Enter material title (e.g., 'Lecture Slides Week 1')"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-200 bg-gray-50/50"
                required
              />
            </div>

            {/* Description Field */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Description <span className="text-red-500">*</span>
              </label>
              <textarea
                placeholder="Describe the material content and purpose..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows="3"
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-200 bg-gray-50/50 resize-none"
                required
              />
            </div>

            {/* Course ID Display */}
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
              <p className="text-sm text-blue-800">
                <span className="font-semibold">Course ID:</span> {courseId}
              </p>
              <p className="text-sm text-blue-800">
                <span className="font-semibold">Instructor ID:</span> {instructorId}
              </p>
            </div>
          </div>

          {/* File Upload Area */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              File <span className="text-red-500">*</span>
            </label>
            <div
              className={`border-2 border-dashed rounded-xl p-6 text-center transition-all duration-200 h-full flex flex-col justify-center ${
                dragActive 
                  ? 'border-green-500 bg-green-50' 
                  : 'border-gray-300 bg-gray-50 hover:border-green-400 hover:bg-green-50/50'
              } ${!file ? 'min-h-[200px]' : ''}`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              {file ? (
                <div className="space-y-3">
                  <div className="text-3xl">{getFileIcon(file.name)}</div>
                  <div>
                    <p className="font-medium text-gray-800 break-words">{file.name}</p>
                    <p className="text-sm text-gray-500">{formatFileSize(file.size)}</p>
                    <p className="text-xs text-gray-400 mt-1">{file.type}</p>
                  </div>
                  <button
                    onClick={() => setFile(null)}
                    className="text-red-500 hover:text-red-700 text-sm font-medium transition-colors px-3 py-1 border border-red-200 rounded-lg hover:bg-red-50"
                  >
                    Remove File
                  </button>
                </div>
              ) : (
                <>
                  <div className="text-4xl mb-3">📤</div>
                  <p className="text-gray-600 mb-2">Drag & drop your file here</p>
                  <p className="text-sm text-gray-500 mb-4">or click to browse files</p>
                  <input
                    type="file"
                    onChange={(e) => {
                      if (e.target.files[0]) {
                        setFile(e.target.files[0]);
                        setError("");
                      }
                    }}
                    className="hidden"
                    id="file-upload"
                    required
                  />
                  <label
                    htmlFor="file-upload"
                    className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg cursor-pointer transition-colors duration-200"
                  >
                    <span>📎</span>
                    <span>Choose File</span>
                  </label>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-gray-200">
          <button
            onClick={handleUpload}
            disabled={!file || !title || !description || uploading}
            className="flex-1 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-semibold py-3 px-6 rounded-xl shadow-sm hover:shadow-md transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {uploading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                <span>Uploading...</span>
              </>
            ) : (
              <>
                <span>📤</span>
                <span>Upload Material</span>
              </>
            )}
          </button>
          
          <button
            onClick={clearForm}
            disabled={uploading}
            className="px-6 py-3 border border-gray-300 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            <span>🗑️</span>
                <span>Clear Form</span>
          </button>
        </div>
      </div>

      {/* Materials List */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-800">Uploaded Materials</h3>
          <div className="flex items-center gap-3">
            <span className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-sm font-medium">
              {materials.length} files
            </span>
            <button 
              onClick={fetchMaterials}
              disabled={loading}
              className="text-blue-600 hover:text-blue-800 transition-colors text-sm font-medium flex items-center gap-1"
            >
              <span>🔄</span>
              Refresh
            </button>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto mb-3"></div>
            <p className="text-gray-600">Loading materials...</p>
          </div>
        ) : materials.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-4xl text-gray-300 mb-3">📁</div>
            <p className="text-gray-500">No materials uploaded yet</p>
            <p className="text-gray-400 text-sm mt-1">Upload your first material to get started</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {materials.map((material) => (
              <div
                key={material.id}
                className="flex items-center justify-between p-4 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors duration-200"
              >
                <div className="flex items-center gap-4 flex-1">
                  <div className="text-2xl">
                    {getFileIcon(material.filename)}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-gray-800">{material.title}</p>
                    <p className="text-sm text-gray-500 mb-1">{material.description}</p>
                    <p className="text-xs text-gray-400">
                      {material.filename} • {formatFileSize(material.file_size)} • Uploaded {new Date(material.upload_date).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <button className="text-blue-600 hover:text-blue-800 transition-colors text-sm font-medium">
                    👁️ View
                  </button>
                  <button className="text-green-600 hover:text-green-800 transition-colors text-sm font-medium">
                    ⬇️ Download
                  </button>
                  <button className="text-red-600 hover:text-red-800 transition-colors text-sm font-medium">
                    🗑️ Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}