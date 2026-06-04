import axios from "axios";

const BACKEND = "http://localhost:4000";

export interface ImageMapping {
  originalName: string;
  storedName: string;
}

export const uploadImages = (files: File[]): Promise<ImageMapping[]> => {
  const form = new FormData();
  files.forEach((f) => form.append("images", f));
  return axios
    .post(`${BACKEND}/api/upload/images`, form)
    .then((r) => r.data.mappings);
};

export const previewProducts = (
  excelFile: File,
  imageMappings: ImageMapping[],
  imageBase64s: string[],
) => {
  const form = new FormData();
  form.append("excel", excelFile);
  form.append("imageMappings", JSON.stringify(imageMappings));
  form.append("imageBase64s", JSON.stringify(imageBase64s));
  return axios
    .post(`${BACKEND}/api/preview`, form)
    .then((r) => r.data.previewGroups);
};

export const confirmProducts = (payloads: any[]) => {
  return axios.post(`${BACKEND}/api/confirm`, { payloads }).then((r) => r.data);
};

export const regenerateProduct = (data: {
  weight: string;
  dimensions: string;
  articles: string[];
  variantCount: number;
  firstImageBase64?: string;
}) => {
  return axios.post(`${BACKEND}/api/regen`, data).then((r) => r.data);
};
