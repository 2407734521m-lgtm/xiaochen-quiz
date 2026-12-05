import { config, getNames } from '../../config/config';
import { questionVariants } from '../styles/questionVariants';
import { AuroraBackground } from './AuroraBackground';
import { GlassCard } from './GlassCard';
import GradientText from './reactbits/GradientText';

interface LoveLetterProps {
  letterSegments: string[];
  onContinue: () => void;
}

export function LoveLetter({ letterSegments, onContinue }: LoveLetterProps) {
  const validSegments = letterSegments.filter(Boolean);
  const { recipientName, senderName } = getNames();
  const variant = questionVariants['romantic-purple']!;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-rose-100 via-pink-50 to-rose-200 dark:from-slate-950 dark:via-gray-900 dark:to-slate-950 px-4 sm:px-6 lg:px-8 py-8 sm:py-12 relative overflow-hidden transition-colors duration-500">
      <AuroraBackground colors={variant.aurora} />

      <div className="max-w-3xl w-full relative z-10">
        <GlassCard variant={variant} innerClassName="px-6 py-10 sm:px-12 sm:py-12">
          <div className="relative">
            <div className="text-center mb-8">
              <div className="text-4xl sm:text-5xl mb-4" aria-hidden="true">💌</div>
              <h1 className="mb-4">
                <GradientText
                  colors={variant.textGradient}
                  animationSpeed={7}
                  className="text-3xl sm:text-4xl font-bold"
                >
                  {config.loveLetter.heading}
                </GradientText>
              </h1>
              <div className="relative h-px w-24 mx-auto">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-rose-400 dark:via-rose-500/60 to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-pink-300 to-transparent blur-sm" />
              </div>
            </div>

            <div className="bg-white/45 dark:bg-white/[0.06] backdrop-blur-md rounded-2xl p-6 sm:p-8 border border-white/60 dark:border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)] dark:shadow-none">
              <div className="prose prose-lg max-w-none leading-relaxed space-y-6">
                <p
                  className="text-xl font-serif text-rose-900 dark:text-rose-200 mb-6 font-medium animate-[fadeIn_0.6s_ease-out]"
                  style={{ animationDelay: '0.2s', animationFillMode: 'both' }}
                >
                  亲爱的{recipientName}：
                </p>

                {validSegments.map((segment, index) => (
                  <p
                    key={segment.slice(0, 30)}
                    className="font-serif text-rose-800 dark:text-rose-300 text-lg leading-relaxed whitespace-pre-wrap animate-[fadeIn_0.6s_ease-out]"
                    style={{ animationDelay: `${(index + 1) * 0.4}s`, animationFillMode: 'both' }}
                  >
                    {segment}
                  </p>
                ))}

                <div
                  className="mt-8 pt-6 border-t border-rose-300/50 dark:border-rose-500/30 animate-[fadeIn_0.6s_ease-out]"
                  style={{ animationDelay: `${(validSegments.length + 1) * 0.4}s`, animationFillMode: 'both' }}
                >
                  <p className="font-serif text-lg text-rose-900 dark:text-rose-200 font-medium">
                    {config.loveLetter.closing}
                  </p>
                  <p className="font-serif text-xl text-rose-900 dark:text-rose-200 mt-2 italic font-semibold">
                    {config.loveLetter.signaturePrefix} {senderName} ❤️
                  </p>
                </div>
              </div>
            </div>

            <div className="text-center mt-8 sm:mt-10">
              <button
                type="button"
                onClick={onContinue}
                className="group relative px-8 sm:px-10 py-4 bg-gradient-to-r from-rose-500 via-pink-500 to-rose-500 hover:from-rose-600 hover:via-pink-600 hover:to-rose-600 text-white text-lg font-bold rounded-full shadow-lg shadow-rose-400/50 transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-rose-500/60 active:scale-95 overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                <span className="relative">{config.loveLetter.continueButton} 💌</span>
              </button>
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
