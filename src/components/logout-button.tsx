"use client"

import { signOut } from "next-auth/react"

export function LogoutButton() {
  return (
    <button
      onClick={() => signOut({ callbackUrl: "/login" })}
      className="w-full text-left py-2 px-3 rounded bg-red-600 hover:bg-red-700 text-sm transition"
    >
      Sair
    </button>
  )
}
