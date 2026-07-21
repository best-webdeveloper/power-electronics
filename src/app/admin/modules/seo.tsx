'use client'

import { SettingsForm, type Field } from '../components/settings-form'

const fields: Field[] = [
  { key: 'seo.title', label: 'Meta Title', type: 'text', placeholder: 'Power Electronics — Premium Appliances', help: 'Shown in browser tab and search results' },
  { key: 'seo.description', label: 'Meta Description', type: 'textarea', placeholder: 'Quality home and commercial appliances…', help: 'Recommended: 120–160 characters' },
  { key: 'seo.keywords', label: 'Meta Keywords (comma-separated)', type: 'text', placeholder: 'appliance, electronics, addis ababa' },
]

export function SeoModule() {
  return <SettingsForm fields={fields} columns={1} />
}
