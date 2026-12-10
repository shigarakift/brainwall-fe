import type { SVGProps } from 'react'
import {
  IconModeBsCheck,
  IconModeCariKata,
  IconModeIsian,
  IconModePasangan,
  IconModePgDot,
  IconModePuzzle,
  IconModeSusunKata,
} from '@/components/teacher/FigmaIcons'
import type { QuizGameModeId } from '@/data/mockPart4'

interface ModeIconProps extends SVGProps<SVGSVGElement> {
  mode: QuizGameModeId
}

export function ModeIcon({ mode, ...props }: ModeIconProps) {
  switch (mode) {
    case 'pilihan-ganda':
      return <IconModePgDot {...props} />
    case 'benar-salah':
      return <IconModeBsCheck {...props} />
    case 'isian-singkat':
      return <IconModeIsian {...props} />
    case 'cocokkan-pasangan':
      return <IconModePasangan {...props} />
    case 'susun-kata':
      return <IconModeSusunKata {...props} />
    case 'cari-kata':
      return <IconModeCariKata {...props} />
    case 'puzzle-gambar':
      return <IconModePuzzle {...props} />
  }
}
