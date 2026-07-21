'use client'

import { SettingsForm, type Field } from '../components/settings-form'

const fields: Field[] = [
  { key: 'layout.radius', label: 'Border Radius', type: 'text', placeholder: 'e.g. 1rem', help: 'Global corner radius (CSS length)' },
  { key: 'layout.sectionSpacing', label: 'Section Spacing', type: 'text', placeholder: 'e.g. 6rem', help: 'Vertical spacing between sections' },
  { key: 'layout.maxWidth', label: 'Max Content Width', type: 'text', placeholder: 'e.g. 1200px', help: 'Maximum width of the content container' },
]

export function LayoutModule() {
  return <SettingsForm fields={fields} columns={1} />
}
