import { CircleCheck, CircleX } from "lucide-react";
import { TOKENS } from "../../tokens";

export default function StockBadge({ stock }) {
  if (stock <= 0) {
    return (
      <div className="flex items-center gap-1.5 text-xs font-medium" style={{ color: TOKENS.rust }}>
        <CircleX size={13} /> Rupture de stock
      </div>
    );
  }
  if (stock < 10) {
    return (
      <div className="flex items-center gap-1.5 text-xs font-medium" style={{ color: TOKENS.brassDark }}>
        <CircleCheck size={13} /> Plus que {stock} en stock
      </div>
    );
  }
  return (
    <div className="flex items-center gap-1.5 text-xs font-medium" style={{ color: TOKENS.success }}>
      <CircleCheck size={13} /> En stock
    </div>
  );
}
