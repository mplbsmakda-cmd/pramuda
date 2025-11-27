import { cn } from "@/lib/utils"

export function Logo({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <svg
        width="32"
        height="32"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
      >
        <path
          d="M16 2L2 8.5V23.5L16 30L30 23.5V8.5L16 2Z"
          className="fill-primary"
        />
        <path
          d="M16.0001 11.6667L22.6667 8.33333L30 12.5V19.5L22.6667 23.6667L16.0001 20.3333V11.6667Z"
          fill="hsl(var(--primary-foreground))"
          style={{mixBlendMode: "luminosity"}}
          opacity="0.8"
        />
        <path
          d="M16.0001 11.6667L9.33341 8.33333L2 12.5V19.5L9.33341 23.6667L16.0001 20.3333V11.6667Z"
          fill="hsl(var(--primary-foreground))"
          style={{mixBlendMode: "luminosity"}}
          opacity="0.8"
        />
         <path 
            d="M16 11.5L2 8L16 2L30 8L16 11.5Z" 
            fill="hsl(var(--primary-foreground))"
            style={{mixBlendMode: "luminosity"}}
            opacity="0.5"
         />
      </svg>
      <span className="text-xl font-bold tracking-tight text-foreground group-data-[collapsible=icon]:hidden">
        PRAMUDA
      </span>
    </div>
  )
}
