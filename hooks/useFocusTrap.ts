import { useRef, useEffect } from 'react';

/**
 * A custom hook to manage focus within a modal dialog.
 * It traps focus, sets initial focus, and returns focus to the trigger on close.
 * It also allows closing the modal with the Escape key.
 *
 * @param isOpen - A boolean indicating if the modal is open.
 * @param onClose - A function to close the modal.
 * @returns A React ref object to be attached to the modal's root element.
 */
export const useFocusTrap = (isOpen: boolean, onClose: () => void) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const triggerElementRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const focusableElementsSelector =
      'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
        return;
      }

      if (event.key === 'Tab') {
        if (!modalRef.current) return;
        
        const focusableElements = Array.from(
          modalRef.current.querySelectorAll<HTMLElement>(focusableElementsSelector)
        );

        if (focusableElements.length === 0) {
            // If no elements are focusable, prevent tabbing out of the modal container
            event.preventDefault();
            return;
        };

        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];
        
        if (event.shiftKey) { // Shift + Tab
          if (document.activeElement === firstElement) {
            event.preventDefault();
            // FIX: Explicitly cast element to HTMLElement to resolve potential type inference issues in some environments.
            (lastElement as HTMLElement).focus();
          }
        } else { // Tab
          if (document.activeElement === lastElement) {
            event.preventDefault();
            // FIX: Explicitly cast element to HTMLElement to resolve potential type inference issues in some environments.
            (firstElement as HTMLElement).focus();
          }
        }
      }
    };

    if (isOpen) {
      // Save the element that was focused before the modal opened
      triggerElementRef.current = document.activeElement as HTMLElement;

      document.addEventListener('keydown', handleKeyDown);

      // Set initial focus after a short delay to allow the modal to render.
      const timer = setTimeout(() => {
        if (modalRef.current) {
          const focusableElements = modalRef.current.querySelectorAll<HTMLElement>(focusableElementsSelector);
          if (focusableElements.length > 0) {
            focusableElements[0].focus();
          } else {
            // Fallback to the modal container itself if no other elements are focusable
            modalRef.current.focus();
          }
        }
      }, 100);

      // Cleanup function
      return () => {
        clearTimeout(timer);
        document.removeEventListener('keydown', handleKeyDown);
        // Restore focus to the element that triggered the modal
        triggerElementRef.current?.focus();
      };
    }
  }, [isOpen, onClose]);

  return modalRef;
};
