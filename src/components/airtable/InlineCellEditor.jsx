import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function InlineCellEditor({ value, field, onChange, disabled }) {
  const [isEditing, setIsEditing] = useState(false);
  const [tempValue, setTempValue] = useState(value);

  const handleBlur = () => {
    if (tempValue !== value) {
      onChange(tempValue);
    }
    setIsEditing(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleBlur();
    } else if (e.key === 'Escape') {
      setTempValue(value);
      setIsEditing(false);
    }
  };

  if (disabled) {
    return <span className="text-gray-500">{String(value || '')}</span>;
  }

  switch (field.type) {
    case 'checkbox':
      return (
        <Checkbox
          checked={!!value}
          onChange={(e) => onChange(e.target.checked)}
        />
      );

    case 'singleSelect':
      return (
        <Select value={value || ''} onValueChange={onChange}>
          <SelectTrigger className="w-full h-6">
            <SelectValue placeholder="Select..." />
          </SelectTrigger>
          <SelectContent>
            {field.options?.choices?.map(choice => (
              <SelectItem key={choice.id} value={choice.name}>
                {choice.name}
              </SelectItem>
            )) || []}
          </SelectContent>
        </Select>
      );

    case 'date':
      if (!isEditing) {
        return (
          <span
            className="cursor-pointer hover:text-blue-600"
            onClick={() => {
              setIsEditing(true);
              setTempValue(value);
            }}
          >
            {value || ''}
          </span>
        );
      }
      return (
        <input
          type="date"
          value={tempValue || ''}
          onChange={(e) => setTempValue(e.target.value)}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          autoFocus
          className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
        />
      );

    case 'dateTime':
      if (!isEditing) {
        return (
          <span
            className="cursor-pointer hover:text-blue-600"
            onClick={() => {
              setIsEditing(true);
              setTempValue(value);
            }}
          >
            {value || ''}
          </span>
        );
      }
      return (
        <input
          type="datetime-local"
          value={tempValue || ''}
          onChange={(e) => setTempValue(e.target.value)}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          autoFocus
          className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
        />
      );

    case 'number':
    case 'currency':
    case 'percent':
      if (!isEditing) {
        return (
          <span
            className="cursor-pointer hover:text-blue-600"
            onClick={() => {
              setIsEditing(true);
              setTempValue(value);
            }}
          >
            {value || ''}
          </span>
        );
      }
      return (
        <input
          type="number"
          value={tempValue || ''}
          onChange={(e) => setTempValue(e.target.value === '' ? '' : parseFloat(e.target.value))}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          autoFocus
          className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
        />
      );

    case 'rating':
      return (
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map(num => (
            <button
              key={num}
              onClick={() => onChange(num)}
              className={`text-lg ${num <= (value || 0) ? 'text-yellow-400' : 'text-gray-300'}`}
            >
              ★
            </button>
          ))}
        </div>
      );

    case 'duration':
      if (!isEditing) {
        return (
          <span
            className="cursor-pointer hover:text-blue-600"
            onClick={() => {
              setIsEditing(true);
              setTempValue(value);
            }}
          >
            {value || ''}
          </span>
        );
      }
      return (
        <input
          type="number"
          value={tempValue || ''}
          onChange={(e) => setTempValue(e.target.value === '' ? '' : parseInt(e.target.value))}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          autoFocus
          placeholder="Seconds"
          className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
        />
      );

    case 'richText':
    case 'multilineText':
      if (!isEditing) {
        return (
          <span
            className="cursor-pointer hover:text-blue-600"
            onClick={() => {
              setIsEditing(true);
              setTempValue(value);
            }}
          >
            {value || ''}
          </span>
        );
      }
      return (
        <textarea
          value={tempValue || ''}
          onChange={(e) => setTempValue(e.target.value)}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          autoFocus
          className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
          rows={3}
        />
      );

    case 'text':
    default:
      if (!isEditing) {
        return (
          <span
            className="cursor-pointer hover:text-blue-600"
            onClick={() => {
              setIsEditing(true);
              setTempValue(value);
            }}
          >
            {value || ''}
          </span>
        );
      }
      return (
        <input
          type="text"
          value={tempValue || ''}
          onChange={(e) => setTempValue(e.target.value)}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          autoFocus
          className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
        />
      );
  }
}