
'use client'
import * as Menu from '@radix-ui/react-dropdown-menu';

export function Dropdown({trigger,items}:{trigger:any;items:{label:string;onClick:()=>void}[]}) {
  return (
    <Menu.Root>
      <Menu.Trigger asChild>{trigger}</Menu.Trigger>
      <Menu.Portal>
        <Menu.Content sideOffset={6} className="min-w-[180px] rounded-lg border bg-white p-1 shadow-lg">
          {items.map((it,i)=>(
            <Menu.Item key={i} onSelect={it.onClick}
              className="cursor-pointer rounded px-2 py-1.5 text-sm outline-none hover:bg-slate-100">
              {it.label}
            </Menu.Item>
          ))}
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  );
}
