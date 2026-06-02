"use client";

import { useState } from "react";
import ImageUploader from "../../components/ImageUploader";
import ExcelUploader from "../../components/ExcelUploader";
import ProcessStep from "../../components/ProcessStep";

export default function Home() {
  const [step, setStep] = useState<"images" | "excel" | "process">("images");
  const [imageFilenames, setImageFilenames] = useState<string[]>([]);
  const [excelFile, setExcelFile] = useState<File | null>(null);

  return (
    <main className="max-w-3xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">
        Автоматическое создание товаров на nbhoz.ru
      </h1>

      {step === "images" && (
        <>
          <ImageUploader onUploaded={setImageFilenames} />
          <button
            className="mt-4 bg-blue-600 text-white px-4 py-2 rounded disabled:opacity-50"
            onClick={() => setStep("excel")}
            disabled={imageFilenames.length === 0}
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
            onClick={() => setStep("process")}
            disabled={!excelFile}
          >
            Запустить автоматическую обработку
          </button>
        </>
      )}

      {step === "process" && excelFile && (
        <ProcessStep
          excelFile={excelFile}
          imageFilenames={imageFilenames}
          onReset={() => setStep("images")}
        />
      )}
    </main>
  );
}
