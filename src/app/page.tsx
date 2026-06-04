"use client";

import { useState } from "react";
import ImageUploader from "../../components/ImageUploader";
import ExcelUploader from "../../components/ExcelUploader";
import PreviewStep from "../../components/PreviewStep";
import { ImageMapping } from "../../utils/api";

export default function Home() {
  const [step, setStep] = useState<"images" | "excel" | "preview">("images");
  const [imageMappings, setImageMappings] = useState<ImageMapping[]>([]);
  const [imageBase64s, setImageBase64s] = useState<string[]>([]);
  const [excelFile, setExcelFile] = useState<File | null>(null);

  const handleImageUploaded = (data: {
    mappings: ImageMapping[];
    base64s: string[];
  }) => {
    setImageMappings(data.mappings);
    setImageBase64s(data.base64s);
  };

  return (
    <main className="max-w-3xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">
        Автоматическое создание товаров на nbhoz.ru
      </h1>

      {step === "images" && (
        <>
          <ImageUploader onUploaded={handleImageUploaded} />
          <button
            className="mt-4 bg-blue-600 text-white px-4 py-2 rounded disabled:opacity-50"
            onClick={() => setStep("excel")}
            disabled={imageMappings.length === 0}
          >
            Далее
          </button>
        </>
      )}

      {step === "excel" && (
        <>
          <ExcelUploader onFileReady={(f) => setExcelFile(f)} />
          <button
            className="mt-4 bg-blue-600 text-white px-4 py-2 rounded disabled:opacity-50"
            onClick={() => setStep("preview")}
            disabled={!excelFile}
          >
            Preview Products
          </button>
        </>
      )}

      {step === "preview" && excelFile && (
        <PreviewStep
          excelFile={excelFile}
          imageMappings={imageMappings}
          imageBase64s={imageBase64s}
          onReset={() => setStep("images")}
        />
      )}
    </main>
  );
}
