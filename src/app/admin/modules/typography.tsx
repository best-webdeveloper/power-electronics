'use client'

import { SettingsForm, type Field } from '../components/settings-form'

const fields: Field[] = [
  { key: 'typo.headingSize', label: 'Heading Size', type: 'text', placeholder: 'e.g. 3.5rem', help: 'CSS length — applies to h1/h2 hero headings' },
  { key: 'typo.bodySize', label: 'Body Size', type: 'text', placeholder: 'e.g. 1rem', help: 'Default body font size' },
  { key: 'typo.letterSpacing', label: 'Letter Spacing', type: 'text', placeholder: 'e.g. -0.02em', help: 'Negative for tight, positive for loose' },
  {
    key: 'typo.fontFamily',
    label: 'Font Family',
    type: 'select',
    options: [
      { value: 'geist', label: 'Geist (default)' },
      { value: 'inter', label: 'Inter' },
      { value: 'system', label: 'System UI' },
    ],
  },
]

export function TypographyModule() {
  return <SettingsForm fields={fields} columns={2} />
}
