import React, { useState } from 'react';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  TextField,
  CircularProgress
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';

const DeleteConfirmDialog = ({
  open,
  onClose,
  onConfirm,
  title = 'Delete Confirmation',
  content = 'Are you sure you want to delete this item? This action cannot be undone.',
  confirmText = 'DELETE',
  requireConfirmText = false
}) => {
  const [confirmInput, setConfirmInput] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  
  // Reset state when dialog opens/closes
  React.useEffect(() => {
    if (!open) {
      setConfirmInput('');
      setIsDeleting(false);
    }
  }, [open]);
  
  // Check if delete button should be enabled
  const isDeleteEnabled = !requireConfirmText || confirmInput === confirmText;
  
  // Handle delete confirmation
  const handleConfirmDelete = async () => {
    if (!isDeleteEnabled) return;
    
    setIsDeleting(true);
    try {
      await onConfirm();
    } catch (error) {
      console.error('Error during delete operation:', error);
    } finally {
      setIsDeleting(false);
      onClose();
    }
  };
  
  return (
    <Dialog
      open={open}
      onClose={onClose}
      aria-labelledby="alert-dialog-title"
      aria-describedby="alert-dialog-description"
    >
      <DialogTitle id="alert-dialog-title" sx={{ color: 'error.main' }}>
        {title}
      </DialogTitle>
      <DialogContent>
        <DialogContentText id="alert-dialog-description" sx={{ mb: 3 }}>
          {content}
        </DialogContentText>
        
        {requireConfirmText && (
          <>
            <DialogContentText sx={{ mb: 1 }}>
              To confirm, type <strong>{confirmText}</strong> below:
            </DialogContentText>
            <TextField
              autoFocus
              fullWidth
              value={confirmInput}
              onChange={(e) => setConfirmInput(e.target.value)}
              placeholder={confirmText}
              variant="outlined"
              size="small"
            />
          </>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 3 }}>
        <Button onClick={onClose} disabled={isDeleting}>
          Cancel
        </Button>
        <Button
          onClick={handleConfirmDelete}
          disabled={!isDeleteEnabled || isDeleting}
          color="error"
          variant="contained"
          startIcon={isDeleting ? <CircularProgress size={20} color="inherit" /> : <DeleteIcon />}
        >
          {isDeleting ? 'Deleting...' : 'Delete'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default DeleteConfirmDialog;