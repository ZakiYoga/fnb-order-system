"use client"
import * as React from "react"

const MOBILE_BREAKPOINT = 768

export function useIsMobile() {
  // Mulai dari `undefined` (bukan true/false) supaya konsisten dengan server,
  // yang tidak punya akses ke `window` sama sekali saat render pertama.
  const [isMobile, setIsMobile] = React.useState<boolean | undefined>(undefined)

  React.useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`)

    const onChange = () => {
      setIsMobile(window.innerWidth < MOBILE_BREAKPOINT)
    }

    // Set nilai asli setelah mount, bukan saat initial render.
    onChange()

    mql.addEventListener("change", onChange)
    return () => mql.removeEventListener("change", onChange)
  }, [])

  // Sebelum effect jalan (server render + first client render), anggap false.
  // Setelah effect jalan, nilainya akan diperbarui sesuai lebar layar asli.
  return !!isMobile
}