import { useEffect } from 'react'
import { Home } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import alertSvg from '@/assets/gameplay/alert.svg'
import bottomLeftWavesSvg from '@/assets/gameplay/bottom-left-waves.svg'
import bulbSvg from '@/assets/gameplay/bulb.svg'
import happyPng from '@/assets/gameplay/happy.png'
import hiiPng from '@/assets/gameplay/hii.png'
import informationSvg from '@/assets/gameplay/information.svg'
import questionCircleSvg from '@/assets/gameplay/question-circle.svg'
import questionMarkSvg from '@/assets/gameplay/question-mark.svg'
import questionMaskotPng from '@/assets/gameplay/question-maskot.png'
import runPng from '@/assets/gameplay/run.png'
import sadPng from '@/assets/gameplay/sad.png'
import sparkle1Svg from '@/assets/gameplay/sparkle-1.svg'
import sparkle2Svg from '@/assets/gameplay/sparkle-2.svg'
import successSvg from '@/assets/gameplay/success.svg'
import tipsPng from '@/assets/gameplay/tips.png'
import topRightWavesSvg from '@/assets/gameplay/top-right-waves.svg'
import trophySvg from '@/assets/gameplay/Trophy.svg'
import type { MascotDialogCardSpec } from '@/data/mockPart6'
import { playSoundEffect } from '@/utils/soundEngine'

const DIALOG_MASCOT_MAP: Record<MascotDialogCardSpec['id'], string> = {
  'confirm-exit': runPng,
  'game-done': hiiPng,
  info: questionMaskotPng,
  tips: tipsPng,
  error: sadPng,
  success: happyPng,
}

const DIALOG_ICON_MAP: Partial<Record<MascotDialogCardSpec['id'], string>> = {
  'confirm-exit': questionCircleSvg,
  'game-done': trophySvg,
  info: informationSvg,
  error: alertSvg,
  success: successSvg,
}

interface MascotDialogModalProps {
  dialog: MascotDialogCardSpec
  onClose: () => void
  onPrimary?: () => void
}

export function MascotDialogModal({ dialog, onClose, onPrimary }: MascotDialogModalProps) {
  const navigate = useNavigate()
  const mascotSrc = DIALOG_MASCOT_MAP[dialog.id]
  const topIconSrc = DIALOG_ICON_MAP[dialog.id]
  const isTips = dialog.id === 'tips'
  const isGameDone = dialog.id === 'game-done'

  useEffect(() => {
    playSoundEffect(dialog.id)
  }, [dialog.id])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  const handlePrimaryClick = () => {
    onClose()
    if (onPrimary) {
      onPrimary()
    } else if (dialog.id === 'game-done' || dialog.id === 'confirm-exit') {
      navigate('/portal/activities')
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="mascot-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#091846]/60 p-4 font-display backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="relative my-auto w-full max-w-[496px] overflow-hidden rounded-[24px] bg-[#EEF6FF] px-5 py-6 shadow-[0_22px_54px_rgba(9,36,119,0.28)] sm:px-7 sm:py-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top-right & bottom-left waves */}
        <img
          src={topRightWavesSvg}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute right-0 top-0 h-[140px] w-auto sm:h-[156px]"
        />
        <img
          src={bottomLeftWavesSvg}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-0 h-[140px] w-auto sm:h-[156px]"
        />

        {/* Top-left blue sparkle */}
        <img
          src={sparkle1Svg}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute left-5 top-4 w-[24px] sm:w-[26px]"
        />

        {/* Right-edge faint question mark */}
        <img
          src={questionMarkSvg}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[34%] right-3.5 w-[11px] sm:w-[13px]"
        />

        <div className="relative z-10 flex items-center gap-3 sm:gap-5">
          {/* Left Mascot with Yellow Sparkles */}
          <div className="relative flex w-[124px] shrink-0 items-center justify-center pt-3 sm:w-[152px]">
            <img
              src={sparkle2Svg}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute left-0 top-[42%] w-[13px] sm:w-[15px]"
            />
            <img
              src={mascotSrc}
              alt="Maskot Brainwall"
              className="relative z-10 h-[126px] w-auto object-contain sm:h-[146px]"
            />
          </div>

          {/* Right Content */}
          <div className="relative min-w-0 flex-1 text-center">
            {isTips ? (
              <div className="relative flex items-end justify-center gap-2 pt-2">
                <img
                  src={sparkle2Svg}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none mb-3 w-[16px] shrink-0 sm:w-[18px]"
                />
                <h3
                  id="mascot-dialog-title"
                  className="font-display text-[28px] font-bold leading-none text-[#132B6B] sm:text-[32px]"
                >
                  {dialog.title}
                </h3>
                <img
                  src={bulbSvg}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none -mb-1 h-[54px] w-auto shrink-0 sm:h-[62px]"
                />
              </div>
            ) : (
              <>
                {topIconSrc && (
                  <div className="mb-2 flex justify-center">
                    <img
                      src={topIconSrc}
                      alt=""
                      aria-hidden="true"
                      className={isGameDone ? 'h-[52px] w-auto sm:h-[58px]' : 'size-[40px] sm:size-[44px]'}
                    />
                  </div>
                )}

                <div className="relative inline-flex items-center justify-center">
                  <img
                    src={sparkle2Svg}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute -left-6 top-0.5 w-[16px] sm:-left-7 sm:w-[18px]"
                  />
                  <h3
                    id="mascot-dialog-title"
                    className="font-display text-[21px] font-bold leading-tight text-[#132B6B] sm:text-[25px]"
                  >
                    {dialog.title}
                  </h3>
                </div>
              </>
            )}

            <p className="mx-auto mt-1.5 max-w-[265px] font-display text-[13.5px] font-semibold leading-[1.42] text-[#172964] sm:text-[15px]">
              {dialog.message}
            </p>

            {/* Action Buttons */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
              {dialog.secondaryLabel && (
                <button
                  type="button"
                  onClick={onClose}
                  className="h-[44px] min-w-[112px] rounded-[12px] bg-gradient-to-b from-[#FF5371] to-[#E9355D] px-6 font-display text-[15px] font-bold text-white shadow-[0_6px_14px_rgba(233,53,93,0.28)] transition-all hover:brightness-105 active:scale-[0.98] sm:min-w-[122px]"
                >
                  {dialog.secondaryLabel}
                </button>
              )}

              <button
                type="button"
                onClick={handlePrimaryClick}
                className={`inline-flex h-[44px] items-center justify-center gap-2.5 rounded-[12px] px-7 font-display text-[15px] font-bold text-white transition-all hover:brightness-105 active:scale-[0.98] ${
                  isGameDone
                    ? 'min-w-[184px] sm:min-w-[198px]'
                    : dialog.secondaryLabel
                      ? 'min-w-[112px] sm:min-w-[122px]'
                      : 'min-w-[154px] sm:min-w-[168px]'
                } ${
                  dialog.tone === 'mint'
                    ? 'bg-[#0E8E34] shadow-[0_6px_14px_rgba(14,142,52,0.26)]'
                    : dialog.tone === 'coral'
                      ? 'bg-gradient-to-b from-[#FF5371] to-[#E9355D] shadow-[0_6px_14px_rgba(233,53,93,0.28)]'
                      : 'bg-gradient-to-b from-[#2C80F9] to-[#105BFA] shadow-[0_6px_14px_rgba(16,91,250,0.28)]'
                }`}
              >
                {isGameDone && <Home className="size-[18px] stroke-[2.3]" />}
                <span>{dialog.primaryLabel}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
