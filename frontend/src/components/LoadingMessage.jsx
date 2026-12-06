import { useEffect, useState } from "react";

const SLOW_AFTER_MS = 4000;

/**
 * Loading indicator. The backend runs on a free plan that goes to sleep, so after a few
 * seconds we explain why the first request is slow.
 */
function LoadingMessage({ label }) {
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), SLOW_AFTER_MS);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="status-message" role="status">
      <p>{label}</p>
      {slow && (
        <p>
          The server is waking up (free hosting). The first request can take up to 40 seconds.
        </p>
      )}
    </div>
  );
}

export default LoadingMessage;
