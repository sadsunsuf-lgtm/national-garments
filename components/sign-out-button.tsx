'use client'

import React from 'react'
import { signOut } from 'next-auth/react'
import { LogOut } from 'lucide-react'

export function SignOutButton() {
  return (
    <button
      type="button"
      onClick={() => signOut({ callbackUrl: '/' })}
      className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-800 hover:bg-stone-100"
    >
      <LogOut className="h-4 w-4" aria-hidden="true" />
      <span>Sign Out</span>
    </button>
  )
}
