import { useState, useEffect } from 'react';
import * as XLSX from 'xlsx';
import { ChevronLeft, ChevronRight, Search, Loader } from 'lucide-react';

/**
 * DataPreview Component
 * Parses and displays a preview of uploaded file data
 * Handles files with 90+ columns gracefully with horizontal scrolling and search
 */
const DataPreview = ({ file, onDataParsed }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [parsedData, setParsedData] = useState(null);
  const [previewRowCount, setPreviewRowCount] = useState(10);
  const [columnSearch, setColumnSearch] = useState('');

  useEffect(() => {
    if (!file) return;

    parseFile(file);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [file]);

  const parseFile = async (file) => {
    setIsLoading(true);
    setError(null);

    try {
      const reader = new FileReader();

      reader.onload = (e) => {
        try {
          const data = e.target.result;
          let workbook;

          // Parse based on file type
          if (file.name.endsWith('.csv')) {
            workbook = XLSX.read(data, { type: 'binary' });
          } else {
            workbook = XLSX.read(data, { type: 'array' });
          }

          // Get first sheet
          const firstSheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[firstSheetName];

          // Convert to JSON
          const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

          if (jsonData.length === 0) {
            throw new Error('File is empty or contains no data');
          }

          // Extract headers (first row)
          const headers = jsonData[0];
          
          // Extract data rows (remaining rows)
          const rows = jsonData.slice(1).filter(row => {
            // Filter out completely empty rows
            return row.some(cell => cell !== null && cell !== undefined && cell !== '');
          });

          const parsed = {
            headers: headers.map(h => String(h || '')),
            rows: rows,
            totalRows: rows.length,
            totalColumns: headers.length,
          };

          setParsedData(parsed);
          setIsLoading(false);

          // Notify parent component
          if (onDataParsed) {
            onDataParsed(parsed);
          }
        } catch (err) {
          console.error('Error parsing file:', err);
          setError('Failed to parse file. Please ensure it is a valid CSV or Excel file.');
          setIsLoading(false);
        }
      };

      reader.onerror = () => {
        setError('Failed to read file. Please try again.');
        setIsLoading(false);
      };

      // Read file based on extension
      if (file.name.endsWith('.csv')) {
        reader.readAsBinaryString(file);
      } else {
        reader.readAsArrayBuffer(file);
      }
    } catch (err) {
      console.error('Error reading file:', err);
      setError('An error occurred while reading the file.');
      setIsLoading(false);
    }
  };

  // Filter columns based on search
  const getFilteredColumns = () => {
    if (!parsedData) return [];
    
    if (!columnSearch) {
      return parsedData.headers.map((header, index) => ({ header, index }));
    }

    const searchLower = columnSearch.toLowerCase();
    return parsedData.headers
      .map((header, index) => ({ header, index }))
      .filter(({ header }) => header.toLowerCase().includes(searchLower));
  };

  // Handle scroll navigation
  const handleScrollLeft = () => {
    const container = document.getElementById('preview-table-container');
    if (container) {
      container.scrollLeft -= 300;
    }
  };

  const handleScrollRight = () => {
    const container = document.getElementById('preview-table-container');
    if (container) {
      container.scrollLeft += 300;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <Loader className="animate-spin h-12 w-12 text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Parsing file...</p>
          <p className="text-sm text-gray-500 mt-2">This may take a moment for large files</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg bg-red-50 border border-red-200 p-6">
        <div className="flex items-start space-x-3">
          <div className="flex-shrink-0">
            <svg className="h-6 w-6 text-red-600" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                clipRule="evenodd"
              />
            </svg>
          </div>
          <div>
            <h3 className="text-sm font-medium text-red-900">Error parsing file</h3>
            <p className="mt-2 text-sm text-red-700">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  if (!parsedData) {
    return null;
  }

  const filteredColumns = getFilteredColumns();
  const displayRows = parsedData.rows.slice(0, previewRowCount);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Preview Data</h2>
        <p className="text-gray-600">
          Review your data before uploading. Showing {displayRows.length} of {parsedData.totalRows} rows.
        </p>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-sm text-blue-600 font-medium">Total Rows</p>
          <p className="text-2xl font-bold text-blue-900">{parsedData.totalRows.toLocaleString()}</p>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <p className="text-sm text-green-600 font-medium">Total Columns</p>
          <p className="text-2xl font-bold text-green-900">{parsedData.totalColumns}</p>
        </div>
        <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
          <p className="text-sm text-purple-600 font-medium">Preview Rows</p>
          <p className="text-2xl font-bold text-purple-900">{displayRows.length}</p>
        </div>
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
          <p className="text-sm text-amber-600 font-medium">File Size</p>
          <p className="text-2xl font-bold text-amber-900">
            {(file.size / 1024 / 1024).toFixed(1)} MB
          </p>
        </div>
      </div>

      {/* Column search (helpful for 90+ columns) */}
      {parsedData.totalColumns > 10 && (
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Search columns..."
            value={columnSearch}
            onChange={(e) => setColumnSearch(e.target.value)}
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
          />
          {columnSearch && (
            <p className="mt-1 text-sm text-gray-600">
              Showing {filteredColumns.length} of {parsedData.totalColumns} columns
            </p>
          )}
        </div>
      )}

      {/* Table preview */}
      <div className="relative border border-gray-300 rounded-lg bg-white">
        {/* Scroll buttons for many columns */}
        {parsedData.totalColumns > 5 && (
          <>
            <button
              onClick={handleScrollLeft}
              className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white border border-gray-300 rounded-r-lg p-2 shadow-lg hover:bg-gray-50"
              title="Scroll left"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              onClick={handleScrollRight}
              className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white border border-gray-300 rounded-l-lg p-2 shadow-lg hover:bg-gray-50"
              title="Scroll right"
            >
              <ChevronRight size={20} />
            </button>
          </>
        )}

        {/* Scrollable table container */}
        <div id="preview-table-container" className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-300">
            <thead className="bg-gray-50">
              <tr>
                {/* Row number column */}
                <th className="sticky left-0 z-20 bg-gray-100 px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-r border-gray-300">
                  #
                </th>
                {/* Data columns */}
                {filteredColumns.map(({ header, index }) => (
                  <th
                    key={index}
                    className="px-3 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider whitespace-nowrap"
                  >
                    <div className="flex items-center space-x-1">
                      <span>{header || `Column ${index + 1}`}</span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {displayRows.map((row, rowIndex) => (
                <tr key={rowIndex} className={rowIndex % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                  {/* Row number */}
                  <td className="sticky left-0 z-10 bg-gray-100 px-3 py-2 text-sm text-gray-500 font-medium border-r border-gray-300">
                    {rowIndex + 1}
                  </td>
                  {/* Data cells */}
                  {filteredColumns.map(({ index: colIndex }) => (
                    <td
                      key={colIndex}
                      className="px-3 py-2 text-sm text-gray-900 whitespace-nowrap max-w-xs truncate"
                      title={row[colIndex]}
                    >
                      {row[colIndex] !== null && row[colIndex] !== undefined
                        ? String(row[colIndex])
                        : ''}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Row count controls */}
      {parsedData.totalRows > 10 && (
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-600">Show rows:</span>
            <div className="flex space-x-2">
              {[10, 25, 50].map((count) => (
                <button
                  key={count}
                  onClick={() => setPreviewRowCount(count)}
                  className={`
                    px-3 py-1 text-sm rounded-lg border
                    ${
                      previewRowCount === count
                        ? 'bg-blue-100 border-blue-300 text-blue-700 font-medium'
                        : 'bg-white border-gray-300 text-gray-600 hover:bg-gray-50'
                    }
                  `}
                >
                  {count}
                </button>
              ))}
            </div>
          </div>
          <p className="text-sm text-gray-500">
            {parsedData.totalRows > previewRowCount &&
              `${parsedData.totalRows - previewRowCount} more rows not shown`}
          </p>
        </div>
      )}

      {/* Info box */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                clipRule="evenodd"
              />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-blue-900">Preview Information</h3>
            <p className="mt-1 text-sm text-blue-700">
              This is a preview of your data. The complete file with all {parsedData.totalRows.toLocaleString()} rows
              will be uploaded. Please verify the columns and data look correct before proceeding.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DataPreview;

