import quizWindowImg from '@/assets/landing/quiz-window.svg'
import flashCardImg from '@/assets/landing/flash-card.svg'
import openBookImg from '@/assets/landing/open-book.svg'
import progressIndicatorImg from '@/assets/landing/progress-indicator.svg'
import podiumLowImg from '@/assets/landing/podium-low.svg'
import podiumMiddleImg from '@/assets/landing/podium-middle.svg'
import podiumHighImg from '@/assets/landing/podium-high.svg'
import trophyImg from '@/assets/landing/trophy.svg'
import coinImg from '@/assets/landing/coin.svg'

export function MaterialIllustration({ className = 'h-[97px] w-[174px]' }: { className?: string }) {
  return (
    <div className={`relative shrink-0 ${className}`}>
      <img
        src={quizWindowImg}
        alt=""
        className="pointer-events-none absolute left-[36.47%] top-[14.74%] h-[65%] w-auto"
      />
      <img
        src={flashCardImg}
        alt=""
        className="pointer-events-none absolute right-[10.29%] top-[53.16%] h-[25%] w-auto"
      />
      <img
        src={openBookImg}
        alt=""
        className="pointer-events-none absolute bottom-[14.74%] left-[14.41%] h-[36%] w-auto"
      />
    </div>
  )
}

export function QuizIllustration({ className = 'h-[97px] w-[174px]' }: { className?: string }) {
  return (
    <div className={`relative shrink-0 ${className}`}>
      <img
        src={progressIndicatorImg}
        alt=""
        className="pointer-events-none absolute left-[20.59%] top-[28.42%] h-[28%] w-auto"
      />
      <img
        src={podiumLowImg}
        alt=""
        className="pointer-events-none absolute bottom-[12.11%] left-[19.12%] h-[24%] w-auto"
      />
      <img
        src={podiumMiddleImg}
        alt=""
        className="pointer-events-none absolute bottom-[14.74%] left-[34.41%] h-[30%] w-auto"
      />
      <img
        src={podiumHighImg}
        alt=""
        className="pointer-events-none absolute bottom-[17.37%] left-[49.71%] h-[36%] w-auto"
      />
      <img
        src={trophyImg}
        alt=""
        className="pointer-events-none absolute left-[51.18%] top-[18.42%] h-[35%] w-auto"
      />
      <img
        src={coinImg}
        alt=""
        className="pointer-events-none absolute right-[20.88%] top-[31.57%] h-[15%] w-auto"
      />
    </div>
  )
}
