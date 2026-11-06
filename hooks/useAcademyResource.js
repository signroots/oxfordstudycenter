import { useCallback, useEffect, useState } from 'react';

export function useAcademyResource(url) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState({ data: null, loading: true, error: '', missing: false });
  const retry = useCallback(() => setAttempt(value => value + 1), []);
  useEffect(() => {
    if (!url) { setState({ data: null, loading: false, error: '', missing: false }); return; }
    const controller = new AbortController();
    let active = true;
    const timeout = setTimeout(() => controller.abort(), 20000);
    setState({ data: null, loading: true, error: '', missing: false });
    (async () => {
      try {
        const response = await fetch(url, { signal: controller.signal });
        if (response.status === 404) { if (active) setState({ data: null, loading: false, error: '', missing: true }); return; }
        if (!response.ok) throw new Error('This content couldn’t be loaded. Please try again.');
        const result = await response.json();
        const data = result?.data ?? result;
        if (active) setState({ data, loading: false, error: '', missing: !data || (Array.isArray(data) && !data.length) });
      } catch {
        if (active) setState({ data: null, loading: false, missing: false, error: 'This content couldn’t be loaded. Please try again.' });
      } finally { clearTimeout(timeout); }
    })();
    return () => { active = false; controller.abort(); clearTimeout(timeout); };
  }, [url, attempt]);
  return { ...state, retry };
}
