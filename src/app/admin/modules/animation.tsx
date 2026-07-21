'use client'

import { SettingsForm, type Field } from '../components/settings-form'

const fields: Field[] = [
  { key: 'animation.enabled', label: 'Enable Animations', type: 'switch' },
  { key: 'animation.parallax', label: 'Parallax Effects', type: 'switch' },
  { key: 'animation.glassEffect', label: 'Glass Effect', type: 'switch' },
  {
    key: 'animation.sliderSpeed',
    label: 'Slider Speed (ms)',
    type: 'number',
    placeholder: 'e.g. 5000',
    help: 'Auto-advance interval for carousels in milliseconds',
  },
]

export function AnimationModule() {
  return <SettingsForm fields={fields} columns={1} />
}
