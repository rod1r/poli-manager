import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";

export function SemesterGroup({
  semester,
  count,
  defaultOpen,
  children,
}: {
  semester: number;
  count: number;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  return (
    <details className="semester-group" open={defaultOpen}>
      <summary>
        <span className="semester-title">{semester ? `${semester}° semestre` : "Semestre no especificado"}</span>
        <span className="semester-count">{count}</span>
        <ChevronDown className="semester-chevron" size={18} />
      </summary>
      <div className="semester-courses">{children}</div>
    </details>
  );
}
