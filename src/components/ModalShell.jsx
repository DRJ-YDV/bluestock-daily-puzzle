import { useEffect } from 'react';
import styled, { keyframes } from 'styled-components';
import { X } from 'lucide-react';

const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

const slideUp = keyframes`
  from {
    opacity: 0;
    transform: translateY(14px) scale(0.98);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
`;

const Backdrop = styled.div`
  position: fixed;
  inset: 0;
  z-index: 50;
  background: rgba(10, 12, 18, 0.55);
  backdrop-filter: blur(5px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  animation: ${fadeIn} 0.18s ease-out;
`;

const Dialog = styled.div`
  width: 100%;
  max-width: ${({ $maxWidth }) => $maxWidth || '440px'};
  max-height: 88dvh;
  background: ${({ theme }) => theme.surfaceElevated};
  border: 1px solid ${({ theme }) => theme.borderSubtle};
  border-radius: 22px;
  box-shadow: ${({ theme }) => theme.shadowLg};
  display: flex;
  flex-direction: column;
  overflow: hidden;
  animation: ${slideUp} 0.22s cubic-bezier(0.16, 1, 0.3, 1);
`;

const DialogHeader = styled.div`
  padding: 1rem 1.25rem;
  border-bottom: 1px solid ${({ theme }) => theme.borderSubtle};
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
`;

const DialogTitle = styled.h2`
  font-size: 1.0625rem;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: ${({ theme }) => theme.textPrimary};
`;

const CloseBtn = styled.button`
  width: 32px;
  height: 32px;
  border-radius: 999px;
  display: grid;
  place-items: center;
  color: ${({ theme }) => theme.textSecondary};
  background: ${({ theme }) => theme.surfaceMuted};

  &:hover {
    color: ${({ theme }) => theme.textPrimary};
  }
`;

const DialogBody = styled.div`
  padding: 1.25rem;
  overflow-y: auto;
`;

export function ModalShell({ title, maxWidth, onClose, children }) {
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <Backdrop onClick={onClose} role="dialog" aria-modal="true" aria-label={title}>
      <Dialog $maxWidth={maxWidth} onClick={(e) => e.stopPropagation()}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <CloseBtn type="button" onClick={onClose} aria-label="Close modal">
            <X size={17} />
          </CloseBtn>
        </DialogHeader>
        <DialogBody>{children}</DialogBody>
      </Dialog>
    </Backdrop>
  );
}
