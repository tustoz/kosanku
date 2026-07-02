import React from 'react';
import Modal from './Modal';
import Button from './Button';

const ConfirmDialog = ({ open, title, message, confirmLabel = 'Hapus', variant = 'danger', onConfirm, onCancel, loading = false }) => (
  <Modal isOpen={open} onClose={onCancel} title={title} size="sm">
    <p className="text-sm text-text-secondary mb-6">{message}</p>
    <div className="flex justify-end gap-3">
      <Button variant="secondary" onClick={onCancel} disabled={loading}>Batal</Button>
      <Button variant={variant} onClick={onConfirm} loading={loading}>{confirmLabel}</Button>
    </div>
  </Modal>
);

export default ConfirmDialog;
