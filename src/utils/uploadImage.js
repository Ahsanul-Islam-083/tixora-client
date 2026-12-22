export const uploadImage = async (imageFile) => {
  const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
  if (!apiKey) {
    throw new Error(
      'Profile image uploads are not configured. Please register without an image.'
    );
  }

  const formData = new FormData();
  formData.append('image', imageFile);

  let response;
  try {
    response = await fetch(
      `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        body: formData,
      }
    );
  } catch {
    throw new Error('Unable to reach the image upload service. Please try again.');
  }

  const data = await response.json().catch(() => null);
  if (!response.ok || !data?.success || !data?.data?.url) {
    throw new Error(
      'Image upload failed. Please try a different image or continue without one.'
    );
  }

  return data.data.url;
};
