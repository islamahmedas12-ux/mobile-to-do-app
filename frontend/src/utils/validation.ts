// Validation utilities for authentication forms

export interface PasswordValidation {
  isValid: boolean;
  strength: 'weak' | 'medium' | 'strong' | 'very-strong';
  score: number;
  feedback: string[];
}

export const validatePassword = (password: string): PasswordValidation => {
  const feedback: string[] = [];
  let score = 0;

  // Length check
  if (password.length < 8) {
    feedback.push('كلمة المرور يجب أن تكون 8 أحرف على الأقل');
  } else if (password.length >= 8) {
    score += 1;
  }

  // Uppercase letter check
  if (!/[A-Z]/.test(password)) {
    feedback.push('يجب أن تحتوي على حرف كبير (A-Z)');
  } else {
    score += 1;
  }

  // Lowercase letter check
  if (!/[a-z]/.test(password)) {
    feedback.push('يجب أن تحتوي على حرف صغير (a-z)');
  } else {
    score += 1;
  }

  // Number check
  if (!/\d/.test(password)) {
    feedback.push('يجب أن تحتوي على رقم (0-9)');
  } else {
    score += 1;
  }

  // Special character check (optional but recommended)
  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
    feedback.push('يُنصح بإضافة رمز خاص (!@#$%^&*)');
  } else {
    score += 1;
  }

  // Common patterns check
  const commonPatterns = [
    /123456/,
    /password/i,
    /qwerty/i,
    /admin/i,
    /welcome/i,
  ];

  if (commonPatterns.some(pattern => pattern.test(password))) {
    feedback.push('تجنب استخدام كلمات مرور شائعة');
    score = Math.max(0, score - 1);
  }

  // Sequential characters check
  if (/(.)\1{2,}/.test(password)) {
    feedback.push('تجنب تكرار الأحرف');
    score = Math.max(0, score - 1);
  }

  let strength: PasswordValidation['strength'];
  if (score <= 1) {
    strength = 'weak';
  } else if (score === 2) {
    strength = 'medium';
  } else if (score === 3 || score === 4) {
    strength = 'strong';
  } else {
    strength = 'very-strong';
  }

  return {
    isValid: score >= 3 && feedback.filter(f => !f.includes('يُنصح')).length === 0,
    strength,
    score,
    feedback,
  };
};

export const validateEmail = (email: string): { isValid: boolean; message?: string } => {
  if (!email) {
    return { isValid: false, message: 'البريد الإلكتروني مطلوب' };
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return { isValid: false, message: 'البريد الإلكتروني غير صحيح' };
  }

  // Check for common typos
  const commonDomains = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com'];
  const domain = email.split('@')[1]?.toLowerCase();

  if (domain) {
    // Check for common typos in domains
    const typos: Record<string, string> = {
      'gmial.com': 'gmail.com',
      'gmai.com': 'gmail.com',
      'yahooo.com': 'yahoo.com',
      'hotmial.com': 'hotmail.com',
    };

    if (typos[domain]) {
      return {
        isValid: false,
        message: `هل تقصد ${email.replace(domain, typos[domain])}؟`
      };
    }
  }

  return { isValid: true };
};

export const validateName = (name: string): { isValid: boolean; message?: string } => {
  if (!name) {
    return { isValid: false, message: 'الاسم مطلوب' };
  }

  if (name.length < 2) {
    return { isValid: false, message: 'الاسم يجب أن يكون حرفين على الأقل' };
  }

  if (name.length > 50) {
    return { isValid: false, message: 'الاسم يجب ألا يزيد عن 50 حرف' };
  }

  // Check for valid characters (Arabic, English, and spaces)
  const nameRegex = /^[\u0600-\u06FFa-zA-Z\s]+$/;
  if (!nameRegex.test(name)) {
    return { isValid: false, message: 'الاسم يجب أن يحتوي على أحرف فقط' };
  }

  return { isValid: true };
};

export const sanitizeInput = (input: string): string => {
  return input.trim().replace(/\s+/g, ' ');
};

export const formatEmailForDisplay = (email: string): string => {
  if (email.length <= 20) return email;

  const [username, domain] = email.split('@');
  if (username.length <= 10) return email;

  return `${username.substring(0, 3)}...${username.slice(-3)}@${domain}`;
};

export const generateStrongPassword = (length: number = 12): string => {
  const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const lowercase = 'abcdefghijklmnopqrstuvwxyz';
  const numbers = '0123456789';
  const symbols = '!@#$%^&*()_+-=[]{}|;:,.<>?';

  let password = '';

  // Ensure at least one character from each category
  password += uppercase[Math.floor(Math.random() * uppercase.length)];
  password += lowercase[Math.floor(Math.random() * lowercase.length)];
  password += numbers[Math.floor(Math.random() * numbers.length)];
  password += symbols[Math.floor(Math.random() * symbols.length)];

  const allChars = uppercase + lowercase + numbers + symbols;

  // Fill the rest randomly
  for (let i = password.length; i < length; i++) {
    password += allChars[Math.floor(Math.random() * allChars.length)];
  }

  // Shuffle the password
  return password.split('').sort(() => Math.random() - 0.5).join('');
};