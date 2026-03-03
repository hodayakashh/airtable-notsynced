import React, { useState } from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import InlineCellEditor from './InlineCellEditor';
import InlineNewRow from './InlineNewRow';

export default function RecordsTable({
  records,
  schema,
  baseId,
  tableId,
  dirtyRecords,
  setDirtyRecords,
  selectedRecords,
  setSelectedRecords,
  disabled,
}) {
  const [colWidths, setColWidths] = useState({});
  const [resizing, setResizing] = useState(null);

  const isEditableField = (field) => {
    const editableTypes = [
      'checkbox', 'singleSelect', 'date', 'dateTime', 'number', 'currency',
      'percent', 'rating', 'duration', 'multilineText', 'richText', 'text'
    ];
    return editableTypes.includes(field.type);
  };

  const handleCellChange = (recordId, fieldId, value) => {
    const updated = new Map(dirtyRecords);
    if (!updated.has(recordId)) {
      updated.set(recordId, {});
    }
    updated.get(recordId)[fieldId] = value;
    setDirtyRecords(updated);
  };

  const handleMouseDown = (fieldId, e) => {
    e.preventDefault();
    setResizing(fieldId);
  };

  React.useEffect(() => {
    if (!resizing) return;

    const handleMouseMove = (e) => {
      setColWidths(prev => ({
        ...prev,
        [resizing]: Math.max(80, prev[resizing] || 150) + e.movementX,
      }));
    };

    const handleMouseUp = () => {
      setResizing(null);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [resizing]);

  const defaultColWidth = (field) => {
    if (['number', 'currency', 'percent', 'rating', 'duration'].includes(field.type)) {
      return 80;
    }
    return 150;
  };

  const isNumericField = (field) => {
    return ['number', 'currency', 'percent', 'rating', 'duration'].includes(field.type);
  };

  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full border-collapse bg-white">
        <thead>
          <tr className="border-b border-gray-200 bg-gray-50 sticky top-0">
            <th className="w-12 p-2 text-left">
              <Checkbox
                checked={selectedRecords.size === records.length && records.length > 0}
                onChange={(e) => {
                  if (e.target.checked) {
                    setSelectedRecords(new Set(records.map(r => r.id)));
                  } else {
                    setSelectedRecords(new Set());
                  }
                }}
              />
            </th>
            <th className="w-16 px-3 py-2 text-left text-xs font-semibold text-gray-700 border-r border-gray-200">
              #
            </th>
            {schema.map(field => (
              <th
                key={field.id}
                className="px-3 py-2 text-left text-xs font-semibold text-gray-700 border-r border-gray-200 relative"
                style={{ width: colWidths[field.id] || defaultColWidth(field) }}
              >
                {field.name}
                <div
                  className="absolute right-0 top-0 h-full w-1 cursor-col-resize hover:bg-blue-400 bg-transparent transition"
                  onMouseDown={(e) => handleMouseDown(field.id, e)}
                />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {records.map(record => {
            const isDirty = dirtyRecords.has(record.id);
            return (
              <tr
                key={record.id}
                className={`border-b border-gray-200 ${isDirty ? 'bg-yellow-50' : 'hover:bg-gray-50'}`}
              >
                <td className="w-12 p-2">
                  <Checkbox
                    checked={selectedRecords.has(record.id)}
                    onChange={(e) => {
                      const updated = new Set(selectedRecords);
                      if (e.target.checked) {
                        updated.add(record.id);
                      } else {
                        updated.delete(record.id);
                      }
                      setSelectedRecords(updated);
                    }}
                  />
                </td>
                <td className="w-16 px-3 py-2 text-xs text-gray-600 border-r border-gray-200 font-mono">
                  {record.id}
                </td>
                {schema.map(field => (
                  <td
                    key={field.id}
                    className={`px-3 py-2 text-sm border-r border-gray-200 ${
                      isNumericField(field) ? 'text-right' : 'text-left'
                    }`}
                    style={{ width: colWidths[field.id] || defaultColWidth(field) }}
                  >
                    {isEditableField(field) ? (
                      <InlineCellEditor
                        value={dirtyRecords.get(record.id)?.[field.id] ?? record.fields?.[field.id]}
                        field={field}
                        onChange={(value) => handleCellChange(record.id, field.id, value)}
                        disabled={disabled || dirtyRecords.size >= 10 && !isDirty}
                      />
                    ) : (
                      <span className="text-gray-700">{String(record.fields?.[field.id] || '')}</span>
                    )}
                  </td>
                ))}
              </tr>
            );
          })}
          <InlineNewRow
            schema={schema}
            baseId={baseId}
            tableId={tableId}
            disabled={disabled}
          />
        </tbody>
      </table>
    </div>
  );
}