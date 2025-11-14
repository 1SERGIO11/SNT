import { useState, useEffect } from 'react';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Label } from './ui/label';

interface PhoneInputProps {
  value: string;
  onChange: (value: string) => void;
  id?: string;
  placeholder?: string;
}

// Phone formatting utilities
const formatPhoneNumber = (value: string, countryCode: string): string => {
  // Remove all non-digit characters
  const digits = value.replace(/\D/g, '');
  
  if (countryCode === '+7') {
    // Russian format: +7 (XXX) XXX-XX-XX
    if (digits.length === 0) return '';
    if (digits.length <= 3) return `(${digits}`;
    if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
    if (digits.length <= 8) return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6, 8)}-${digits.slice(8, 10)}`;
  } else if (countryCode === '+375') {
    // Belarus format: +375 (XX) XXX-XX-XX
    if (digits.length === 0) return '';
    if (digits.length <= 2) return `(${digits}`;
    if (digits.length <= 5) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2, 5)}-${digits.slice(5)}`;
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 5)}-${digits.slice(5, 7)}-${digits.slice(7, 9)}`;
  } else if (countryCode === '+380') {
    // Ukraine format: +380 (XX) XXX-XX-XX
    if (digits.length === 0) return '';
    if (digits.length <= 2) return `(${digits}`;
    if (digits.length <= 5) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2, 5)}-${digits.slice(5)}`;
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 5)}-${digits.slice(5, 7)}-${digits.slice(7, 9)}`;
  }
  
  return value;
};

const extractPhoneData = (fullValue: string): { countryCode: string; localNumber: string } => {
  // Try to extract country code
  if (fullValue.startsWith('+7 ')) {
    return { countryCode: '+7', localNumber: fullValue.slice(3) };
  } else if (fullValue.startsWith('+375 ')) {
    return { countryCode: '+375', localNumber: fullValue.slice(5) };
  } else if (fullValue.startsWith('+380 ')) {
    return { countryCode: '+380', localNumber: fullValue.slice(5) };
  }
  
  // Default to +7 if no country code
  return { countryCode: '+7', localNumber: fullValue.replace(/^\+7\s*/, '') };
};

export function PhoneInput({ value, onChange, id, placeholder }: PhoneInputProps) {
  const { countryCode: initialCode, localNumber: initialNumber } = extractPhoneData(value);
  const [countryCode, setCountryCode] = useState(initialCode);
  const [localNumber, setLocalNumber] = useState(initialNumber);

  useEffect(() => {
    const { countryCode: newCode, localNumber: newNumber } = extractPhoneData(value);
    setCountryCode(newCode);
    setLocalNumber(newNumber);
  }, [value]);

  const handlePhoneChange = (newValue: string) => {
    const formatted = formatPhoneNumber(newValue, countryCode);
    setLocalNumber(formatted);
    onChange(`${countryCode} ${formatted}`);
  };

  const handleCountryChange = (newCode: string) => {
    setCountryCode(newCode);
    // Reformat with new country code
    const formatted = formatPhoneNumber(localNumber, newCode);
    setLocalNumber(formatted);
    onChange(`${newCode} ${formatted}`);
  };

  return (
    <div className="space-y-2">
      <Label htmlFor={id} className="text-gray-900 dark:text-gray-100">Телефон</Label>
      <div className="flex gap-2">
        <Select value={countryCode} onValueChange={handleCountryChange}>
          <SelectTrigger className="w-[120px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="+7">🇷🇺 +7</SelectItem>
            <SelectItem value="+375">🇧🇾 +375</SelectItem>
            <SelectItem value="+380">🇺🇦 +380</SelectItem>
          </SelectContent>
        </Select>
        <Input
          id={id}
          type="tel"
          value={localNumber}
          onChange={(e) => handlePhoneChange(e.target.value)}
          placeholder={placeholder || '(XXX) XXX-XX-XX'}
          className="flex-1"
          maxLength={20}
        />
      </div>
      <p className="text-xs text-gray-500 dark:text-gray-400">
        Полный номер: {countryCode} {localNumber || '(XXX) XXX-XX-XX'}
      </p>
    </div>
  );
}
