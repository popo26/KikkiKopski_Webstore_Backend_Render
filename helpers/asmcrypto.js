import { AES_GCM, string_to_bytes, bytes_to_string } from "asmcrypto.js";
import * as base64 from "base64-js";

// Convert a Base64-encoded string to an array of bytes
function base64ToBytes(base64Str) {
  return base64.toByteArray(base64Str);
}

export const decryptText = (encryptedText, secretKey) => {
  if (secretKey.length !== 32) {
    throw new Error("Key must be 32 bytes long");
  }

  //   console.log("Received encryptedText:", encryptedText);
  //   console.log("Received secretKey:", secretKey);

  // Convert Base64-encoded string to bytes
  const combinedData = base64ToBytes(encryptedText);

  //   console.log("Combined Data (Bytes):", combinedData);
  //   console.log("Combined Data Length:", combinedData.length);

  if (combinedData.length < 12) {
    throw new Error("Combined data length is too short to extract IV");
  }

  // Extract IV and encrypted bytes
  const iv = combinedData.slice(0, 12);
  const encryptedBytes = combinedData.slice(12);

  const keyBytes = string_to_bytes(secretKey);

  try {
    // Decrypting the text
    const decryptedBytes = AES_GCM.decrypt(encryptedBytes, keyBytes, iv);
    return bytes_to_string(decryptedBytes);
  } catch (error) {
    console.error("Decryption error:", error.message);
    throw error;
  }
};
