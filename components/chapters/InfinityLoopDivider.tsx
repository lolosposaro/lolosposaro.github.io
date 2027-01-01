export function InfinityLoopDivider() {
  return (
    <div className="group relative flex justify-center py-20">
      <a
        href="https://github.com/lolosposaro"
        aria-label="GitHub"
        target="_blank"
        rel="noopener noreferrer"
        className="block"
      >
        <svg
          aria-hidden
          width="220"
          height="110"
          viewBox="0 0 220 110"
          className="overflow-visible transition-transform duration-300 group-hover:scale-105"
        >
          <path
            d="M70 55c0-22 25-33 40-16 15 17 40 17 40-6s-25-23-40-6c-15 17-40 6-40-16s25-33 40-16c15 17 40 17 40-6"
            fill="none"
            stroke="var(--accent)"
            strokeWidth="3"
            strokeLinecap="round"
            className="opacity-60 transition-opacity duration-300 group-hover:opacity-100"
          />
        </svg>
      </a>
      <a
        href="https://www.linkedin.com/in/lorenzo-sposaro-85b9b2180/"
        aria-label="LinkedIn"
        target="_blank"
        rel="noopener noreferrer"
        className="absolute top-1/2 right-[20%] -translate-y-1/2 opacity-0 transition-opacity duration-300 group-hover:opacity-100 focus-visible:opacity-100"
      >
        <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="var(--accent)">
          <path d="M19 0H5C2.24 0 0 2.24 0 5v14c0 2.76 2.24 5 5 5h14c2.76 0 5-2.24 5-5V5c0-2.76-2.24-5-5-5ZM8 19H5v-9h3v9ZM6.5 8.72a1.75 1.75 0 1 1 0-3.5 1.75 1.75 0 0 1 0 3.5ZM20 19h-3v-4.5c0-1.07-.02-2.45-1.5-2.45s-1.73 1.17-1.73 2.38V19h-3v-9h2.88v1.23h.04c.4-.76 1.38-1.56 2.85-1.56 3.05 0 3.61 2.01 3.61 4.62V19Z" />
        </svg>
      </a>
    </div>
  );
}
