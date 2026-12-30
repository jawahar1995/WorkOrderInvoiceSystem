import { useEffect, useState } from 'react';
import api, { errorText } from '../services/api.js';

export default function useData(url) {
  const [data, setData] = useState([]);
  const [message, setMessage] = useState('');
  const load = () => api.get(url).then((r) => setData(r.data)).catch((e) => setMessage(errorText(e)));
  useEffect(() => { load(); }, [url]);
  // Run an action, show the result, then refresh the list
  const run = async (action, success) => {
    setMessage('Working...');
    try { await action(); setMessage(success); await load(); return true; }
    catch (e) { setMessage(errorText(e)); return false; }
  };
  return { data, message, run };
}
