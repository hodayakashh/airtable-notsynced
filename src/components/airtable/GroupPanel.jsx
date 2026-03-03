import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Layers, X } from 'lucide-react';

export default function GroupPanel({ schema, groupBy, setGroupBy, disabled }) {
  const [isOpen, setIsOpen] = useState(false);

  const handleSelect = (fieldId) => {
    setGroupBy(fieldId);
    setIsOpen(false);
  };

  const handleClear = () => {
    setGroupBy(null);
    setIsOpen(false);
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          disabled={disabled}
          className={groupBy ? 'bg-blue-50 border-blue-200' : ''}
        >
          <Layers className="w-4 h-4" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-64 p-4 space-y-3">
        <Select value={groupBy || ''} onValueChange={handleSelect}>
          <SelectTrigger>
            <SelectValue placeholder="Group by field" />
          </SelectTrigger>
          <SelectContent>
            {schema.map(field => (
              <SelectItem key={field.id} value={field.id}>{field.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        {groupBy && (
          <Button variant="outline" size="sm" onClick={handleClear} className="w-full">
            <X className="w-4 h-4 mr-2" /> Clear grouping
          </Button>
        )}
      </PopoverContent>
    </Popover>
  );
}