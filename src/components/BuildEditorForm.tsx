import React, { useRef, useState } from 'react';
import { Upload, X } from 'lucide-react';
import {
  BuildCategory,
  BuildDraftInput,
  BuildItem,
  CATEGORY_LABELS,
  compressImageToDataUrl,
  FRAME_STYLE_LABELS,
  FrameStyle,
} from '../types/build';
import { BuildFrameVisual } from './BuildFrameVisual';

interface BuildEditorFormProps {
  initialBuild: BuildItem | null;
  onSubmit: (input: BuildDraftInput) => Promise<void>;
  onCancel: () => void;
}

const PRESET_COVERS = [
  {
    label: 'CodeVerse Dark IDE',
    src: '/src/assets/images/build_codeverse_ai_1796335860293.jpg',
  },
  {
    label: 'Editorial Studio',
    src: '/src/assets/images/build_nordic_studio_1796327841764.jpg',
  },
  {
    label: 'Web Dashboard',
    src: '/src/assets/images/build_pulse_finance_1796327851318.jpg',
  },
  {
    label: 'Mobile Showcase',
    src: '/src/assets/images/build_forma_mobile_1796327856485.jpg',
  },
  {
    label: 'Writing Tool',
    src: '/src/assets/images/build_chronicle_tool_1796327846726.jpg',
  },
];

export const BuildEditorForm: React.FC<BuildEditorFormProps> = ({
  initialBuild,
  onSubmit,
  onCancel,
}) => {
  const [title, setTitle] = useState(initialBuild?.title || '');
  const [tagline, setTagline] = useState(initialBuild?.tagline || '');
  const [description, setDescription] = useState(initialBuild?.description || '');
  const [category, setCategory] = useState<BuildCategory>(initialBuild?.category || 'website');
  const [liveUrl, setLiveUrl] = useState(initialBuild?.liveUrl || '');
  const [repoUrl, setRepoUrl] = useState(initialBuild?.repoUrl || '');
  const [coverImage, setCoverImage] = useState(initialBuild?.coverImage || '');
  const [frameStyle, setFrameStyle] = useState<FrameStyle>(initialBuild?.frameStyle || 'browser');
  const [techStackText, setTechStackText] = useState(initialBuild?.techStack.join(', ') || '');
  const [highlightsText, setHighlightsText] = useState(initialBuild?.highlights.join('\n') || '');
  const [year, setYear] = useState(initialBuild?.year || String(new Date().getFullYear()));
  const [featured, setFeatured] = useState(initialBuild?.featured ?? false);
  const [pinnedHero, setPinnedHero] = useState(initialBuild?.pinnedHero ?? false);
  const [published, setPublished] = useState(initialBuild?.published ?? true);

  const [submitting, setSubmitting] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const parsedTechStack = techStackText
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 12);

  const parsedHighlights = highlightsText
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 8);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFormError(null);
    setUploadingImg(true);
    try {
      const dataUrl = await compressImageToDataUrl(file);
      setCoverImage(dataUrl);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to process image.');
    } finally {
      setUploadingImg(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);
    try {
      await onSubmit({
        title,
        tagline,
        description,
        category,
        liveUrl,
        repoUrl,
        coverImage,
        frameStyle,
        techStack: parsedTechStack,
        highlights: parsedHighlights,
        year,
        featured,
        pinnedHero,
        published,
        isStarter: false,
      });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Could not save build.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleFormSubmit} className="space-y-6">
      {/* Live Preview Card */}
      <div className="bg-[#F6F6F6] border border-[#E5E5E5] rounded-none p-4 space-y-3">
        <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.12em] text-[#666666]">
          <span>Live Showcase Preview</span>
          <span>{FRAME_STYLE_LABELS[frameStyle]}</span>
        </div>
        <div className="bg-white border border-[#E5E5E5] rounded-none overflow-hidden">
          <BuildFrameVisual
            build={{
              title: title || 'Untitled Build',
              tagline: tagline || 'Your one-line project summary appears here.',
              category,
              liveUrl,
              coverImage,
              frameStyle,
              year: year || '2026',
            }}
            mode="cover"
            aspectClassName="aspect-[16/9]"
          />
          <div className="p-4 border-t border-[#E5E5E5]">
            <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.1em] text-[#666666]">
              <span>{CATEGORY_LABELS[category]}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{year || '2026'}</span>
              {parsedTechStack.length > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="truncate normal-case tracking-normal">
                    {parsedTechStack.slice(0, 3).join(' / ')}
                  </span>
                </>
              )}
            </div>
            <p className="text-base font-semibold text-[#111111] mt-1 truncate">
              {title || 'Untitled Build'}
            </p>
            <p className="text-xs text-[#666666] mt-0.5 line-clamp-1">
              {tagline || 'Short tagline shown on cards and in the spotlight.'}
            </p>
          </div>
        </div>
      </div>

      {formError && (
        <div className="p-3.5 text-sm text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] rounded-none">
          {formError}
        </div>
      )}

      {/* Core Fields */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2 space-y-1.5">
          <label className="block text-xs font-medium text-[#111111]">
            Build Name *
          </label>
          <input
            type="text"
            required
            maxLength={120}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Nexora Analytics"
            className="w-full px-3.5 py-2 text-sm bg-white border border-[#E5E5E5] rounded-none focus:outline-none focus:border-[#111111]"
          />
        </div>

        <div className="sm:col-span-2 space-y-1.5">
          <label className="block text-xs font-medium text-[#111111]">
            One-Line Tagline *
          </label>
          <input
            type="text"
            required
            maxLength={200}
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
            placeholder="Concise summary describing what this website or app does"
            className="w-full px-3.5 py-2 text-sm bg-white border border-[#E5E5E5] rounded-none focus:outline-none focus:border-[#111111]"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-[#111111]">Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as BuildCategory)}
            className="w-full px-3.5 py-2 text-sm bg-white border border-[#E5E5E5] rounded-none focus:outline-none focus:border-[#111111]"
          >
            <option value="website">Website</option>
            <option value="web-app">Web App</option>
            <option value="mobile-app">Mobile App</option>
            <option value="tool">Tool</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-[#111111]">Display Frame</label>
          <select
            value={frameStyle}
            onChange={(e) => setFrameStyle(e.target.value as FrameStyle)}
            className="w-full px-3.5 py-2 text-sm bg-white border border-[#E5E5E5] rounded-none focus:outline-none focus:border-[#111111]"
          >
            <option value="browser">Browser Frame</option>
            <option value="mobile">Mobile Frame</option>
            <option value="editorial">Editorial Full-Bleed</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-[#111111]">
            Live Website / App URL
          </label>
          <input
            type="text"
            maxLength={500}
            value={liveUrl}
            onChange={(e) => setLiveUrl(e.target.value)}
            placeholder="https://your-live-build.com"
            className="w-full px-3.5 py-2 text-sm bg-white border border-[#E5E5E5] rounded-none focus:outline-none focus:border-[#111111]"
          />
          <p className="text-[11px] text-[#666666]">
            Enables interactive Live Preview &amp; direct visit links.
          </p>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-[#111111]">
            Source / Case Study URL
          </label>
          <input
            type="text"
            maxLength={500}
            value={repoUrl}
            onChange={(e) => setRepoUrl(e.target.value)}
            placeholder="https://github.com/username/project"
            className="w-full px-3.5 py-2 text-sm bg-white border border-[#E5E5E5] rounded-none focus:outline-none focus:border-[#111111]"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-[#111111]">Release Year</label>
          <input
            type="text"
            maxLength={4}
            value={year}
            onChange={(e) => setYear(e.target.value.replace(/[^0-9]/g, '').slice(0, 4))}
            placeholder="2026"
            className="w-full px-3.5 py-2 text-sm font-mono bg-white border border-[#E5E5E5] rounded-none focus:outline-none focus:border-[#111111]"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-[#111111]">
            Tech Stack (comma separated)
          </label>
          <input
            type="text"
            value={techStackText}
            onChange={(e) => setTechStackText(e.target.value)}
            placeholder="React, TypeScript, Supabase, Tailwind"
            className="w-full px-3.5 py-2 text-sm bg-white border border-[#E5E5E5] rounded-none focus:outline-none focus:border-[#111111]"
          />
        </div>
      </div>

      {/* Cover Image Controls */}
      <div className="space-y-2.5 pt-2 border-t border-[#E5E5E5]">
        <div className="flex items-center justify-between">
          <label className="text-xs font-medium text-[#111111]">Cover Image</label>
          {coverImage && (
            <button
              type="button"
              onClick={() => setCoverImage('')}
              className="text-xs text-[#666666] hover:text-[#111111] inline-flex items-center gap-1"
            >
              <X className="w-3 h-3" />
              Clear Image
            </button>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={coverImage.startsWith('data:image/') ? '(Uploaded compressed image)' : coverImage}
            onChange={(e) => setCoverImage(e.target.value)}
            placeholder="Paste image URL (https://...) or upload a screenshot"
            className="flex-1 px-3.5 py-2 text-sm bg-white border border-[#E5E5E5] rounded-none focus:outline-none focus:border-[#111111]"
          />
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleImageUpload}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploadingImg}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-[11px] uppercase tracking-[0.12em] font-medium text-[#111111] bg-white hover:bg-[#F6F6F6] border border-[#E5E5E5] hover:border-[#111111] rounded-none transition-colors whitespace-nowrap shrink-0"
          >
            <Upload className="w-3.5 h-3.5" />
            {uploadingImg ? 'Optimizing...' : 'Upload Image'}
          </button>
        </div>

        {/* Curated Preset Covers */}
        <div className="flex items-center flex-wrap gap-2 pt-1">
          <span className="text-[11px] text-[#666666]">Presets:</span>
          {PRESET_COVERS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => setCoverImage(preset.src)}
              className={`px-2.5 py-1 text-xs rounded-none border transition-colors ${
                coverImage === preset.src
                  ? 'border-[#111111] text-white bg-[#111111]'
                  : 'border-[#E5E5E5] text-[#666666] hover:text-[#111111] hover:border-[#111111] bg-white'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Overview & Highlights */}
      <div className="space-y-4 pt-2 border-t border-[#E5E5E5]">
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-[#111111]">
            Detailed Overview
          </label>
          <textarea
            rows={4}
            maxLength={3000}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Share the goal, design decisions, and architecture behind this build..."
            className="w-full px-3.5 py-2 text-sm bg-white border border-[#E5E5E5] rounded-none focus:outline-none focus:border-[#111111] resize-y"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-[#111111]">
            Key Highlights (one per line, up to 8)
          </label>
          <textarea
            rows={3}
            value={highlightsText}
            onChange={(e) => setHighlightsText(e.target.value)}
            placeholder={'Real-time cloud sync across devices\nResponsive editorial layout\nSub-second interactive filtering'}
            className="w-full px-3.5 py-2 text-sm bg-white border border-[#E5E5E5] rounded-none focus:outline-none focus:border-[#111111] resize-y"
          />
        </div>
      </div>

      {/* Placement & Visibility Toggles */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-[#E5E5E5]">
        <label className="flex items-start gap-2.5 p-3 border border-[#E5E5E5] rounded-none cursor-pointer hover:bg-[#F6F6F6]">
          <input
            type="checkbox"
            checked={published}
            onChange={(e) => setPublished(e.target.checked)}
            className="mt-0.5 accent-[#55557A]"
          />
          <div>
            <span className="block text-xs font-medium text-[#111111]">Published Live</span>
            <span className="block text-[11px] text-[#666666]">Visible to all visitors</span>
          </div>
        </label>

        <label className="flex items-start gap-2.5 p-3 border border-[#E5E5E5] rounded-none cursor-pointer hover:bg-[#F6F6F6]">
          <input
            type="checkbox"
            checked={featured}
            onChange={(e) => setFeatured(e.target.checked)}
            className="mt-0.5 accent-[#55557A]"
          />
          <div>
            <span className="block text-xs font-medium text-[#111111]">Featured Spotlight</span>
            <span className="block text-[11px] text-[#666666]">Editorial spotlight strip</span>
          </div>
        </label>

        <label className="flex items-start gap-2.5 p-3 border border-[#E5E5E5] rounded-none cursor-pointer hover:bg-[#F6F6F6]">
          <input
            type="checkbox"
            checked={pinnedHero}
            onChange={(e) => setPinnedHero(e.target.checked)}
            className="mt-0.5 accent-[#55557A]"
          />
          <div>
            <span className="block text-xs font-medium text-[#111111]">Pin to Front Hero</span>
            <span className="block text-[11px] text-[#666666]">Top spotlight slot</span>
          </div>
        </label>
      </div>

      {/* Form Actions */}
      <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E5E5E5]">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-[11px] uppercase tracking-[0.14em] font-medium text-[#666666] hover:text-[#111111] transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="px-5 py-2.5 text-[11px] uppercase tracking-[0.16em] font-medium text-white bg-[#111111] hover:bg-[#55557A] disabled:opacity-60 rounded-none transition-colors whitespace-nowrap"
        >
          {submitting
            ? 'Saving...'
            : initialBuild
              ? 'Save Changes'
              : 'Publish Build'}
        </button>
      </div>
    </form>
  );
};
