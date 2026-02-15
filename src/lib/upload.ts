import { supabaseAdmin } from "./supabase";

const MAX_FILE_SIZE = parseInt(process.env.MAX_FILE_SIZE || "5242880"); // 5MB
const ALLOWED_CV_TYPES = (
  process.env.ALLOWED_CV_TYPES || "application/pdf"
).split(",");
const ALLOWED_IMAGE_TYPES = (
  process.env.ALLOWED_IMAGE_TYPES || "image/jpeg,image/png"
).split(",");

export async function uploadCV(file: File, userId: string): Promise<string> {
  // Validate file
  if (file.size > MAX_FILE_SIZE) {
    throw new Error("File size exceeds 5MB limit");
  }

  if (!ALLOWED_CV_TYPES.includes(file.type)) {
    throw new Error(
      "Invalid file type. Only PDF and Word documents are allowed"
    );
  }

  // Generate unique filename
  const fileExt = file.name.split(".").pop();
  const fileName = `${userId}-${Date.now()}.${fileExt}`;
  const filePath = `cvs/${fileName}`;

  // Upload to Supabase
  const { data, error } = await supabaseAdmin.storage
    .from("uploads")
    .upload(filePath, file, {
      contentType: file.type,
      upsert: false,
    });

  if (error) {
    throw new Error(`Upload failed: ${error.message}`);
  }

  // Get public URL
  const { data: urlData } = supabaseAdmin.storage
    .from("uploads")
    .getPublicUrl(filePath);

  return urlData.publicUrl;
}

export async function uploadLogo(file: File, userId: string): Promise<string> {
  // Validate file
  if (file.size > MAX_FILE_SIZE) {
    throw new Error("File size exceeds 5MB limit");
  }

  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    throw new Error(
      "Invalid file type. Only JPEG, PNG, and WebP images are allowed"
    );
  }

  // Generate unique filename
  const fileExt = file.name.split(".").pop();
  const fileName = `${userId}-${Date.now()}.${fileExt}`;
  const filePath = `logos/${fileName}`;

  // Upload to Supabase
  const { data, error } = await supabaseAdmin.storage
    .from("uploads")
    .upload(filePath, file, {
      contentType: file.type,
      upsert: false,
    });

  if (error) {
    throw new Error(`Upload failed: ${error.message}`);
  }

  // Get public URL
  const { data: urlData } = supabaseAdmin.storage
    .from("uploads")
    .getPublicUrl(filePath);

  return urlData.publicUrl;
}

export async function deleteFile(fileUrl: string): Promise<void> {
  try {
    // Extract file path from URL
    const url = new URL(fileUrl);
    const pathParts = url.pathname.split("/");
    const filePath = pathParts
      .slice(pathParts.indexOf("uploads") + 1)
      .join("/");

    await supabaseAdmin.storage.from("uploads").remove([filePath]);
  } catch (error) {
    console.error("Failed to delete file:", error);
  }
}
