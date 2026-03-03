import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';
import { Plus } from 'lucide-react';
import InlineCellEditor from './InlineCellEditor';

export default function InlineNewRow({ schema, baseId, tableId, disabled }) {
  const [newRowValues, setNewRowValues] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (fieldId, value) => {
    setNewRowValues(prev => ({
      ...prev,
      [fieldId]: value,
    }));
  };

  const handleSubmit = async () => {
    if (Object.keys(newRowValues).length === 0) {
      toast.error('Add at least one field');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await base44.functions.invoke('airtableWriteRecord', {
        baseId,
        tableId,
        fields: newRowValues,
      });
      setNewRowValues({});
      toast.success('Record created');
      window.location.reload();
    } catch (error) {
      toast.error('Failed to create record');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <tr className="border-b border-gray-200 bg-blue-50 hover:bg-blue-100">
      <td className="w-12 p-2"></td>
      <td className="w-16 px-3 py-2 text-center cursor-pointer" onClick={handleSubmit}>
        <Plus className="w-4 h-4 mx-auto text-blue-600" />
      </td>
      {schema.map(field => (
        <td key={field.id} className="px-3 py-2 text-sm border-r border-gray-200">
          <InlineCellEditor
            value={newRowValues[field.id]}
            field={field}
            onChange={(value) => handleChange(field.id, value)}
            disabled={disabled}
          />
        </td>
      ))}
    </tr>
  );
}