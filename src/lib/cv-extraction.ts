export async function extractTextFromCV(fileUrl: string): Promise<string> {
  try {
    // Download file from URL
    const response = await fetch(fileUrl);

    if (!response.ok) {
      throw new Error("Failed to download CV");
    }

    const blob = await response.blob();

    // Create FormData for Python service
    const formData = new FormData();
    formData.append("file", blob, "cv.pdf");

    // Call Python extraction service
    const extractionResponse = await fetch(
      `${process.env.CV_EXTRACTION_SERVICE_URL}/extract-text`,
      {
        method: "POST",
        body: formData,
      }
    );

    if (!extractionResponse.ok) {
      const error = await extractionResponse.json();
      throw new Error(error.detail || "Text extraction failed");
    }

    const result = await extractionResponse.json();
    return result.text;
  } catch (error: any) {
    console.error("CV extraction error:", error);
    throw new Error(`Failed to extract CV text: ${error.message}`);
  }
}
