"use client";

import { useEffect, useState } from "react";
import { processExcel } from "../utils/api";

interface Props {
  excelFile: File;
  imageFilenames: string[];
  onReset: () => void;
}

export default function ProcessStep({
  excelFile,
  imageFilenames,
  onReset,
}: Props) {
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        // No category/tag/color params – backend does everything
        const data = await processExcel(excelFile, imageFilenames);
        setResults(data.results);
      } catch (e: any) {
        alert("Ошибка: " + e.message);
      }
      setLoading(false);
      setDone(true);
    })();
  }, [excelFile, imageFilenames]);

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">Обработка</h2>
      {loading && <p>⏳ ИИ анализирует и создаёт товары...</p>}
      {done && (
        <div>
          <h4 className="font-semibold">Результаты:</h4>
          <ul className="list-disc pl-6">
            {results.map((r, i) => (
              <li key={i}>
                {r.articles.join(", ")} –{" "}
                {r.success ? "✅ Создан" : `❌ ${r.error}`}
              </li>
            ))}
          </ul>
          <button
            className="mt-4 bg-gray-600 text-white px-4 py-2 rounded"
            onClick={onReset}
          >
            Загрузить новый Excel
          </button>
        </div>
      )}
    </div>
  );
}
