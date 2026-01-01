import { useRef } from "react";

export function RenderCounter({ name }: { name: string }) {
  const renderCount = useRef(0);

  // Incrementing during render is intentional for counting renders
  // eslint-disable-next-line react-hooks/rules-of-hooks
  renderCount.current += 1;

  return (
    <span className="render-counter">
      {name} renders: {renderCount.current}
    </span>
  );
}
