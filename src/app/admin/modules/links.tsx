'use client'

import { SettingsForm, type Field } from '../components/settings-form'

const fields: Field[] = [
  { key: 'link.explore', label: 'Explore Link (hero primary CTA)', type: 'text', placeholder: '#products' },
  { key: 'link.contact', label: 'Contact Link', type: 'text', placeholder: '#contact' },
  { key: 'link.products', label: 'Products Section Link', type: 'text', placeholder: '#products' },
  { key: 'link.about', label: 'About Section Link', type: 'text', placeholder: '#about' },
  { key: 'link.videos', label: 'Videos Section Link', type: 'text', placeholder: '#videos' },
  { key: 'link.gallery', label: 'Gallery Section Link', type: 'text', placeholder: '#gallery' },
]

export function LinksModule() {
  return <SettingsForm fields={fields} columns={2} />
}
