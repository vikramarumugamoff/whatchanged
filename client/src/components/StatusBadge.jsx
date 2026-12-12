import { titleCase } from "../utils/format.js";

function StatusBadge({ value, kind = "status" }) {
  return <span className={`badge badge-${kind} badge-${value}`}>{titleCase(value)}</span>;
}

export default StatusBadge;
