import axios from "axios";

const BACKEND = "http://localhost:4000";

export const uploadImages = (files: File[]) => {
  const form = new FormData();
  files.forEach((f) => form.append("images", f));
  return axios
    .post(`${BACKEND}/api/upload/images`, form)
    .then((r) => r.data.filenames);
};

export const processExcel = (excelFile: File, imageFilenames: string[]) => {
  const form = new FormData();
  form.append("excel", excelFile);
  form.append("imageFilenames", JSON.stringify(imageFilenames));
  return axios.post(`${BACKEND}/api/process`, form).then((r) => r.data);
};
