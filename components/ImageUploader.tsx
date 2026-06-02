"use client";

import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { uploadImages } from "../utils/api";

interface ImageUploaderProps {
  onUploaded: (filenames: string[]) => void;
}

export default function ImageUploader({ onUploaded }: ImageUploaderProps) {
  const [filenames, setFilenames] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      setUploading(true);
      try {
        const names = await uploadImages(acceptedFiles);
        setFilenames((prev) => [...prev, ...names]);
        onUploaded([...filenames, ...names]);
      } catch (e) {
        alert("Ошибка загрузки изображений");
      }
      setUploading(false);
    },
    [filenames, onUploaded],
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop });

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">2. Загрузка изображений</h2>
      <div
        {...getRootProps()}
        className="border-2 border-dashed border-gray-400 p-6 text-center cursor-pointer"
      >
        <input {...getInputProps()} />
        {isDragActive
          ? "Бросайте файлы сюда..."
          : "Перетащите изображения или кликните для выбора"}
      </div>
      {uploading && <p>Загрузка на сервер...</p>}
      <div>
        <p>Загружено файлов: {filenames.length}</p>
        <ul className="text-xs">
          {filenames.map((name, i) => (
            <li key={i}>{name}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
