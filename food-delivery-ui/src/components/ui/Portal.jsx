import { createPortal } from 'react-dom';
import { useEffect, useState } from 'react';

export function Portal({ children, containerId = 'modal-root' }) {
  const [container, setContainer] = useState(null);

  useEffect(() => {
    let element = document.getElementById(containerId);
    if (!element) {
      element = document.createElement('div');
      element.id = containerId;
      document.body.appendChild(element);
    }
    setContainer(element);

    return () => {
      if (element && element.parentNode === document.body) {
        document.body.removeChild(element);
      }
    };
  }, [containerId]);

  if (!container) return null;

  return createPortal(children, container);
}