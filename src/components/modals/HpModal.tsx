import React, { useState, useEffect } from 'react';
import { useCharacter, getClassBaseHp } from '../../context/CharacterContext';
import { Heart, X, FileText, Check, RotateCcw } from 'lucide-react';

interface HpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HpModal: React.FC<HpModalProps> = ({ isOpen, onClose }) => {
  const { character, updateCharacter } = useCharacter();

  const [flatBonusInput, setFlatBonusInput] = useState<string>('');
  const [perLevelBonusInput, setPerLevelBonusInput] = useState<string>('');
  const [noteInput, setNoteInput] = useState<string>('');

  useEffect(() => {
    if (isOpen) {
      const flatB = character.hpBonus ?? 0;
      const perLvlB = character.hpPerLevelBonus ?? 0;
      setFlatBonusInput(flatB === 0 ? '' : flatB > 0 ? `+${flatB}` : `${flatB}`);
      setPerLevelBonusInput(perLvlB === 0 ? '' : perLvlB > 0 ? `+${perLvlB}` : `${perLvlB}`);
      setNoteInput(character.hpNote || '');
    }
  }, [isOpen, character.hpBonus, character.hpPerLevelBonus, character.hpNote]);

  if (!isOpen) return null;

  const parseSignedInt = (val: string): number => {
    const trimmed = val.trim();
    if (!trimmed || trimmed === '+' || trimmed === '-') return 0;
    const isNegative = trimmed.startsWith('-');
    const digits = trimmed.replace(/[^0-9]/g, '');
    if (!digits) return 0;
    const num = parseInt(digits, 10);
    return isNaN(num) ? 0 : isNegative ? -num : num;
  };

  const parsedFlatBonus = parseSignedInt(flatBonusInput);
  const parsedPerLevelBonus = parseSignedInt(perLevelBonusInput);

  const totalLevel = Math.max(1, character.level || 1);
  const baseClassHp = getClassBaseHp(character);
  const perLevelTotal = parsedPerLevelBonus * totalLevel;
  const totalBonus = parsedFlatBonus + perLevelTotal;
  const totalCalculatedMaxHp = Math.max(1, baseClassHp + totalBonus);

  const handleSave = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    updateCharacter((prev) => {
      const lvl = Math.max(1, prev.level || 1);
      const baseHp = getClassBaseHp(prev);
      const nextBonus = parsedFlatBonus + parsedPerLevelBonus * lvl;
      const newMaxHp = Math.max(1, baseHp + nextBonus);
      const hpDiff = newMaxHp - prev.hp.max;
      const newCurrentHp =
        hpDiff > 0
          ? Math.min(newMaxHp, prev.hp.current + hpDiff)
          : Math.max(0, Math.min(newMaxHp, prev.hp.current));

      return {
        ...prev,
        hpBonus: parsedFlatBonus,
        hpPerLevelBonus: parsedPerLevelBonus,
        hpNote: noteInput.trim(),
        hp: {
          ...prev.hp,
          max: newMaxHp,
          current: newCurrentHp,
        },
      };
    });
    onClose();
  };

  const handleReset = () => {
    setFlatBonusInput('');
    setPerLevelBonusInput('');
    setNoteInput('');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="bg-[#faf6f0] border-2 border-stone-400 rounded shadow-2xl w-full max-w-md overflow-hidden flex flex-col max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Banner Header */}
        <div className="bg-[#1f4e78] text-white px-4 py-2.5 flex items-center justify-between shrink-0 shadow-sm">
          <div className="flex items-center gap-2">
            <Heart className="w-4 h-4 text-amber-300" />
            <h2 className="font-fantasy font-bold tracking-wide text-sm">
              HIT POINTS MODIFIER &amp; NOTE
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded hover:bg-white/20 text-white/80 hover:text-white transition-colors"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSave} className="p-4 space-y-4 text-xs overflow-y-auto">
          {/* Live Preview Box */}
          <div className="bg-white border border-stone-300 rounded-lg p-3 flex items-center justify-between gap-2 shadow-2xs">
            <div>
              <span className="text-[10px] uppercase font-bold text-stone-500 tracking-wider block">
                Total Max Hit Points
              </span>
              <div className="text-[11px] text-stone-600 mt-0.5 font-mono">
                Class HP ({baseClassHp})
                {parsedFlatBonus !== 0 &&
                  ` ${parsedFlatBonus > 0 ? '+' : '-'} Global (${Math.abs(parsedFlatBonus)})`}
                {parsedPerLevelBonus !== 0 &&
                  ` ${perLevelTotal > 0 ? '+' : '-'} Per-Lvl (${
                    parsedPerLevelBonus > 0 ? `+${parsedPerLevelBonus}` : parsedPerLevelBonus
                  } × Lvl ${totalLevel})`}
              </div>
            </div>

            <div className="min-w-14 px-2 h-10 bg-[#d9ead3] border border-[#276749] rounded flex items-center justify-center font-mono font-extrabold text-2xl text-stone-900 shadow-sm">
              {totalCalculatedMaxHp}
            </div>
          </div>

          {/* Global Flat & Per-Level Modifier Inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label htmlFor="hp-flat-mod-input" className="font-bold text-stone-800 block text-xs">
                Global HP Bonus / Debuff
              </label>
              <input
                id="hp-flat-mod-input"
                type="text"
                value={flatBonusInput}
                onChange={(e) => setFlatBonusInput(e.target.value)}
                placeholder="+0 (e.g. +5, -4)"
                className="w-full bg-white border border-stone-300 rounded px-3 py-1.5 font-mono font-bold text-sm text-stone-900 focus:outline-none focus:ring-1 focus:ring-[#1f4e78]"
              />
              <span className="text-[10.5px] text-stone-500 block leading-snug">
                Flat permanent bonus, buff (e.g. Aid), or Max HP reduction.
              </span>
            </div>

            <div className="space-y-1">
              <label htmlFor="hp-perlvl-mod-input" className="font-bold text-stone-800 block text-xs">
                Per-Level HP Bonus
              </label>
              <input
                id="hp-perlvl-mod-input"
                type="text"
                value={perLevelBonusInput}
                onChange={(e) => setPerLevelBonusInput(e.target.value)}
                placeholder="+0 (e.g. +2)"
                className="w-full bg-white border border-stone-300 rounded px-3 py-1.5 font-mono font-bold text-sm text-stone-900 focus:outline-none focus:ring-1 focus:ring-[#1f4e78]"
              />
              <span className="text-[10.5px] text-stone-500 block leading-snug">
                Multiplied by total level ({totalLevel}), e.g. +2 Tough, +1 Dwarf.
              </span>
            </div>
          </div>

          {/* Note Input */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="hp-note-input"
                className="font-bold text-stone-800 text-xs flex items-center gap-1.5"
              >
                <FileText className="w-3.5 h-3.5 text-stone-600" />
                <span>Hit Points Note (Tooltip on Hover)</span>
              </label>
              {noteInput && (
                <span className="text-[10px] text-[#276749] bg-[#d9ead3] px-1.5 py-0.2 rounded border border-[#276749]/30 font-semibold">
                  Tooltip active
                </span>
              )}
            </div>

            <textarea
              id="hp-note-input"
              rows={3}
              value={noteInput}
              onChange={(e) => setNoteInput(e.target.value)}
              placeholder="e.g. Tough Feat (+2 Max HP per character level), Aid (+5 Max HP), or Wight Life Drain (-6 Max HP until Long Rest)."
              className="w-full bg-white border border-stone-300 rounded p-2 text-xs text-stone-900 focus:outline-none focus:ring-1 focus:ring-[#1f4e78] resize-none"
            />
            <p className="text-[11px] text-stone-500">
              When saved, this note will pop up as a helpful tooltip whenever you hover over your Hit Points on the character sheet.
            </p>
          </div>

          {/* Modal Footer Buttons */}
          <div className="pt-3 border-t border-stone-200 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={handleReset}
              className="flex items-center gap-1 px-2.5 py-1 text-stone-500 hover:text-stone-800 hover:bg-stone-200 rounded font-semibold text-xs transition-colors"
              title="Reset HP modifiers and note to default"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-1.5 rounded bg-stone-200 hover:bg-stone-300 text-stone-800 font-semibold text-xs transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex items-center gap-1 px-4 py-1.5 rounded bg-[#1f4e78] hover:bg-[#163a5a] text-white font-bold text-xs transition-colors shadow-xs"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Save Hit Points</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
