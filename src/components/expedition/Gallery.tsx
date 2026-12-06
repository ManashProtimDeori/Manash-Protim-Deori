import { useEffect } from 'react';

export function Gallery() {
  useEffect(() => {
    window.location.replace('/exhibition/door.html');
  }, []);
  return <a href="/exhibition/door.html">Enter the exhibition</a>;
}
