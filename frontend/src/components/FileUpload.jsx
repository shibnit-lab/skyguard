import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { FileUp, X, Download, Upload } from "lucide-react";
import { toast } from "sonner";

export const FileUpload = ({
    onFileSelect,
    onFileRemove,
    acceptedFormats = ["pdf", "doc", "docx", "xls", "xlsx", "jpg", "png"],
    maxSizeInMB = 10,
    selectedFile,
    uploadedFileUrl,
    onDownload,
}) => {
    const fileInputRef = useRef(null);
    const [isDragging, setIsDragging] = useState(false);

    const handleFileSelect = (file) => {
        // Validate file format
        const fileExtension = file.name.split(".").pop()?.toLowerCase();
        if (!acceptedFormats.includes(fileExtension || "")) {
            toast.error(`Invalid file format. Accepted formats: ${acceptedFormats.join(", ")}`);
            return;
        }

        // Validate file size
        const fileSizeInMB = file.size / (1024 * 1024);
        if (fileSizeInMB > maxSizeInMB) {
            toast.error(`File size must be less than ${maxSizeInMB}MB`);
            return;
        }

        onFileSelect?.(file);
        toast.success(`File selected: ${file.name}`);
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = () => {
        setIsDragging(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);

        const file = e.dataTransfer.files[0];
        if (file) {
            handleFileSelect(file);
        }
    };

    const handleInputChange = (e) => {
        const file = e.target.files?.[0];
        if (file) {
            handleFileSelect(file);
        }
    };

    return (
        <div className="w-full space-y-3">
            {!selectedFile && !uploadedFileUrl && (
                <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${isDragging ? "border-blue-500 bg-blue-50" : "border-gray-300 hover:border-gray-400 bg-gray-50 hover:bg-gray-100"
                        }`}
                >
                    <input
                        ref={fileInputRef}
                        type="file"
                        className="hidden"
                        onChange={handleInputChange}
                        accept={acceptedFormats.map((fmt) => `.${fmt}`).join(",")}
                    />

                    <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center gap-2">
                        <FileUp className="w-8 h-8 text-gray-400" />
                        <div>
                            <p className="text-sm font-medium text-gray-700">Click to upload or drag and drop</p>
                            <p className="text-xs text-gray-500">
                                {acceptedFormats.join(", ").toUpperCase()} (Max {maxSizeInMB}MB)
                            </p>
                        </div>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="mt-2"
                            onClick={() => fileInputRef.current?.click()}
                        >
                            <Upload className="w-3 h-3 mr-1" />
                            Select File
                        </Button>
                    </label>
                </div>
            )}

            {selectedFile && (
                <div className="flex items-center justify-between bg-green-50 p-3 rounded border border-green-200">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-green-100 rounded flex items-center justify-center">
                            <FileUp className="w-4 h-4 text-green-600" />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-green-700">{selectedFile.name}</p>
                            <p className="text-xs text-green-600">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                        </div>
                    </div>
                    <button
                        onClick={() => {
                            onFileRemove?.();
                            if (fileInputRef.current) {
                                fileInputRef.current.value = "";
                            }
                        }}
                        className="text-green-600 hover:text-green-700 transition-colors"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>
            )}

            {uploadedFileUrl && !selectedFile && (
                <div className="flex items-center justify-between bg-blue-50 p-3 rounded border border-blue-200">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-blue-100 rounded flex items-center justify-center">
                            <FileUp className="w-4 h-4 text-blue-600" />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-blue-700">Results file uploaded</p>
                            <p className="text-xs text-blue-600">File ready for download</p>
                        </div>
                    </div>
                    {onDownload && (
                        <Button onClick={onDownload} variant="ghost" size="sm" className="text-blue-600">
                            <Download className="w-4 h-4" />
                        </Button>
                    )}
                </div>
            )}
        </div>
    );
};

export default FileUpload;
