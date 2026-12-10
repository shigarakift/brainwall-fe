import { BookOpen, Check, X } from 'lucide-react'
import quizChecklistSvg from '@/assets/teacher/quiz-checklist.svg'
import type { TeacherGameQuiz } from '@/data/mockPart3'

export function QuizModeThumbnail({ kind }: { kind: TeacherGameQuiz['thumbnailKey'] }) {
  return (
    <div className="relative flex h-[120px] w-[100px] shrink-0 items-center justify-center overflow-hidden rounded-[18px] bg-[#eaf2ff]">
      {kind === 'multiple-choice' && (
        <img src={quizChecklistSvg} alt="" className="size-[94px] object-contain" />
      )}

      {kind === 'true-false' && (
        <div className="relative flex size-full items-center justify-center">
          <div className="flex h-[76px] w-[66px] -rotate-[4deg] flex-col items-center justify-center gap-2 rounded-[12px] bg-white shadow-[0_6px_14px_rgba(20,56,120,0.08)]">
            <span className="flex size-7 items-center justify-center rounded-full bg-[#00977b] text-white">
              <Check className="size-4" strokeWidth={3} />
            </span>
            <div className="h-[4px] w-10 rounded-full bg-[#b7d3ff]" />
            <div className="h-[4px] w-7 rounded-full bg-[#d9e8ff]" />
          </div>
          <span className="absolute bottom-3 right-2.5 flex size-[26px] items-center justify-center rounded-full bg-[#fde9ee] shadow-sm">
            <X className="size-3.5 text-[#e65b78]" strokeWidth={2.8} />
          </span>
        </div>
      )}

      {kind === 'short-answer' && (
        <div className="flex h-[44px] w-[84px] items-center justify-between rounded-[9px] bg-white px-2.5 shadow-sm">
          <div className="space-y-1.5">
            <div className="h-[5px] w-11 rounded-full bg-[#bdd5ff]" />
            <div className="h-[4px] w-7 rounded-full bg-[#dfeafc]" />
          </div>
          <div className="h-6 w-[2px] rounded-full bg-[#2866ff]" />
        </div>
      )}

      {kind === 'matching' && (
        <div className="flex h-[76px] w-[66px] -rotate-[4deg] flex-col items-center justify-center gap-2 rounded-[12px] bg-white shadow-[0_6px_14px_rgba(20,56,120,0.08)]">
          <BookOpen className="size-6 text-[#2866ff]" strokeWidth={2.1} />
          <div className="h-[4px] w-10 rounded-full bg-[#b7d3ff]" />
          <div className="h-[4px] w-7 rounded-full bg-[#d9e8ff]" />
        </div>
      )}

      {kind === 'word-order' && (
        <div className="flex items-center gap-1">
          {['A', 'B', 'C'].map((letter) => (
            <span
              key={letter}
              className="flex h-[35px] w-[26px] items-center justify-center rounded-[6px] bg-white font-display text-[18px] font-bold text-[#2866ff] shadow-sm"
            >
              {letter}
            </span>
          ))}
        </div>
      )}

      {kind === 'word-search' && (
        <div className="relative flex size-full items-center justify-center">
          <span
            aria-hidden="true"
            className="absolute h-[76px] w-[68px] -rotate-[6deg] rounded-[11px] bg-white/65"
          />
          <div className="relative grid grid-cols-3 gap-x-2.5 gap-y-1 rounded-[10px] bg-white px-2.5 py-2 font-display text-[12px] font-bold shadow-sm">
            <span className="text-[#2866ff]">S</span>
            <span className="text-[#2866ff]">E</span>
            <span className="text-[#2866ff]">R</span>
            <span className="text-[#657994]">V</span>
            <span className="text-[#657994]">E</span>
            <span className="text-[#657994]">R</span>
            <span className="text-[#657994]">A</span>
            <span className="text-[#657994]">B</span>
            <span className="text-[#17365d]">C</span>
          </div>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-[14px] right-[12px] size-[28px] rounded-full border-[1.75px] border-[#8b9bb4] bg-white/35 shadow-[0_2px_6px_rgba(23,54,93,0.12)]"
          >
            <span className="absolute -bottom-[7px] -right-[4px] h-[10px] w-[2px] -rotate-45 rounded-full bg-[#8b9bb4]" />
          </span>
        </div>
      )}

      {kind === 'image-puzzle' && (
        <div className="grid grid-cols-2 gap-1.5">
          {[1, 2, 3, 4].map((num) => (
            <span
              key={num}
              className={`flex size-[31px] items-center justify-center rounded-[6px] font-display text-[15px] font-bold shadow-sm ${
                num === 4 ? 'bg-[#2866ff] text-white' : 'bg-white text-[#2866ff]'
              }`}
            >
              {num}
            </span>
          ))}
        </div>
      )}

      {kind === 'class-quiz' && (
        <div className="flex h-[78px] w-[72px] flex-col items-center justify-center gap-2 rounded-[12px] bg-white shadow-sm">
          <BookOpen className="size-7 text-[#2866ff]" strokeWidth={2.2} />
          <div className="h-1 w-11 rounded-full bg-[#2866ff]/30" />
          <div className="h-1 w-8 rounded-full bg-[#b7d3ff]" />
        </div>
      )}
    </div>
  )
}
