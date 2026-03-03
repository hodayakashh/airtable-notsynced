import React, { useState, useEffect, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RefreshCw, Filter, Layers, ArrowUpDown, Trash2, Save } from 'lucide-react';
import { toast } from 'sonner';
import FilterPanel from '@/components/airtable/FilterPanel';
import GroupPanel from '@/components/airtable/GroupPanel';
import SortPanel from '@/components/airtable/SortPanel';
import RateLimitOverlay from '@/components/airtable/RateLimitOverlay';
import RecordsTable from '@/components/airtable/RecordsTable';

export default function AirtableExplorer() {
  const [bases, setBases] = useState([]);
  const [selectedBase, setSelectedBase] = useState(null);
  const [tables, setTables] = useState([]);
  const [selectedTable, setSelectedTable] = useState(null);
  const [schema, setSchema] = useState([]);
  const [records, setRecords] = useState([]);
  const [currentOffset, setCurrentOffset] = useState(null);
  const [totalCount, setTotalCount] = useState(null);
  const [loading, setLoading] = useState(false);
  const [dirtyRecords, setDirtyRecords] = useState(new Map());
  const [selectedRecords, setSelectedRecords] = useState(new Set());
  const [filters, setFilters] = useState([]);
  const [groupBy, setGroupBy] = useState(null);
  const [sorts, setSorts] = useState([]);
  const [rateLimited, setRateLimited] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const rateLimitTimer = useRef(null);

  // Fetch bases on load
  useEffect(() => {
    const fetchBases = async () => {
      try {
        const response = await base44.functions.invoke('airtableGetBases', {});
        setBases(response.data.bases || []);
      } catch (error) {
        toast.error('Failed to fetch bases');
      }
    };
    fetchBases();
  }, []);

  // Fetch tables when base is selected
  useEffect(() => {
    if (!selectedBase) return;

    const fetchTables = async () => {
      try {
        const response = await base44.functions.invoke('airtableGetSchema', { baseId: selectedBase });
        setTables(response.data.tables || []);
        setSelectedTable(null);
        setRecords([]);
        setSchema([]);
      } catch (error) {
        if (error.response?.data?.code === 'SESSION_EXPIRED') {
          toast.error('Your session has expired. Please re-authorize Airtable.');
        } else if (error.response?.status === 429) {
          handleRateLimit();
        } else {
          toast.error('Failed to fetch tables');
        }
      }
    };
    fetchTables();
  }, [selectedBase]);

  // Fetch records and count when table is selected
  useEffect(() => {
    if (!selectedBase || !selectedTable) return;

    const fetchData = async () => {
      setLoading(true);
      try {
        // Fetch records
        const recordsResponse = await base44.functions.invoke('airtableGetRecords', {
          baseId: selectedBase,
          tableId: selectedTable,
          pageSize: 100,
        });
        setRecords(recordsResponse.data.records || []);
        setCurrentOffset(recordsResponse.data.offset);
        setDirtyRecords(new Map());
        setSelectedRecords(new Set());

        // Build schema from table
        const table = tables.find(t => t.id === selectedTable);
        if (table?.fields) {
          setSchema(table.fields);
        }
      } catch (error) {
        if (error.response?.data?.code === 'SESSION_EXPIRED') {
          toast.error('Your session has expired. Please re-authorize Airtable.');
        } else if (error.response?.status === 429) {
          handleRateLimit();
        } else {
          toast.error('Failed to fetch records');
        }
      } finally {
        setLoading(false);
      }

      // Fetch count in background
      setTimeout(async () => {
        try {
          const countResponse = await base44.functions.invoke('airtableCountRecords', {
            baseId: selectedBase,
            tableId: selectedTable,
          });
          setTotalCount(countResponse.data.count);
        } catch (error) {
          console.error('Failed to fetch count:', error);
        }
      }, 500);
    };

    fetchData();
  }, [selectedBase, selectedTable]);

  const handleRateLimit = () => {
    setRateLimited(true);
    setCountdown(30);

    if (rateLimitTimer.current) clearInterval(rateLimitTimer.current);
    rateLimitTimer.current = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(rateLimitTimer.current);
          setRateLimited(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleRefresh = async () => {
    if (!selectedBase || !selectedTable) return;
    try {
      const response = await base44.functions.invoke('airtableGetRecords', {
        baseId: selectedBase,
        tableId: selectedTable,
        pageSize: 100,
      });
      setRecords(response.data.records || []);
      setCurrentOffset(response.data.offset);
      toast.success('Refreshed');
    } catch (error) {
      if (error.response?.status === 429) {
        handleRateLimit();
      } else {
        toast.error('Failed to refresh');
      }
    }
  };

  const handleLoadMore = async () => {
    if (!selectedBase || !selectedTable || !currentOffset) return;
    try {
      const response = await base44.functions.invoke('airtableGetRecords', {
        baseId: selectedBase,
        tableId: selectedTable,
        pageSize: 100,
        offset: currentOffset,
      });
      setRecords([...records, ...(response.data.records || [])]);
      setCurrentOffset(response.data.offset);
    } catch (error) {
      if (error.response?.status === 429) {
        handleRateLimit();
      } else {
        toast.error('Failed to load more');
      }
    }
  };

  const handleSaveDirty = async () => {
    const recordsToUpdate = Array.from(dirtyRecords.entries()).map(([id, fields]) => ({
      id,
      fields,
    }));

    try {
      await base44.functions.invoke('airtableBatchUpdate', {
        baseId: selectedBase,
        tableId: selectedTable,
        records: recordsToUpdate,
      });
      setDirtyRecords(new Map());
      toast.success(`Saved ${recordsToUpdate.length} records`);
      handleRefresh();
    } catch (error) {
      if (error.response?.status === 429) {
        handleRateLimit();
      } else {
        toast.error('Failed to save');
      }
    }
  };

  const handleDiscardDirty = () => {
    setDirtyRecords(new Map());
    toast.success('Changes discarded');
  };

  const handleDeleteSelected = async () => {
    if (selectedRecords.size === 0) return;

    if (!window.confirm(`Delete ${selectedRecords.size} record(s)?`)) return;

    const recordIds = Array.from(selectedRecords);
    try {
      await base44.functions.invoke('airtableBatchDelete', {
        baseId: selectedBase,
        tableId: selectedTable,
        recordIds,
      });
      setSelectedRecords(new Set());
      toast.success(`Deleted ${recordIds.length} records`);
      handleRefresh();
    } catch (error) {
      if (error.response?.status === 429) {
        handleRateLimit();
      } else {
        toast.error('Failed to delete');
      }
    }
  };

  return (
    <div className="w-full h-screen flex flex-col bg-gray-50">
      {rateLimited && <RateLimitOverlay countdown={countdown} />}

      {/* Header */}
      <div className="bg-white border-b border-gray-200 p-4 space-y-3">
        <div className="flex gap-4 items-center">
          <Select value={selectedBase || ''} onValueChange={setSelectedBase}>
            <SelectTrigger className="w-64">
              <SelectValue placeholder="Select a base" />
            </SelectTrigger>
            <SelectContent>
              {bases.map(base => (
                <SelectItem key={base.id} value={base.id}>{base.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={selectedTable || ''} onValueChange={setSelectedTable} disabled={!selectedBase}>
            <SelectTrigger className="w-64">
              <SelectValue placeholder="Select a table" />
            </SelectTrigger>
            <SelectContent>
              {tables.map(table => (
                <SelectItem key={table.id} value={table.id}>{table.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={!selectedTable || loading || rateLimited}
          >
            <RefreshCw className="w-4 h-4" />
          </Button>

          <FilterPanel schema={schema} filters={filters} setFilters={setFilters} disabled={rateLimited} />
          <GroupPanel schema={schema} groupBy={groupBy} setGroupBy={setGroupBy} disabled={rateLimited} />
          <SortPanel schema={schema} sorts={sorts} setSorts={setSorts} disabled={rateLimited} />
        </div>

        {selectedTable && totalCount !== null && (
          <div className="text-sm text-gray-600">
            Loaded {records.length} of {totalCount} records
          </div>
        )}

        {!selectedBase && (
          <div className="text-center py-8 text-gray-500">
            Select a base to get started
          </div>
        )}

        {selectedBase && !selectedTable && (
          <div className="text-center py-8 text-gray-500">
            Select a table to view records
          </div>
        )}
      </div>

      {/* Table */}
      {selectedBase && selectedTable && (
        <div className="flex-1 overflow-auto">
          {records.length === 0 && !loading ? (
            <div className="text-center py-8 text-gray-500">
              This table is empty. Add a record below.
            </div>
          ) : (
            <>
              <RecordsTable
                records={records}
                schema={schema}
                baseId={selectedBase}
                tableId={selectedTable}
                dirtyRecords={dirtyRecords}
                setDirtyRecords={setDirtyRecords}
                selectedRecords={selectedRecords}
                setSelectedRecords={setSelectedRecords}
                disabled={rateLimited}
              />
              {currentOffset && (
                <div className="p-4 text-center border-t">
                  <Button variant="outline" onClick={handleLoadMore} disabled={rateLimited}>
                    Load more
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Floating bars */}
      {dirtyRecords.size > 0 && (
        <div className="bg-yellow-50 border-t border-yellow-200 p-4 flex items-center justify-between">
          <span className="text-sm font-medium text-yellow-900">
            {dirtyRecords.size} unsaved {dirtyRecords.size === 1 ? 'change' : 'changes'}
          </span>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handleDiscardDirty}>
              Discard
            </Button>
            <Button size="sm" onClick={handleSaveDirty} className="bg-blue-600 hover:bg-blue-700 text-white">
              <Save className="w-4 h-4 mr-2" />
              Save
            </Button>
          </div>
        </div>
      )}

      {selectedRecords.size > 0 && (
        <div className="bg-gray-900 text-white p-4 flex items-center justify-between">
          <span className="text-sm font-medium">
            {selectedRecords.size} selected
          </span>
          <Button size="sm" variant="destructive" onClick={handleDeleteSelected}>
            <Trash2 className="w-4 h-4 mr-2" />
            Delete
          </Button>
        </div>
      )}
    </div>
  );
}