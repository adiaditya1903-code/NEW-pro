export interface ValidationResult {
  valid: boolean;
  value?: string;
  error?: string;
}

export function validateNickname(raw: string): ValidationResult {
  const trimmed = raw.trim().replace(/\s+/g, ' ');
  if (!trimmed) {
    return { valid: false, error: 'Please enter your nickname.' };
  }
  if (trimmed.length > 50 || !/^[A-Za-z\s'-]+$/.test(trimmed) || !/[A-Za-z]/.test(trimmed)) {
    return { valid: false, error: 'Please enter a valid nickname.' };
  }
  return { valid: true, value: trimmed };
}

export function validateIndianPhone(raw: string): ValidationResult {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { valid: true, value: '' };
  }
  const normalized = trimmed.replace(/[\s-]+/g, '');
  if (!/^(?:\+91)?[6-9]\d{9}$/.test(normalized)) {
    return { valid: false, error: 'Please enter a valid 10-digit mobile number.' };
  }
  const digits = normalized.startsWith('+91') ? normalized.slice(3) : normalized;
  return { valid: true, value: `+91${digits}` };
}
