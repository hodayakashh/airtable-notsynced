import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Plus, Trash2, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';

export default function SortPanel({ schema, sorts, setSorts, disabled }) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchText, setSearchText] = useState('');

  const addSort = () => {
    setSorts([...sorts, { field: schema[0]?.id || '', direction: 'asc' }]);
  };

  const removeSort = (index) => {
    setSorts(sorts.filter((_, i) => i !== index));
  };

  const updateSort = (index, key, value) => {
    const updated = [...sorts];
    updated[index] = { ...updated[index], [key]: value };
    setSorts(updated);
  };

  const filteredSchema = schema.filter(field =>
    field.name.toLowerCase().includes(searchText.toLowerCase())
  );

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          disabled={disabled}
          className={sorts.length > 0 ? 'bg-blue-50 border-blue-200' : ''}
        >
          <ArrowUpDown className="w-4 h-4" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-4 space-y-4">
        <div className="space-y-3">
          {sorts.map((sort, idx) => (
            <div key={idx} className="flex gap-2 items-center">
              <Select value={sort.field} onValueChange={(val) => updateSort(idx, 'field', val)}>
                <SelectTrigger className="flex-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {schema.map(field => (
                    <SelectItem key={field.id} value={field.id}>{field.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                variant="outline"
                size="icon"
                onClick={() => updateSort(idx, 'direction', sort.direction === 'asc' ? 'desc' : 'asc')}
              >
                {sort.direction === 'asc' ? (
                  <ArrowUp className="w-4 h-4" />
                ) : (
                  <ArrowDown className="w-4 h-4" />
                )}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => removeSort(idx)}
                className="text-red-600 hover:text-red-700"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          ))}
        </div>
        <div className="pt-2 space-y-2">
          <Input
            placeholder="Search fields..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            className="text-sm"
          />
          <div className="max-h-40 overflow-y-auto space-y-1">
            {filteredSchema.map(field => (
              <div
                key={field.id}
                onClick={() => {
                  addSort();
                  setSearchText('');
                }}
                className="p-2 rounded hover:bg-gray-100 cursor-pointer text-sm"
              >
                {field.name}
              </div>
            ))}
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={addSort} className="w-full">
          <Plus className="w-4 h-4 mr-2" /> Add sort
        </Button>
      </PopoverContent>
    </Popover>
  );
}