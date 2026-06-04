"use client";

import { useCallback, useState, useRef } from "react";
import { useDropzone } from "react-dropzone";
import { uploadImages, ImageMapping } from "../utils/api";

interface ImageUploaderProps {
  onUploaded: (data: { mappings: ImageMapping[]; base64s: string[] }) => void;
}

export default function ImageUploader({ onUploaded }: ImageUploaderProps) {
  const [mappings, setMappings] = useState<ImageMapping[]>([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const mappingsRef = useRef<ImageMapping[]>([]);
  const base64Ref = useRef<string[]>([]);

  const fileToBase64 = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      setError(null);
      setUploading(true);
      try {
        const newMappings = await uploadImages(acceptedFiles);
        const base64Promises = acceptedFiles.map(fileToBase64);
        const newBase64s = await Promise.all(base64Promises);

        mappingsRef.current = [...mappingsRef.current, ...newMappings];
        base64Ref.current = [...base64Ref.current, ...newBase64s];

        setMappings(mappingsRef.current);
        onUploaded({
          mappings: mappingsRef.current,
          base64s: base64Ref.current,
        });
      } catch (e: any) {
        console.error(e);
        setError(e?.response?.data?.error || e.message || "Upload failed");
      } finally {
        setUploading(false);
      }
    },
    [onUploaded],
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop });

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">Загрузка изображений</h2>
      <div
        {...getRootProps()}
        className="border-2 border-dashed border-gray-400 p-6 text-center cursor-pointer hover:border-blue-500"
      >
        <input {...getInputProps()} />
        {isDragActive
          ? "Бросайте файлы сюда..."
          : "Перетащите изображения или кликните для выбора"}
      </div>
      {uploading && <p className="text-blue-600">Загрузка на сервер...</p>}
      {error && <p className="text-red-600">{error}</p>}
      <div>
        <p className="font-semibold">Загружено файлов: {mappings.length}</p>
        <ul className="text-xs max-h-40 overflow-y-auto">
          {mappings.map((m, i) => (
            <li key={i}>
              {m.originalName} → {m.storedName}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
