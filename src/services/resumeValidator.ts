export const MAX_RESUME_SIZE_BYTES = 300 * 1024; // 300 KB

/**
 * Validates that the serialized resume JSON data stays within the 300 KB limit required by Cloud Firestore.
 * Throws a descriptive error if the size exceeded.
 */
export function validateResumeSize(data: unknown): number {
  const payloadString = JSON.stringify(data);
  const sizeBytes = new Blob([payloadString]).size;
  if (sizeBytes > MAX_RESUME_SIZE_BYTES) {
    const sizeKb = Math.round(sizeBytes / 1024);
    throw new Error(`Resume size exceeds maximum limit of 300 KB (current: ${sizeKb} KB). Please shorten your resume text content before saving.`);
  }
  return sizeBytes;
}
