"use client";

import { useEffect, useState } from "react";
import {
  previewProducts,
  confirmProducts,
  regenerateProduct,
} from "../utils/api";

export default function PreviewStep({
  excelFile,
  imageMappings,
  imageBase64s,
  onReset,
}: any) {
  const [groups, setGroups] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [approved, setApproved] = useState<any[]>([]);
  const [creating, setCreating] = useState(false);
  const [results, setResults] = useState<any[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const data = await previewProducts(
          excelFile,
          imageMappings,
          imageBase64s,
        );
        setGroups(data);
      } catch (e: any) {
        alert("Preview error: " + e.message);
      }
      setLoading(false);
    })();
  }, []);

  const handleApprove = (group: any) => {
    setApproved((prev) => [...prev, group]);
    setGroups((prev) => prev.filter((g) => g.groupId !== group.groupId));
  };

  const handleReject = (groupId: string) => {
    setGroups((prev) => prev.filter((g) => g.groupId !== groupId));
  };

  const handleTryAgain = async (group: any) => {
    setLoading(true);
    try {
      const regenData = {
        weight: group.regenData.weight,
        dimensions: group.regenData.dimensions,
        articles: group.regenData.articles,
        variantCount: group.regenData.variantCount,
        firstImageBase64: group.regenData.firstImageBase64, // use stored base64
      };
      const newAI = await regenerateProduct(regenData);

      // Update the group with new AI result
      setGroups((prev) =>
        prev.map((g) =>
          g.groupId === group.groupId
            ? {
                ...g,
                title: newAI.title,
                description: newAI.description,
                metaDescription: newAI.metaDescription,
                keywords: newAI.keywords,
                categoryId: newAI.categoryId,
                tagId: newAI.tagIds[0],
                productPayload: {
                  ...g.productPayload,
                  name: newAI.title,
                  desc: newAI.description,
                  shortDesc: newAI.metaDescription,
                  keywords: newAI.keywords,
                  category: newAI.categoryId,
                  tags: newAI.tagIds,
                },
              }
            : g,
        ),
      );
    } catch (e) {
      console.error("Regen error:", e);
    }
    setLoading(false);
  };

  const handleCreateApproved = async () => {
    setCreating(true);
    try {
      const payloads = approved.map((g) => g.productPayload);
      const res = await confirmProducts(payloads);
      setResults(res.results);
      setApproved([]);
    } catch (e: any) {
      alert("Creation error: " + e.message);
    }
    setCreating(false);
  };

  if (loading) return <div>Analyzing products...</div>;

  if (results.length > 0) {
    return (
      <div>
        <h3>Creation Results</h3>
        <ul>
          {results.map((r: any, i: number) => (
            <li key={i}>
              {r.name}: {r.success ? "✅ Created" : `❌ ${r.error}`}
            </li>
          ))}
        </ul>
        <button onClick={onReset}>Start Over</button>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-xl font-bold">Preview & Approve</h2>
      {groups.length === 0 && approved.length === 0 && (
        <p>No products to preview.</p>
      )}
      <div className="grid grid-cols-1 gap-4">
        {groups.map((group) => (
          <div key={group.groupId} className="border p-4">
            <img
              src={group.firstImageUrl}
              className="w-32 h-32 object-cover mb-2"
              alt="Product"
            />
            <div className="bg-gray-100 p-2 rounded mb-2">
              <strong>Vision analysis:</strong>{" "}
              {group.visualCaption || "Not available"}
            </div>
            <h3 className="font-bold">{group.title}</h3>
            <p>{group.description.substring(0, 200)}...</p>
            <div>
              <strong>Category:</strong> {group.categoryName} (ID:{" "}
              {group.categoryId})
            </div>
            <div>
              <strong>Tag:</strong> {group.tagName} (ID: {group.tagId})
            </div>
            <div>
              <strong>Variants:</strong>
              <ul>
                {group.variantPreviews.map((v: any, i: number) => (
                  <li key={i}>
                    {v.article} – {v.price} rub, color: {v.color} (
                    {v.images.length} images)
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex gap-2 mt-2">
              <button
                className="bg-green-500 text-white px-3 py-1"
                onClick={() => handleApprove(group)}
              >
                Approve
              </button>
              <button
                className="bg-red-500 text-white px-3 py-1"
                onClick={() => handleReject(group.groupId)}
              >
                Reject
              </button>
              <button
                className="bg-yellow-500 text-white px-3 py-1"
                onClick={() => handleTryAgain(group)}
              >
                Try Again
              </button>
            </div>
          </div>
        ))}
      </div>

      {approved.length > 0 && (
        <div className="mt-4">
          <h3>Approved Products ({approved.length})</h3>
          <ul>
            {approved.map((g) => (
              <li key={g.groupId}>
                {g.title} – {g.articles.join(", ")}
              </li>
            ))}
          </ul>
          <button
            className="bg-blue-600 text-white px-4 py-2 mt-2"
            onClick={handleCreateApproved}
            disabled={creating}
          >
            {creating ? "Creating..." : "Create Approved Products"}
          </button>
        </div>
      )}
    </div>
  );
}
