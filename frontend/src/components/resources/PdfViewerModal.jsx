import { useState, useEffect } from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import resourceService from '../../services/resourceService';

/**
 * Modal that fetches the resource PDF and displays it in an iframe.
 * Use for both teacher and student "View" action.
 * @param {number} resourceId - The resource ID
 * @param {string} title - Resource title for display
 * @param {function} onClose - Callback when modal is closed
 * @param {string} resourceType - 'group' or 'class' (default: 'group')
 * @param {string} userType - 'student' or 'teacher' (required for group resources)
 */
const PdfViewerModal = ({ resourceId, title = 'Resource', onClose, resourceType = 'group', userType = 'student' }) => {
  const [blobUrl, setBlobUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!resourceId) {
      onClose?.();
      return;
    }
    let objectUrl = null;
    
    const fetchPdf = async () => {
      try {
        let blob;
        if (resourceType === 'group') {
          // Use group resource endpoint
          blob = await resourceService.getGroupResourceFileBlob(resourceId, userType);
        } else {
          // Use classic resource endpoint
          blob = await resourceService.getResourceFileBlob(resourceId);
        }
        objectUrl = URL.createObjectURL(blob);
        setBlobUrl(objectUrl);
      } catch (err) {
        setError(err.message || 'Failed to load PDF');
      } finally {
        setLoading(false);
      }
    };
    
    fetchPdf();

    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [resourceId, resourceType, userType, onClose]);

  const handleClose = () => {
    if (blobUrl) URL.revokeObjectURL(blobUrl);
    setBlobUrl(null);
    onClose?.();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={handleClose}>
      <div
        className="bg-white rounded-xl shadow-xl flex flex-col max-w-4xl w-full max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900 truncate">{title}</h2>
          <button
            type="button"
            onClick={handleClose}
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>
        <div className="flex-1 min-h-0 flex items-center justify-center p-4">
          {loading && <p className="text-gray-500">Loading PDF...</p>}
          {error && <p className="text-red-600">{error}</p>}
          {blobUrl && !error && (
            <iframe
              title={title}
              src={blobUrl}
              className="w-full h-[75vh] rounded-lg border border-gray-200"
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default PdfViewerModal;
