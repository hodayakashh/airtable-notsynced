import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Plus, Trash2, Filter } from 'lucide-react';

export default function FilterPanel({ schema, filters, setFilters, disabled }) {
  const [isOpen, setIsOpen] = useState(false);

  const operators = ['contains', 'does_not_contain', 'equals', 'not_equals', 'is_empty', 'is_not_empty', 'greater_than', 'less_than'];

  const addFilter = () => {
    setFilters([...filters, { field: schema[0]?.id || '', operator: 'contains', value: '' }]);
  };

  const removeFilter = (index) => {
    setFilters(filters.filter((_, i) => i !== index));
  };

  const updateFilter = (index, key, value) => {
    const updated = [...filters];
    updated[index] = { ...updated[index], [key]: value };
    setFilters(updated);
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          disabled={disabled}
          className={filters.length > 0 ? 'bg-blue-50 border-blue-200' : ''}
        >
          <Filter className="w-4 h-4" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-4 space-y-4">
        <div className="space-y-3">
          {filters.map((filter, idx) => (
            <div key={idx} className="flex gap-2">
              <Select value={filter.field} onValueChange={(val) => updateFilter(idx, 'field', val)}>
                <SelectTrigger className="w-24">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {schema.map(field => (
                    <SelectItem key={field.id} value={field.id}>{field.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={filter.operator} onValueChange={(val) => updateFilter(idx, 'operator', val)}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {operators.map(op => (
                    <SelectItem key={op} value={op}>{op.replace(/_/g, ' ')}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {!['is_empty', 'is_not_empty'].includes(filter.operator) && (
                <Input
                  value={filter.value}
                  onChange={(e) => updateFilter(idx, 'value', e.target.value)}
                  placeholder="Value"
                  className="flex-1"
                />
              )}
              <Button
                variant="ghost"
                size="icon"
                onClick={() => removeFilter(idx)}
                className="text-red-600 hover:text-red-700"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          ))}
        </div>
        <Button variant="outline" size="sm" onClick={addFilter} className="w-full">
          <Plus className="w-4 h-4 mr-2" /> Add Filter
        </Button>
      </PopoverContent>
    </Popover>
  );
}