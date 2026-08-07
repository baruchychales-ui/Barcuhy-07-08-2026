/**
 * Utility service to handle image uploads via the server API /api/upload.
 * Sends image Files or Base64 Data URLs to the backend service.
 * The server processes the upload, optionally uploads to Supabase Storage or Cloudinary if configured,
 * or saves to /public/images/ on the server and returns a clean, permanent public URL.
 */

export async function uploadImage(imageSource: File | string, category = "general"): Promise<string> {
  if (typeof imageSource === "string") {
    // If it's already a public URL or relative image path (and not a data URL), return directly
    if (!imageSource.startsWith("data:image")) {
      return imageSource;
    }

    try {
      const response = await fetch("/api/upload", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          image: imageSource,
          category,
        }),
      });

      if (!response.ok) {
        throw new Error(`Upload failed with status: ${response.status}`);
      }

      const data = await response.json();
      if (data.url) {
        return data.url;
      }
      throw new Error(data.error || "Failed to retrieve public image URL");
    } catch (error) {
      console.error("Error uploading image base64:", error);
      // Fallback to data URL if upload service is unreachable
      return imageSource;
    }
  }

  // Handle File objects
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = async (e) => {
      const base64Data = e.target?.result as string;
      if (!base64Data) {
        reject(new Error("Failed to read file"));
        return;
      }
      try {
        const publicUrl = await uploadImage(base64Data, category);
        resolve(publicUrl);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(imageSource);
  });
}
