"use client";

interface AdSlotProps {
  slot: string;
  size?: "banner" | "rectangle" | "leaderboard";
  className?: string;
}

export default function AdSlot({
  slot,
  size = "banner",
  className = "",
}: AdSlotProps) {
  const dimensions = {
    banner: "h-[90px] min-w-[320px]",
    rectangle: "h-[250px] w-[300px]",
    leaderboard: "h-[90px] w-full max-w-[728px]",
  };

  return (
    <div
      className={`${dimensions[size]} ${className} bg-gray-100 dark:bg-slate-800 border border-dashed border-gray-300 dark:border-slate-600 rounded-xl flex items-center justify-center mx-auto`}
    >
      <div className="text-center">
        <p className="text-xs text-gray-400 dark:text-gray-500 font-medium">
          Advertisement
        </p>
        <p className="text-xs text-gray-300 dark:text-gray-600">
          Slot: {slot}
        </p>
      </div>
    </div>
  );
}
