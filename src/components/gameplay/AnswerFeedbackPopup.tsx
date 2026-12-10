import { useEffect } from 'react'
import noPng from '@/assets/gameplay/no.png'
import yesPng from '@/assets/gameplay/yes.png'
import { playSoundEffect } from '@/utils/soundEngine'

interface AnswerFeedbackPopupProps {
  isCorrect: boolean
}

export function AnswerFeedbackPopup({ isCorrect }: AnswerFeedbackPopupProps) {
  useEffect(() => {
    playSoundEffect(isCorrect ? 'correct' : 'wrong')
  }, [isCorrect])
  return (
    <div
      role="status"
      aria-live="assertive"
      className="pointer-events-none fixed inset-0 z-[70] flex items-center justify-center p-4"
    >
      <div className="animate-answer-popup flex flex-col items-center">
        <img
          src={isCorrect ? yesPng : noPng}
          alt={isCorrect ? 'Maskot Brainwall Jawaban Benar' : 'Maskot Brainwall Jawaban Salah'}
          className="relative z-10 -mb-3 h-[142px] w-auto object-contain drop-shadow-[0_12px_20px_rgba(9,36,119,0.22)] sm:h-[164px]"
        />
        <div className="min-w-[270px] rounded-[22px] border-[2.5px] border-[#96C0FF] bg-white px-9 py-5 text-center shadow-[0_22px_50px_rgba(9,36,119,0.28)] sm:min-w-[310px] sm:px-11 sm:py-6">
          <p className="font-display text-[24px] font-bold leading-tight text-[#132B6B] sm:text-[28px]">
            {isCorrect ? 'Jawaban Benar' : 'Jawaban Salah'}
          </p>
          <p
            className={`mt-1 font-display text-[32px] font-extrabold leading-none sm:text-[38px] ${
              isCorrect ? 'text-[#0B9E48]' : 'text-[#FF4769]'
            }`}
          >
            {isCorrect ? '+10 Point' : '-5 Point'}
          </p>
        </div>
      </div>
    </div>
  )
}

