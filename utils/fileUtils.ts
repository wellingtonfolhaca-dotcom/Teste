
export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      // The Gemini API needs the raw base64 data, without the data URI scheme.
      resolve(result.split(',')[1]);
    };
    reader.onerror = (error) => reject(error);
  });
};
