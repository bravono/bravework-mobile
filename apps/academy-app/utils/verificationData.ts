/**
 * Verification Data and Document Utilities
 *
 * Provides schema validation, document metadata formatting,
 * and form data assembly for KYC / Tier-2 identity verification.
 */

export interface VerificationDocument {
  uri: string;
  name: string;
  type: string;
  sizeBytes?: number;
}

export interface IdTypeDefinition {
  id: string;
  name: string;
  description: string;
  requiresBack: boolean;
}

export interface VerificationSubmissionPayload {
  idType: string;
  idCardFront: VerificationDocument | null;
  idCardBack?: VerificationDocument | null;
  selfieWithId: VerificationDocument | null;
}

export interface VerificationValidationResult {
  isValid: boolean;
  errorMessage?: string;
  missingFields: string[];
}

export const MAX_DOCUMENT_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "application/pdf",
];

export const ID_TYPES: IdTypeDefinition[] = [
  {
    id: "nin",
    name: "National ID (NIN)",
    description: "NIN slip, National e-ID card, or digital NIMC slip.",
    requiresBack: false,
  },
  {
    id: "voters_card",
    name: "Voter's Card",
    description: "Standard INEC Permanent Voter's Card (PVC).",
    requiresBack: true,
  },
  {
    id: "drivers_license",
    name: "Driver's License",
    description: "Valid FRSC Nigerian Driver's License.",
    requiresBack: true,
  },
  {
    id: "intl_passport",
    name: "International Passport",
    description: "Biodata page of valid Nigerian or international passport.",
    requiresBack: false,
  },
];

/**
 * Formats byte sizes into human-readable strings (KB or MB).
 */
export function formatDocumentSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return "0 KB";
  if (bytes < 1024 * 1024) {
    return `${Math.round(bytes / 1024)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Validates document type, file size, and extension.
 */
export function validateSingleDocument(
  doc: VerificationDocument | null | undefined,
  fieldName: string
): { isValid: boolean; errorMessage?: string } {
  if (!doc || !doc.uri) {
    return { isValid: false, errorMessage: `${fieldName} is required.` };
  }

  if (doc.sizeBytes && doc.sizeBytes > MAX_DOCUMENT_SIZE_BYTES) {
    return {
      isValid: false,
      errorMessage: `${fieldName} exceeds the 5MB file size limit (${formatDocumentSize(doc.sizeBytes)}).`,
    };
  }

  if (doc.type && !ALLOWED_IMAGE_TYPES.includes(doc.type.toLowerCase())) {
    return {
      isValid: false,
      errorMessage: `${fieldName} must be a JPG, PNG, WEBP, or PDF file.`,
    };
  }

  return { isValid: true };
}

/**
 * Validates complete verification submission payload.
 */
export function validateVerificationPayload(
  payload: VerificationSubmissionPayload
): VerificationValidationResult {
  const missingFields: string[] = [];

  if (!payload.idType || !ID_TYPES.some((t) => t.id === payload.idType)) {
    missingFields.push("idType");
    return {
      isValid: false,
      errorMessage: "Please select a valid ID type.",
      missingFields,
    };
  }

  const selectedType = ID_TYPES.find((t) => t.id === payload.idType);

  // Validate Front ID
  const frontValidation = validateSingleDocument(payload.idCardFront, "ID Front photo");
  if (!frontValidation.isValid) {
    missingFields.push("idCardFront");
    return {
      isValid: false,
      errorMessage: frontValidation.errorMessage,
      missingFields,
    };
  }

  // Validate Selfie
  const selfieValidation = validateSingleDocument(payload.selfieWithId, "Selfie with ID");
  if (!selfieValidation.isValid) {
    missingFields.push("selfieWithId");
    return {
      isValid: false,
      errorMessage: selfieValidation.errorMessage,
      missingFields,
    };
  }

  // Check if back document is required by ID type
  if (selectedType?.requiresBack && !payload.idCardBack) {
    missingFields.push("idCardBack");
    return {
      isValid: false,
      errorMessage: `${selectedType.name} requires photos of both the front and back.`,
      missingFields,
    };
  }

  // Validate back document if provided
  if (payload.idCardBack) {
    const backValidation = validateSingleDocument(payload.idCardBack, "ID Back photo");
    if (!backValidation.isValid) {
      missingFields.push("idCardBack");
      return {
        isValid: false,
        errorMessage: backValidation.errorMessage,
        missingFields,
      };
    }
  }

  return { isValid: true, missingFields: [] };
}

/**
 * Assembles standard FormData payload suitable for React Native multipart upload.
 */
export function createVerificationFormData(payload: VerificationSubmissionPayload): FormData {
  const formData = new FormData();
  formData.append("idType", payload.idType);

  if (payload.idCardFront) {
    formData.append("idCardFront", {
      uri: payload.idCardFront.uri,
      type: payload.idCardFront.type || "image/jpeg",
      name: payload.idCardFront.name || "id_front.jpg",
    } as any);
  }

  if (payload.selfieWithId) {
    formData.append("selfieWithId", {
      uri: payload.selfieWithId.uri,
      type: payload.selfieWithId.type || "image/jpeg",
      name: payload.selfieWithId.name || "selfie.jpg",
    } as any);
  }

  if (payload.idCardBack) {
    formData.append("idCardBack", {
      uri: payload.idCardBack.uri,
      type: payload.idCardBack.type || "image/jpeg",
      name: payload.idCardBack.name || "id_back.jpg",
    } as any);
  }

  return formData;
}

/**
 * Generates sample/simulated document attachments for testing and dev previews.
 */
export function generateSimulatedDocument(
  category: "front" | "back" | "selfie",
  idType: string = "nin"
): VerificationDocument {
  const timestamp = Date.now();
  switch (category) {
    case "front":
      return {
        uri: `file://simulated_uploads/${idType}_front_${timestamp}.jpg`,
        name: `${idType}_front.jpg`,
        type: "image/jpeg",
        sizeBytes: 1.4 * 1024 * 1024, // 1.4 MB
      };
    case "back":
      return {
        uri: `file://simulated_uploads/${idType}_back_${timestamp}.jpg`,
        name: `${idType}_back.jpg`,
        type: "image/jpeg",
        sizeBytes: 1.2 * 1024 * 1024, // 1.2 MB
      };
    case "selfie":
      return {
        uri: `file://simulated_uploads/selfie_with_${idType}_${timestamp}.jpg`,
        name: "selfie_with_id.jpg",
        type: "image/jpeg",
        sizeBytes: 2.1 * 1024 * 1024, // 2.1 MB
      };
  }
}
