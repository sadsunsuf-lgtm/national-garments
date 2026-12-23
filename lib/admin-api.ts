import { NextResponse } from 'next/server'
import { AdminProductError, removeUnusedPhotos } from './admin-products'

export function adminProductFailure(error: unknown) {
  if (error instanceof AdminProductError) {
    return NextResponse.json({ error: error.message }, { status: 400 })
  }
  console.error('Admin product error:', error)
  return NextResponse.json({ error: 'The item could not be saved. Please try again.' }, { status: 500 })
}

export async function cleanUpPhotos() {
  // The item itself is already saved, so a problem here is only logged.
  await removeUnusedPhotos().catch((error) => console.error('Photo clean-up error:', error))
}
