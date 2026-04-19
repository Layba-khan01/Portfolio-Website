import { useEffect, useRef } from 'react';

export default function Cursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);

  useEffect(() => {
    const onMouseMove = (e) => {
      const { clientX, clientY } = e;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate(calc(${clientX}px - 50%), calc(${clientY}px - 50%))`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate(calc(${clientX}px - 50%), calc(${clientY}px - 50%))`;
      }
    };

    const onMouseDown = () => {
      if (ringRef.current) {
        ringRef.current.style.transform += ' scale(0.8)';
        ringRef.current.style.backgroundColor = 'rgba(0, 242, 254, 0.1)';
      }
    };

    const onMouseUp = () => {
      if (ringRef.current) {
        ringRef.current.style.transform = ringRef.current.style.transform.replace(' scale(0.8)', '');
        ringRef.current.style.backgroundColor = 'transparent';
      }
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, []);

  return (
    <>
      <div ref={dotRef} className="custom-cursor"></div>
      <div ref={ringRef} className="cursor-ring"></div>
    </>
  );
}
