'use client';

import { Check, Palette, RotateCcw } from 'lucide-react';
import { motion } from 'motion/react';
import { useTheme } from 'next-themes';
import { type ReactNode,useId, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import {
  ACCENTS,
  type Appearance,
  applyAppearance,
  BACKGROUNDS,
  CONTRASTS,
  darkModeFor,
  DEFAULT_APPEARANCE,
  FONTS,
  LOOKS,
  readAppearance,
  saveAppearance,
} from '@/lib/appearance';
import { cn } from '@/lib/utils';

type Option<T extends string> = { value: T; label: string; icon?: ReactNode };

type SegmentedProps<T extends string> = {
  label: string;
  value: T;
  options: readonly Option<T>[];
  onChange: (value: T) => void;
};

/** A pill track with a thumb that slides to the picked option */
function Segmented<T extends string>({ label, value, options, onChange }: SegmentedProps<T>) {
  const thumbId = useId();
  return (
    <fieldset className="space-y-2">
      <legend className="text-sm">{label}</legend>
      <div className="bg-muted flex rounded-full p-1">
        {options.map((option) => {
          const active = option.value === value;
          return (
            <label
              key={option.value}
              className={cn(
                'relative flex h-8 flex-1 cursor-pointer items-center justify-center rounded-full text-sm transition-colors',
                'has-focus-visible:ring-ring/50 has-focus-visible:ring-[3px]',
                active ? 'text-foreground' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              <input
                type="radio"
                name={thumbId}
                value={option.value}
                checked={active}
                onChange={() => onChange(option.value)}
                className="sr-only"
              />
              {active && (
                <motion.span
                  layoutId={thumbId}
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  className="bg-background ring-foreground/5 dark:bg-foreground/15 absolute inset-0 rounded-full shadow-sm ring-1"
                />
              )}
              <span className="relative flex items-center gap-1.5">
                {option.icon}
                {option.label}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

type PickerProps<T extends string> = {
  label: string;
  value: T;
  options: readonly { value: T; label: string; swatch: string }[];
  onChange: (value: T) => void;
};

/** A labelled row of colour swatches, with the picked name on the right */
function SwatchPicker<T extends string>({
  label,
  value,
  options,
  onChange,
  round,
}: PickerProps<T> & { round?: boolean }) {
  const picked = options.find((option) => option.value === value);
  return (
    <fieldset className="space-y-2">
      <legend className="flex w-full justify-between text-sm">
        {label}
        <span className="text-muted-foreground">{picked?.label}</span>
      </legend>
      <ul className={round ? 'flex flex-wrap gap-2' : 'grid grid-cols-5 gap-2'}>
        {options.map((option) => {
          const active = option.value === value;
          return (
            <li key={option.value}>
              <button
                type="button"
                aria-label={option.label}
                aria-pressed={active}
                onClick={() => onChange(option.value)}
                className={cn(
                  'ring-foreground/10 text-icon-on-color grid place-items-center ring-1 transition-transform outline-none active:scale-95',
                  'focus-visible:ring-ring/50 focus-visible:ring-[3px]',
                  round ? 'size-8 rounded-full hover:scale-105' : 'aspect-4/3 w-full rounded-xl',
                  active && 'ring-foreground ring-offset-background ring-2 ring-offset-2',
                  option.swatch,
                )}
              >
                {round && active && <Check className="size-4" />}
              </button>
            </li>
          );
        })}
      </ul>
    </fieldset>
  );
}

/** Saved choices. Light/Dark is the nav bar's sun/moon toggle; picking a background only follows it */
function useAppearance() {
  const { resolvedTheme, setTheme } = useTheme();
  // The <head> script already applied the saved choices; this reads them for the panel.
  // Nothing on the server shows them (the panel only renders when opened), so no mismatch.
  const [appearance, setAppearance] = useState<Appearance>(() =>
    typeof window === 'undefined' ? DEFAULT_APPEARANCE : readAppearance(),
  );

  const commit = (next: Appearance) => {
    setAppearance(next);
    applyAppearance(next);
    saveAppearance(next);
  };

  // Always a plain theme: the drawing look has no switch on the site any more,
  // so picking a mode is also the way out of it for anyone who had it saved
  const switchTheme = (dark: boolean) => {
    const next = dark ? 'dark' : 'light';
    if (resolvedTheme !== next) setTheme(next);
  };

  return {
    appearance,
    update: (patch: Partial<Appearance>) => commit({ ...appearance, ...patch }),
    // A background painted for one mode switches the page to that mode
    setBackground: (bg: Appearance['bg']) => {
      commit({ ...appearance, bg });
      const dark = darkModeFor(bg);
      if (dark !== null) switchTheme(dark);
    },
    reset: () => commit(DEFAULT_APPEARANCE),
  };
}

const AppearancePanel = () => {
  const { appearance, update, setBackground, reset } = useAppearance();

  return (
    <Popover>
      <PopoverTrigger asChild>
        {/* Sits beside the sun/moon toggle in the nav bar */}
        <Button variant="ghost" size="icon-lg" aria-label="Appearance" tooltip="Appearance" className="rounded-full">
          <Palette className="text-muted-foreground" />
        </Button>
      </PopoverTrigger>

      <PopoverContent
        side="bottom"
        align="end"
        sideOffset={10}
        collisionPadding={12}
        className="max-h-[calc(100dvh-1.5rem)] w-80 space-y-5 overflow-y-auto rounded-3xl p-5"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-base">Appearance</h2>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Reset appearance"
            tooltip="Reset"
            className="rounded-full"
            onClick={reset}
          >
            <RotateCcw />
          </Button>
        </div>

        <Segmented label="Look" value={appearance.look} options={LOOKS} onChange={(look) => update({ look })} />
        <Segmented label="Font" value={appearance.font} options={FONTS} onChange={(font) => update({ font })} />
        <Segmented
          label="Contrast"
          value={appearance.contrast}
          options={CONTRASTS}
          onChange={(contrast) => update({ contrast })}
        />
        <SwatchPicker label="Background" value={appearance.bg} options={BACKGROUNDS} onChange={setBackground} />
        <SwatchPicker
          label="Accent"
          value={appearance.accent}
          options={ACCENTS}
          onChange={(accent) => update({ accent })}
          round
        />
      </PopoverContent>
    </Popover>
  );
};

export default AppearancePanel;
