import React, { useState } from 'react';
import { PhoneScreenType } from '../../config/appLandingConfigs';

interface SwappablePhoneScreenProps {
  screenType: PhoneScreenType;
  screenLabel: string;
  screenshotUrl: string;
  appName: string;
}

export const SwappablePhoneScreen: React.FC<SwappablePhoneScreenProps> = ({
  screenType,
  screenLabel,
  screenshotUrl,
  appName,
}) => {
  const [imgError, setImgError] = useState(false);
  const showCustomScreenshot = Boolean(screenshotUrl) && !imgError;

  return (
    <div className="w-full max-w-[260px] mx-auto rounded-[28px] border border-[#26314D] bg-[#0F131E] p-2 shadow-[0_14px_40px_rgba(0,0,0,0.45)]">
      <div className="rounded-[22px] bg-[#0B0D12] border border-[#1E2538] overflow-hidden aspect-[9/16] flex flex-col">
        {/* Top Phone Bar */}
        <div className="px-3.5 py-2 bg-[#101420] border-b border-[#1E2538] flex items-center justify-between text-[10px] font-mono text-[#9AA6C0] shrink-0">
          <span className="truncate">{appName}</span>
          <span className="text-[#93C5FD] truncate">{screenLabel}</span>
        </div>

        {/* Swappable Custom Screenshot or High-Contrast Built-In IDE Screen */}
        <div className="flex-1 overflow-hidden relative">
          {showCustomScreenshot ? (
            <img
              src={screenshotUrl}
              alt={`${appName} — ${screenLabel} screenshot`}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover"
            />
          ) : screenType === 'editor' ? (
            <div className="h-full p-3.5 flex flex-col justify-between font-mono text-[10.5px] leading-relaxed">
              <div className="space-y-1">
                <div className="text-[#9AA6C0] pb-1.5 mb-2 border-b border-[#1E2538]">
                  main.kt · Kotlin 2.0
                </div>
                <div className="text-[#A5B4FC]">fun calculateGPA(scores: List&lt;Int&gt;) {'{'}</div>
                <div className="text-[#E2E8F8] pl-2">val avg = scores.average()</div>
                <div className="text-[#93C5FD] pl-2">println(&quot;Average: $avg&quot;)</div>
                <div className="text-[#A5B4FC]">{'}'}</div>
                <div className="pt-2 text-[#A5B4FC]">fun main() {'{'}</div>
                <div className="text-[#E2E8F8] pl-2">calculateGPA(listOf(91, 95, 98))</div>
                <div className="text-[#A5B4FC]">{'}'}</div>
              </div>

              <div className="p-2.5 rounded-lg bg-[#101524] border border-[#222D48] space-y-1">
                <div className="text-[9.5px] text-[#9AA6C0]">Terminal Output</div>
                <div className="text-[#93C5FD]">Average: 94.6667</div>
                <div className="text-[#6E7B9C]">Exited in 0.18s</div>
              </div>
            </div>
          ) : screenType === 'ai' ? (
            <div className="h-full p-3.5 flex flex-col justify-between text-[11px]">
              <div className="space-y-2.5">
                <div className="ml-4 p-2.5 rounded-xl bg-[#161C2D] border border-[#26314D] text-[#E2E8F8] leading-snug">
                  My C++ loop prints garbage values at index 5. Why?
                </div>
                <div className="mr-2 p-3 rounded-xl bg-[#101627] border border-[#2D3F70] space-y-2">
                  <div className="font-mono text-[10px] text-[#93C5FD]">Gemini AI</div>
                  <p className="text-[#E2E8F8] leading-snug">
                    Your array holds 5 items (indices 0–4). Change <span className="font-mono text-[#A5B4FC]">&lt;= 5</span> to{' '}
                    <span className="font-mono text-[#A5B4FC]">&lt; 5</span> to stop out-of-bounds reads.
                  </p>
                  <div className="p-2 rounded bg-[#0B0D12] border border-[#1E2538] font-mono text-[10px] text-[#93C5FD]">
                    for (int i = 0; i &lt; 5; i++)
                  </div>
                </div>
              </div>
              <div className="px-2.5 py-2 rounded-lg bg-[#161C2D] border border-[#26314D] text-[10px] font-mono text-[#9AA6C0]">
                Ask Gemini about your code...
              </div>
            </div>
          ) : (
            <div className="h-full p-3.5 flex flex-col justify-between bg-gradient-to-b from-[#121829] to-[#0B0D12]">
              <div className="text-[10px] font-mono text-[#9AA6C0] flex items-center justify-between">
                <span>portfolio.html</span>
                <span className="text-[#93C5FD]">Live</span>
              </div>

              <div className="rounded-xl border border-[#26314D] bg-[#101524] p-3.5 space-y-2.5">
                <div className="h-2 w-14 rounded bg-[#3B82F6]/60" />
                <div className="text-xs font-semibold text-[#F4F6FB]">My Pocket Site</div>
                <p className="text-[10px] text-[#9AA6C0] leading-relaxed">
                  Built and previewed straight from Android with zero desktop setup.
                </p>
                <div className="pt-1">
                  <span className="inline-block px-2.5 py-1 rounded-md bg-gradient-to-r from-[#3B82F6] to-[#4F46E5] text-[10px] font-medium text-white">
                    Explore Project
                  </span>
                </div>
              </div>

              <div className="text-[10px] font-mono text-[#6E7B9C] text-center">
                Updates live as you type
              </div>
            </div>
          )}
        </div>

        {/* Bottom Handle */}
        <div className="h-4 bg-[#0B0D12] flex items-center justify-center shrink-0">
          <div className="w-14 h-1 rounded-full bg-[#26314D]" />
        </div>
      </div>
    </div>
  );
};
