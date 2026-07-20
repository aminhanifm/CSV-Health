export const downloadTextFile = (contents: string, filename: string, mimeType: string): void => {
  const blob = new Blob([contents], { type: `${mimeType};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
};

export const reportBaseName = (fileName: string): string => {
  const withoutExtension = fileName.replace(/\.csv$/i, "") || "csv-health";
  return `${withoutExtension.replace(/[^a-z0-9-_]+/gi, "-").replace(/^-+|-+$/g, "") || "csv-health"}-health-report`;
};
