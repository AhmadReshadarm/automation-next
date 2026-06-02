"use client";

import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import * as XLSX from "xlsx";

interface ExcelUploaderProps {
  onFileReady: (file: File) => void;
}

export default function ExcelUploader({ onFileReady }: ExcelUploaderProps) {
  const [preview, setPreview] = useState<any[]>([]);

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      const file = acceptedFiles[0];
      const reader = new FileReader();
      reader.onload = (e) => {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const wb = XLSX.read(data, { type: "array" });
        const sheet = wb.Sheets[wb.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json(sheet, { defval: "" });
        setPreview(rows as any[]);
        onFileReady(file);
      };
      reader.readAsArrayBuffer(file);
    },
    [onFileReady],
  );

  const { getRootProps, getInputProps } = useDropzone({
    onDrop,
    accept: {
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [
        ".xlsx",
      ],
    },
  });

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">3. Загрузка Excel</h2>
      <div
        {...getRootProps()}
        className="border-2 border-dashed border-gray-400 p-6 text-center cursor-pointer"
      >
        <input {...getInputProps()} />
        Перетащите Excel файл (.xlsx) или кликните
      </div>
      {preview.length > 0 && (
        <div>
          <h4 className="font-semibold">Предпросмотр (первые 5 строк)</h4>
          <div className="overflow-x-auto">
            <table className="table-auto border text-sm">
              <thead>
                <tr>
                  {Object.keys(preview[0]).map((k) => (
                    <th key={k} className="border px-2">
                      {k}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {preview.slice(0, 5).map((row, i) => (
                  <tr key={i}>
                    {Object.values(row).map((val: any, j) => (
                      <td key={j} className="border px-2">
                        {val}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
