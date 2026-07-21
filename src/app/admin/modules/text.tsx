'use client'

import { SettingsForm, type Field } from '../components/settings-form'

type Group = { title: string; emoji: string; fields: Field[] }

const groups: Group[] = [
  {
    title: 'Brand',
    emoji: '⚡',
    fields: [
      { key: 'brand.name', label: 'Brand Name', type: 'text' },
      { key: 'brand.subtitle', label: 'Subtitle', type: 'text' },
      { key: 'brand.tagline', label: 'Tagline', type: 'text' },
      { key: 'brand.logo', label: 'Logo Image', type: 'image', folder: 'Brand', help: 'Upload or paste URL. PNG with transparent background recommended.' },
      { key: 'brand.heroImage', label: 'Hero Image', type: 'image', folder: 'Hero', help: 'Upload or paste URL. PNG with transparent background will float with no frame.' },
      { key: 'brand.aboutImage', label: 'About Image', type: 'image', folder: 'About', help: 'Upload or paste URL.' },
    ],
  },
  {
    title: 'Hero Section',
    emoji: '✨',
    fields: [
      { key: 'hero.eyebrow', label: 'Eyebrow', type: 'text' },
      { key: 'hero.badge', label: 'Badge', type: 'text' },
      { key: 'hero.title', label: 'Title', type: 'text' },
      { key: 'hero.description', label: 'Description', type: 'textarea' },
      { key: 'hero.buttonPrimary', label: 'Primary Button Text', type: 'text' },
      { key: 'hero.buttonSecondary', label: 'Secondary Button Text', type: 'text' },
    ],
  },
  {
    title: 'About Section',
    emoji: '📖',
    fields: [
      { key: 'about.eyebrow', label: 'Eyebrow', type: 'text' },
      { key: 'about.title', label: 'Title', type: 'text' },
      { key: 'about.story', label: 'Story', type: 'textarea' },
      { key: 'about.mission', label: 'Mission', type: 'textarea' },
      { key: 'about.vision', label: 'Vision', type: 'textarea' },
      { key: 'about.experience', label: 'Experience Stat', type: 'text' },
      { key: 'about.values', label: 'Values (comma-separated)', type: 'text' },
      { key: 'about.whyChoose', label: 'Why Choose Us', type: 'textarea' },
    ],
  },
  {
    title: 'Products Section',
    emoji: '📦',
    fields: [
      { key: 'products.eyebrow', label: 'Eyebrow', type: 'text' },
      { key: 'products.title', label: 'Title', type: 'text' },
      { key: 'products.description', label: 'Description', type: 'textarea' },
      { key: 'products.viewMore', label: 'View More Text', type: 'text' },
    ],
  },
  {
    title: 'Videos Section',
    emoji: '🎬',
    fields: [
      { key: 'videos.eyebrow', label: 'Eyebrow', type: 'text' },
      { key: 'videos.title', label: 'Title', type: 'text' },
      { key: 'videos.description', label: 'Description', type: 'textarea' },
      { key: 'videos.viewMore', label: 'View More Text', type: 'text' },
    ],
  },
  {
    title: 'Gallery Section',
    emoji: '🖼️',
    fields: [
      { key: 'gallery.eyebrow', label: 'Eyebrow', type: 'text' },
      { key: 'gallery.title', label: 'Title', type: 'text' },
      { key: 'gallery.description', label: 'Description', type: 'textarea' },
      { key: 'gallery.viewMore', label: 'View More Text', type: 'text' },
    ],
  },
  {
    title: 'Contact Section',
    emoji: '📞',
    fields: [
      { key: 'contact.eyebrow', label: 'Eyebrow', type: 'text' },
      { key: 'contact.title', label: 'Title', type: 'text' },
      { key: 'contact.description', label: 'Description', type: 'textarea' },
    ],
  },
  {
    title: 'Footer',
    emoji: '🦶',
    fields: [
      { key: 'footer.tagline', label: 'Tagline', type: 'text' },
      { key: 'footer.copyright', label: 'Copyright', type: 'text' },
      { key: 'footer.installText', label: 'Install Text', type: 'text' },
    ],
  },
]

export function TextModule() {
  return (
    <div className="space-y-6">
      {groups.map((g) => (
        <div key={g.title} className="space-y-2">
          <h2 className="text-lg font-semibold tracking-tight">
            <span className="mr-2">{g.emoji}</span>
            {g.title}
          </h2>
          <SettingsForm fields={g.fields} columns={2} />
        </div>
      ))}
    </div>
  )
}
