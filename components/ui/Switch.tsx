'use client'
import * as Switch from '@radix-ui/react-switch';

export const AppSwitch = ({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) => (
  <Switch.Root 
    checked={checked} 
    onCheckedChange={onChange}
    className="relative h-6 w-10 rounded-full bg-slate-300 data-[state=checked]:bg-sky-500 transition-colors"
  >
    <Switch.Thumb className="block h-5 w-5 translate-x-0.5 rounded-full bg-white transition-transform data-[state=checked]:translate-x-[18px]" />
  </Switch.Root>
);