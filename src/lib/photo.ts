const SIDE = 512;

/** The address of a doctor's photo, if there is one. */
export const doctorPhoto = (doctor: { _id: string; photoVersion?: number }) => (doctor.photoVersion ? `/api/v1/public/doctors/${doctor._id}/photo?v=${doctor.photoVersion}` : undefined);

/** Cuts a square and makes it small, so a photo straight from a phone works. This also drops the place where it was taken. */
export async function squarePhoto(file: File): Promise<Blob> {
  const picture = await createImageBitmap(file);
  const side = Math.min(picture.width, picture.height);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = Math.min(SIDE, side);
  const pen = canvas.getContext("2d")!;
  pen.fillStyle = "#fff";
  pen.fillRect(0, 0, canvas.width, canvas.height);
  pen.imageSmoothingQuality = "high";
  // Faces are usually in the upper part of a tall photo
  pen.drawImage(picture, (picture.width - side) / 2, (picture.height - side) / 4, side, side, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("No picture"))), "image/jpeg", 0.88));
}
