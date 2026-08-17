import React, { useRef } from 'react';
import { Paperclip, Image as ImageIcon, FileText, Music, X } from 'lucide-react';
import { FileAttachment } from '../types';

interface FileUploadProps {
  attachments: FileAttachment[];
  onAddAttachments: (files: FileAttachment[]) => void;
  onRemoveAttachment: (id: string) => void;
}

export const FileUpload: React.FC<FileUploadProps> = ({
  attachments,
  onAddAttachments,
  onRemoveAttachment,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newAttachments: FileAttachment[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const base64Data = await readFileAsBase64(file);

      newAttachments.push({
        id: `att_${Date.now()}_${i}`,
        name: file.name,
        type: file.type || 'application/octet-stream',
        size: file.size,
        dataUrl: base64Data,
        base64: base64Data,
        previewUrl: file.type.startsWith('image/') ? base64Data : undefined,
      });
    }

    onAddAttachments(newAttachments);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const getFileIcon = (type: string) => {
    if (type.startsWith('image/')) return <ImageIcon size={13} style={{ color: '#4E80EE' }} />;
    if (type.startsWith('audio/')) return <Music size={13} style={{ color: '#9B72CB' }} />;
    return <FileText size={13} style={{ color: '#D96570' }} />;
  };

  return (
    <div>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        multiple
        accept="image/*,application/pdf,audio/*,text/*"
        style={{ display: 'none' }}
      />

      {attachments.length > 0 && (
        <div className="attachments-preview-row">
          {attachments.map((file) => (
            <div key={file.id} className="attachment-chip">
              {file.previewUrl ? (
                <img src={file.previewUrl} alt={file.name} className="attachment-thumbnail" />
              ) : (
                getFileIcon(file.type)
              )}
              <span style={{ maxWidth: '120px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {file.name}
              </span>
              <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
                ({(file.size / 1024).toFixed(0)}KB)
              </span>
              <button
                type="button"
                onClick={() => onRemoveAttachment(file.id)}
                style={{ padding: '2px', display: 'flex', alignItems: 'center', color: 'var(--text-muted)' }}
              >
                <X size={12} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const FileUploadTrigger: React.FC<{ onClick: () => void }> = ({ onClick }) => {
  return (
    <button
      type="button"
      className="btn-icon-input"
      onClick={onClick}
      title="Upload image, document, audio, or PDF"
      aria-label="Upload files"
    >
      <Paperclip size={18} />
    </button>
  );
};

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      resolve(reader.result as string);
    };
    reader.onerror = (error) => reject(error);
    reader.readAsDataURL(file);
  });
}
