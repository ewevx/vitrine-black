import { ImagePlus, X } from 'lucide-react'
import { useEffect, useMemo, useRef } from 'react'

const MAX_PHOTOS = 3

interface PhotoPickerProps {
  photos: File[]
  onChange: (photos: File[]) => void
}

/** Picks up to 3 photos (camera or gallery) and shows removable thumbnails. */
export default function PhotoPicker({ photos, onChange }: PhotoPickerProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const previews = useMemo(() => photos.map((f) => URL.createObjectURL(f)), [photos])
  useEffect(() => () => previews.forEach((u) => URL.revokeObjectURL(u)), [previews])

  const room = MAX_PHOTOS - photos.length

  return (
    <div className="flex flex-col gap-2">
      <div className="grid grid-cols-3 gap-2">
        {previews.map((src, i) => (
          <div key={src} className="relative aspect-square border-2 border-ink">
            <img src={src} alt={`Foto ${i + 1} escolhida`} className="size-full object-cover" />
            <button
              type="button"
              onClick={() => onChange(photos.filter((_, j) => j !== i))}
              aria-label={`Tirar a foto ${i + 1}`}
              className="absolute -top-2 -right-2 flex size-11 cursor-pointer items-center justify-center border-2 border-ink bg-white"
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>
        ))}
        {room > 0 && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 border-2 border-dashed border-ink bg-white hover:bg-muted"
          >
            <ImagePlus className="size-8" aria-hidden="true" />
            <span className="label-caps text-sm">Foto</span>
          </button>
        )}
      </div>
      <p className="text-sm text-muted-foreground">Até {MAX_PHOTOS} fotos da barraca ou dos produtos. Opcional.</p>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => {
          const picked = Array.from(e.target.files ?? []).filter((f) => f.type.startsWith('image/'))
          onChange([...photos, ...picked].slice(0, MAX_PHOTOS))
          e.target.value = ''
        }}
      />
    </div>
  )
}
